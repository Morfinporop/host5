import React, { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { getStatus, updateSettings } from '../api';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState({
    motd: '§a§lMy Minecraft Server',
    maxPlayers: 20,
    gamemode: 'survival',
    difficulty: 'normal',
    pvp: true,
    whitelist: false,
    onlineMode: false, // TLauncher support
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getStatus();
        setSettings({
          motd: data.motd || '§a§lMy Minecraft Server',
          maxPlayers: data.maxPlayers || 20,
          gamemode: data.gamemode || 'survival',
          difficulty: data.difficulty || 'normal',
          pvp: data.pvp ?? true,
          whitelist: data.whitelist ?? false,
          onlineMode: data.onlineMode ?? false,
        });
      } catch (e) {
        console.error('Failed to fetch settings:', e);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
    setSaving(false);
  };

  const ToggleSwitch: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
    <div 
      className={`toggle-switch ${value ? 'active' : ''}`}
      onClick={() => onChange(!value)}
    />
  );

  return (
    <div style={{ paddingTop: '20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            Настройки
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
            Настройки Minecraft сервера
          </p>
        </div>
        <button 
          className="btn-success" 
          onClick={handleSave}
          disabled={saving}
          style={{ padding: '14px 28px', display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
          {saved ? 'Сохранено!' : 'Сохранить'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Basic Settings */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '600', margin: '0 0 24px 0' }}>
            Основные настройки
          </h2>

          {/* MOTD */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '10px', fontWeight: '500' }}>
              MOTD (Описание сервера)
            </label>
            <input
              type="text"
              value={settings.motd}
              onChange={(e) => setSettings({ ...settings, motd: e.target.value })}
              className="glass-input"
              placeholder="§a§lMy Minecraft Server"
            />
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>
              Используйте § для цветов: §a=зелёный, §b=голубой, §c=красный, §l=жирный
            </div>
          </div>

          {/* Max Players */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '10px', fontWeight: '500' }}>
              Максимум игроков
            </label>
            <input
              type="number"
              value={settings.maxPlayers}
              onChange={(e) => setSettings({ ...settings, maxPlayers: parseInt(e.target.value) || 20 })}
              className="glass-input"
              min="1"
              max="100"
            />
          </div>

          {/* Gamemode */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '10px', fontWeight: '500' }}>
              Режим игры
            </label>
            <select
              value={settings.gamemode}
              onChange={(e) => setSettings({ ...settings, gamemode: e.target.value })}
              className="glass-select"
              style={{ width: '100%' }}
            >
              <option value="survival">Выживание (Survival)</option>
              <option value="creative">Креатив (Creative)</option>
              <option value="adventure">Приключение (Adventure)</option>
              <option value="spectator">Наблюдатель (Spectator)</option>
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '10px', fontWeight: '500' }}>
              Сложность
            </label>
            <select
              value={settings.difficulty}
              onChange={(e) => setSettings({ ...settings, difficulty: e.target.value })}
              className="glass-select"
              style={{ width: '100%' }}
            >
              <option value="peaceful">Мирная (Peaceful)</option>
              <option value="easy">Лёгкая (Easy)</option>
              <option value="normal">Нормальная (Normal)</option>
              <option value="hard">Сложная (Hard)</option>
            </select>
          </div>
        </div>

        {/* Toggle Settings */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '600', margin: '0 0 24px 0' }}>
            Дополнительно
          </h2>

          {/* PvP */}
          <div className="inner-card" style={{ padding: '18px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: 'white', fontWeight: '600' }}>PvP</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>
                Разрешить игрокам атаковать друг друга
              </div>
            </div>
            <ToggleSwitch 
              value={settings.pvp} 
              onChange={(v) => setSettings({ ...settings, pvp: v })} 
            />
          </div>

          {/* Whitelist */}
          <div className="inner-card" style={{ padding: '18px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: 'white', fontWeight: '600' }}>Whitelist</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>
                Только игроки из белого списка могут зайти
              </div>
            </div>
            <ToggleSwitch 
              value={settings.whitelist} 
              onChange={(v) => setSettings({ ...settings, whitelist: v })} 
            />
          </div>

          {/* Online Mode (TLauncher) */}
          <div className="inner-card" style={{ padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(234,179,8,0.1)', borderColor: 'rgba(234,179,8,0.3)' }}>
            <div>
              <div style={{ color: 'white', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                Лицензия Mojang
                <span style={{ 
                  background: 'rgba(234,179,8,0.3)', 
                  color: '#facc15', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  fontSize: '11px',
                  fontWeight: '600'
                }}>
                  TLauncher
                </span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>
                Выключено = TLauncher. Включено = только лицензия
              </div>
            </div>
            <ToggleSwitch 
              value={settings.onlineMode} 
              onChange={(v) => setSettings({ ...settings, onlineMode: v })} 
            />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="glass-card" style={{ padding: '20px', marginTop: '24px' }}>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: 0 }}>
          ⚠️ <strong style={{ color: 'white' }}>Важно:</strong> После изменения настроек необходимо перезапустить сервер для применения изменений.
        </p>
      </div>
    </div>
  );
};
