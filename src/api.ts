// API client for backend communication

const API_BASE = '/api';

export interface ServerStatus {
  status: 'online' | 'offline' | 'starting' | 'stopping';
  players: string[];
  playerCount: number;
  maxPlayers: number;
  ramUsed: number;
  ramMax: number;
  cpu: number;
  version: string;
  motd: string;
  ip: string;
  port: number;
  gamemode: string;
  difficulty: string;
  pvp: boolean;
  whitelist: boolean;
  onlineMode: boolean;
  console: string[];
  uptime: number;
  startTime: number | null;
  system: SystemStats;
}

export interface SystemStats {
  cpu: number;
  cpuCores: number;
  ramTotal: number;
  ramUsed: number;
  ramFree: number;
  platform: string;
  hostname: string;
  uptime: number;
}

export interface FileItem {
  name: string;
  type: 'file' | 'folder';
  size: number;
  modified: string;
}

export interface Plugin {
  id: string;
  name: string;
  filename: string;
  version: string;
  description: string;
  size: number;
  enabled: boolean;
}

export interface AvailablePlugin {
  id: string;
  name: string;
  version: string;
  url: string;
  description: string;
}

// Get server status
export async function getStatus(): Promise<ServerStatus> {
  const res = await fetch(`${API_BASE}/status`);
  return res.json();
}

// Get system info
export async function getSystem(): Promise<SystemStats> {
  const res = await fetch(`${API_BASE}/system`);
  return res.json();
}

// Start server
export async function startServer(): Promise<{ success: boolean; status: string }> {
  const res = await fetch(`${API_BASE}/start`, { method: 'POST' });
  return res.json();
}

// Stop server
export async function stopServer(): Promise<{ success: boolean; status: string }> {
  const res = await fetch(`${API_BASE}/stop`, { method: 'POST' });
  return res.json();
}

// Restart server
export async function restartServer(): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/restart`, { method: 'POST' });
  return res.json();
}

// Send command
export async function sendCommand(command: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command })
  });
  return res.json();
}

// Get console logs
export async function getConsole(from = 0): Promise<{ logs: Array<{timestamp: string; message: string}>; total: number }> {
  const res = await fetch(`${API_BASE}/console?from=${from}`);
  return res.json();
}

// Clear console
export async function clearConsole(): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/console/clear`, { method: 'POST' });
  return res.json();
}

// Update settings
export async function updateSettings(settings: Partial<ServerStatus>): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  return res.json();
}

// Get files
export async function getFiles(path = ''): Promise<{ files: FileItem[]; path: string; exists: boolean }> {
  const res = await fetch(`${API_BASE}/files?path=${encodeURIComponent(path)}`);
  return res.json();
}

// Read file
export async function readFile(path: string): Promise<{ content: string; path: string }> {
  const res = await fetch(`${API_BASE}/files/read?path=${encodeURIComponent(path)}`);
  return res.json();
}

// Write file
export async function writeFile(path: string, content: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/files/write`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, content })
  });
  return res.json();
}

// Create folder
export async function createFolder(path: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/files/mkdir`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path })
  });
  return res.json();
}

// Delete file/folder
export async function deleteFile(path: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/files?path=${encodeURIComponent(path)}`, {
    method: 'DELETE'
  });
  return res.json();
}

// Get plugins
export async function getPlugins(): Promise<{ installed: Plugin[]; available: AvailablePlugin[] }> {
  const res = await fetch(`${API_BASE}/plugins`);
  return res.json();
}

// Get available plugins
export async function getAvailablePlugins(): Promise<{ plugins: AvailablePlugin[] }> {
  const res = await fetch(`${API_BASE}/plugins/available`);
  return res.json();
}

// Get installed plugins
export async function getInstalledPlugins(): Promise<{ plugins: Array<{name: string; enabled: boolean; size: number}> }> {
  const res = await fetch(`${API_BASE}/plugins/installed`);
  return res.json();
}

// Install plugin
export async function installPlugin(pluginId: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/plugins/install`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pluginId })
  });
  return res.json();
}

// Delete plugin
export async function deletePlugin(filename: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/plugins/${encodeURIComponent(filename)}`, {
    method: 'DELETE'
  });
  return res.json();
}

// Toggle plugin
export async function togglePlugin(filename: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/plugins/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename })
  });
  return res.json();
}

// Initialize server
export async function initServer(version: string, ram: number): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version, ram })
  });
  return res.json();
}
