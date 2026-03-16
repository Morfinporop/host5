import React, { useState, useEffect } from 'react';
import { Download, Trash2, Package, Check, Loader2, RefreshCw } from 'lucide-react';
import { getAvailablePlugins, getInstalledPlugins, installPlugin, deletePlugin } from '../api';

interface AvailablePlugin {
  id: string;
  name: string;
  version: string;
  description: string;
}

interface InstalledPlugin {
  name: string;
  enabled: boolean;
  size: number;
}

export const Plugins: React.FC = () => {
  const [available, setAvailable] = useState<AvailablePlugin[]>([]);
  const [installed, setInstalled] = useState<InstalledPlugin[]>([]);
  const [installing, setInstalling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchPlugins = async () => {
    try {
      const [availableData, installedData] = await Promise.all([
        getAvailablePlugins(),
        getInstalledPlugins()
      ]);
      setAvailable(availableData.plugins || []);
      setInstalled(installedData.plugins || []);
    } catch (e) {
      console.error('Failed to fetch plugins:', e);
    }
  };

  useEffect(() => {
    fetchPlugins();
  }, []);

  const handleInstall = async (pluginId: string) => {
    setInstalling(pluginId);
    try {
      await installPlugin(pluginId);
      await fetchPlugins();
    } catch (e) {
      console.error('Failed to install plugin:', e);
    }
    setInstalling(null);
  };

  const handleDelete = async (name: string) => {
    setDeleting(name);
    try {
      await deletePlugin(name);
      await fetchPlugins();
    } catch (e) {
      console.error('Failed to delete plugin:', e);
    }
    setDeleting(null);
  };

  const isInstalled = (pluginName: string) => {
    return installed.some(p => p.name.toLowerCase().includes(pluginName.toLowerCase()));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div style={{ paddingTop: '20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            Плагины
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
            Установка и управление плагинами сервера
          </p>
        </div>
        <button 
          className="btn-secondary" 
          onClick={fetchPlugins}
          style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={18} />
          Обновить
        </button>
      </div>

      {/* Installed Plugins */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Package size={22} color="#4ade80" />
          Установленные плагины
          <span style={{ 
            background: 'rgba(34,197,94,0.2)', 
            color: '#4ade80', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '14px',
            fontWeight: '600'
          }}>
            {installed.length}
          </span>
        </h2>

        {installed.length === 0 ? (
          <div className="inner-card" style={{ padding: '40px', textAlign: 'center' }}>
            <Package size={48} color="rgba(255,255,255,0.2)" style={{ marginBottom: '16px' }} />
            <div style={{ color: 'rgba(255,255,255,0.5)' }}>
              Нет установленных плагинов. Установите плагины из списка ниже.
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {installed.map((plugin) => (
              <div key={plugin.name} className="plugin-card installed" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ 
                    width: '44px', 
                    height: '44px', 
                    borderRadius: '10px', 
                    background: 'rgba(34,197,94,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Check size={22} color="#4ade80" />
                  </div>
                  <div>
                    <div style={{ color: 'white', fontWeight: '600' }}>{plugin.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                      {formatSize(plugin.size)} • {plugin.enabled ? 'Активен' : 'Отключен'}
                    </div>
                  </div>
                </div>
                <button 
                  className="btn-danger" 
                  onClick={() => handleDelete(plugin.name)}
                  disabled={deleting === plugin.name}
                  style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}
                >
                  {deleting === plugin.name ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Удалить
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Plugins */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Download size={22} color="#60a5fa" />
          Доступные плагины
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {available.map((plugin) => {
            const installed = isInstalled(plugin.name);
            return (
              <div key={plugin.id} className={`plugin-card ${installed ? 'installed' : ''}`}>
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: 0 }}>
                      {plugin.name}
                    </h3>
                    <span style={{ 
                      background: 'rgba(59,130,246,0.2)', 
                      color: '#60a5fa', 
                      padding: '3px 10px', 
                      borderRadius: '6px', 
                      fontSize: '12px' 
                    }}>
                      v{plugin.version}
                    </span>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: '8px 0 0 0' }}>
                    {plugin.description}
                  </p>
                </div>
                <button 
                  className={installed ? 'btn-secondary' : 'btn-success'}
                  onClick={() => !installed && handleInstall(plugin.id)}
                  disabled={installing === plugin.id || installed}
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '8px',
                    opacity: installed ? 0.7 : 1
                  }}
                >
                  {installing === plugin.id ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Установка...
                    </>
                  ) : installed ? (
                    <>
                      <Check size={18} />
                      Установлен
                    </>
                  ) : (
                    <>
                      <Download size={18} />
                      Установить
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Note */}
      <div className="glass-card" style={{ padding: '20px', marginTop: '20px' }}>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: 0 }}>
          💡 <strong style={{ color: 'white' }}>Совет:</strong> Вы также можете загружать свои плагины через раздел "Файлы" в папку <code style={{ color: '#60a5fa' }}>plugins/</code>. После добавления плагинов перезапустите сервер.
        </p>
      </div>
    </div>
  );
};
