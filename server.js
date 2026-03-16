import express from 'express';
import { spawn, exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import os from 'os';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static('dist'));

// Minecraft server state
let mcProcess = null;
let serverState = {
  status: 'offline',
  players: [],
  maxPlayers: 20,
  ramUsed: 0,
  ramMax: 1024,
  cpu: 0,
  version: '1.16.5',
  motd: '§a§lMy Minecraft Server',
  // Railway TCP Proxy для подключения игроков
  ip: 'metro.proxy.rlwy.net:22521',
  port: 25565,
  gamemode: 'survival',
  difficulty: 'normal',
  pvp: true,
  whitelist: false,
  onlineMode: false,
  console: [],
  startTime: null
};

const MC_DIR = path.join(__dirname, 'minecraft');
const PLUGINS_DIR = path.join(MC_DIR, 'plugins');
const SERVER_JAR = path.join(MC_DIR, 'server.jar');

// Available plugins list
const availablePlugins = [
  { id: 'essentialsx', name: 'EssentialsX', version: '2.20.1', url: 'https://github.com/EssentialsX/Essentials/releases/download/2.20.1/EssentialsX-2.20.1.jar', description: 'Базовые команды и функции' },
  { id: 'worldedit', name: 'WorldEdit', version: '7.2.15', url: 'https://mediafilez.forgecdn.net/files/4586/222/worldedit-bukkit-7.2.15.jar', description: 'Редактирование мира' },
  { id: 'vault', name: 'Vault', version: '1.7.3', url: 'https://github.com/milkbowl/Vault/releases/download/1.7.3/Vault.jar', description: 'Экономика и права' },
  { id: 'luckperms', name: 'LuckPerms', version: '5.4', url: 'https://download.luckperms.net/1515/bukkit/loader/LuckPerms-Bukkit-5.4.102.jar', description: 'Система прав' },
  { id: 'worldguard', name: 'WorldGuard', version: '7.0.7', url: 'https://mediafilez.forgecdn.net/files/3677/516/worldguard-bukkit-7.0.7-dist.jar', description: 'Защита регионов' },
];

// System stats
function getSystemStats() {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  let cpuUsage = 0;
  cpus.forEach(cpu => {
    const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
    cpuUsage += ((total - cpu.times.idle) / total) * 100;
  });
  cpuUsage = cpuUsage / cpus.length;

  return {
    cpu: Math.round(cpuUsage),
    cpuCores: cpus.length,
    ramTotal: Math.round(totalMem / 1024 / 1024),
    ramUsed: Math.round(usedMem / 1024 / 1024),
    ramFree: Math.round(freeMem / 1024 / 1024),
    platform: os.platform(),
    hostname: os.hostname(),
    uptime: os.uptime()
  };
}

// Initialize minecraft directory
function initMinecraftDir() {
  if (!fs.existsSync(MC_DIR)) {
    fs.mkdirSync(MC_DIR, { recursive: true });
  }
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
}

// Download file helper
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const protocol = url.startsWith('https') ? https : http;
    
    const request = protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        downloadFile(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    });
    
    request.on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

// Download PaperMC server
async function downloadServer() {
  if (fs.existsSync(SERVER_JAR)) {
    console.log('Server JAR already exists');
    return;
  }

  console.log('Downloading PaperMC 1.16.5...');
  const paperURL = 'https://api.papermc.io/v2/projects/paper/versions/1.16.5/builds/794/downloads/paper-1.16.5-794.jar';
  
  try {
    await downloadFile(paperURL, SERVER_JAR);
    console.log('Server downloaded successfully');
  } catch (error) {
    console.error('Failed to download server:', error);
    throw error;
  }
}

// Accept EULA
function acceptEula() {
  const eulaPath = path.join(MC_DIR, 'eula.txt');
  fs.writeFileSync(eulaPath, 'eula=true');
}

// Update server.properties
function updateServerProperties(settings) {
  const propsPath = path.join(MC_DIR, 'server.properties');
  let props = {};
  
  if (fs.existsSync(propsPath)) {
    const content = fs.readFileSync(propsPath, 'utf-8');
    content.split('\n').forEach(line => {
      if (line && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key) props[key.trim()] = value ? value.trim() : '';
      }
    });
  }
  
  // Update with new settings
  if (settings.motd !== undefined) props.motd = settings.motd;
  if (settings.maxPlayers !== undefined) props['max-players'] = settings.maxPlayers;
  if (settings.gamemode !== undefined) props.gamemode = settings.gamemode;
  if (settings.difficulty !== undefined) props.difficulty = settings.difficulty;
  if (settings.pvp !== undefined) props.pvp = settings.pvp;
  if (settings.whitelist !== undefined) props['white-list'] = settings.whitelist;
  if (settings.onlineMode !== undefined) props['online-mode'] = settings.onlineMode;
  
  // Default settings
  props['server-port'] = '25565';
  props['server-ip'] = '0.0.0.0';
  
  // Write back
  const lines = Object.entries(props).map(([key, value]) => `${key}=${value}`);
  fs.writeFileSync(propsPath, lines.join('\n'));
}

// Add console log
function addConsoleLog(message) {
  const timestamp = new Date().toISOString();
  serverState.console.push({ timestamp, message });
  if (serverState.console.length > 100) {
    serverState.console.shift();
  }
}

// Start Minecraft server
function startMinecraftServer() {
  if (mcProcess) {
    addConsoleLog('Server is already running');
    return false;
  }

  if (!fs.existsSync(SERVER_JAR)) {
    addConsoleLog('Server JAR not found. Please download it first.');
    return false;
  }

  acceptEula();
  updateServerProperties({
    motd: serverState.motd,
    maxPlayers: serverState.maxPlayers,
    gamemode: serverState.gamemode,
    difficulty: serverState.difficulty,
    pvp: serverState.pvp,
    whitelist: serverState.whitelist,
    onlineMode: serverState.onlineMode
  });

  addConsoleLog('Starting Minecraft server...');
  
  mcProcess = spawn('java', [
    '-Xmx1G',
    '-Xms512M',
    '-jar',
    SERVER_JAR,
    'nogui'
  ], {
    cwd: MC_DIR,
    stdio: ['pipe', 'pipe', 'pipe']
  });

  serverState.status = 'starting';
  serverState.startTime = Date.now();

  mcProcess.stdout.on('data', (data) => {
    const message = data.toString().trim();
    addConsoleLog(message);
    
    if (message.includes('Done')) {
      serverState.status = 'online';
      addConsoleLog('Server started successfully!');
    }
    
    // Parse player join/leave
    if (message.includes('joined the game')) {
      const match = message.match(/(\w+) joined the game/);
      if (match && !serverState.players.includes(match[1])) {
        serverState.players.push(match[1]);
      }
    }
    if (message.includes('left the game')) {
      const match = message.match(/(\w+) left the game/);
      if (match) {
        serverState.players = serverState.players.filter(p => p !== match[1]);
      }
    }
  });

  mcProcess.stderr.on('data', (data) => {
    addConsoleLog(`ERROR: ${data.toString().trim()}`);
  });

  mcProcess.on('close', (code) => {
    addConsoleLog(`Server stopped with code ${code}`);
    serverState.status = 'offline';
    serverState.players = [];
    mcProcess = null;
  });

  return true;
}

// Stop server
function stopMinecraftServer() {
  if (!mcProcess) {
    return false;
  }

  addConsoleLog('Stopping server...');
  mcProcess.stdin.write('stop\n');
  
  setTimeout(() => {
    if (mcProcess) {
      mcProcess.kill();
      mcProcess = null;
    }
  }, 10000);

  return true;
}

// Execute command
function executeCommand(command) {
  if (!mcProcess) {
    return false;
  }

  addConsoleLog(`> ${command}`);
  mcProcess.stdin.write(`${command}\n`);
  return true;
}

// API Routes

// Get server status
app.get('/api/status', (req, res) => {
  const sysStats = getSystemStats();
  res.json({
    ...serverState,
    system: sysStats
  });
});

// Start server
app.post('/api/start', async (req, res) => {
  try {
    await downloadServer();
    const started = startMinecraftServer();
    res.json({ success: started, message: started ? 'Server starting...' : 'Server already running' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Stop server
app.post('/api/stop', (req, res) => {
  const stopped = stopMinecraftServer();
  res.json({ success: stopped, message: stopped ? 'Server stopping...' : 'Server not running' });
});

// Restart server
app.post('/api/restart', async (req, res) => {
  if (mcProcess) {
    stopMinecraftServer();
    setTimeout(async () => {
      await downloadServer();
      startMinecraftServer();
    }, 5000);
    res.json({ success: true, message: 'Server restarting...' });
  } else {
    await downloadServer();
    const started = startMinecraftServer();
    res.json({ success: started, message: 'Server starting...' });
  }
});

// Execute command
app.post('/api/command', (req, res) => {
  const { command } = req.body;
  const executed = executeCommand(command);
  res.json({ success: executed, message: executed ? 'Command executed' : 'Server not running' });
});

// Get console logs
app.get('/api/console', (req, res) => {
  res.json({ logs: serverState.console });
});

// Clear console
app.post('/api/console/clear', (req, res) => {
  serverState.console = [];
  res.json({ success: true });
});

// File system API
app.get('/api/files', (req, res) => {
  const { path: relativePath = '' } = req.query;
  const fullPath = path.join(MC_DIR, relativePath);

  if (!fullPath.startsWith(MC_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    const stats = fs.statSync(fullPath);
    
    if (stats.isDirectory()) {
      const items = fs.readdirSync(fullPath).map(name => {
        const itemPath = path.join(fullPath, name);
        const itemStats = fs.statSync(itemPath);
        return {
          name,
          type: itemStats.isDirectory() ? 'directory' : 'file',
          size: itemStats.size,
          modified: itemStats.mtime
        };
      });
      res.json({ items });
    } else {
      const content = fs.readFileSync(fullPath, 'utf-8');
      res.json({ content });
    }
  } catch (error) {
    res.status(404).json({ error: 'File not found' });
  }
});

// Save file
app.post('/api/files/save', (req, res) => {
  const { path: relativePath, content } = req.body;
  const fullPath = path.join(MC_DIR, relativePath);

  if (!fullPath.startsWith(MC_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    fs.writeFileSync(fullPath, content, 'utf-8');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete file
app.delete('/api/files', (req, res) => {
  const { path: relativePath } = req.query;
  const fullPath = path.join(MC_DIR, relativePath);

  if (!fullPath.startsWith(MC_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    fs.unlinkSync(fullPath);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available plugins
app.get('/api/plugins/available', (req, res) => {
  res.json({ plugins: availablePlugins });
});

// Get installed plugins
app.get('/api/plugins/installed', (req, res) => {
  try {
    const plugins = fs.readdirSync(PLUGINS_DIR)
      .filter(file => file.endsWith('.jar'))
      .map(file => ({
        name: file,
        enabled: true,
        size: fs.statSync(path.join(PLUGINS_DIR, file)).size
      }));
    res.json({ plugins });
  } catch (error) {
    res.json({ plugins: [] });
  }
});

// Install plugin
app.post('/api/plugins/install', async (req, res) => {
  const { pluginId } = req.body;
  const plugin = availablePlugins.find(p => p.id === pluginId);
  
  if (!plugin) {
    return res.status(404).json({ error: 'Plugin not found' });
  }

  try {
    const dest = path.join(PLUGINS_DIR, `${plugin.name}.jar`);
    await downloadFile(plugin.url, dest);
    addConsoleLog(`Plugin ${plugin.name} installed`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete plugin
app.delete('/api/plugins', (req, res) => {
  const { name } = req.query;
  const pluginPath = path.join(PLUGINS_DIR, name);

  try {
    fs.unlinkSync(pluginPath);
    addConsoleLog(`Plugin ${name} removed`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update settings
app.post('/api/settings', (req, res) => {
  const settings = req.body;
  
  // Update server state
  Object.assign(serverState, settings);
  
  // Update server.properties
  updateServerProperties(settings);
  
  addConsoleLog('Settings updated');
  res.json({ success: true });
});

// System stats
app.get('/api/system', (req, res) => {
  res.json(getSystemStats());
});

// Serve frontend - для SPA роутинга
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Initialize
initMinecraftDir();

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Panel: http://localhost:${PORT}`);
  console.log(`Minecraft IP: ${serverState.ip}`);
});
