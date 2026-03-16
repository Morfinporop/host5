import React, { useEffect, useState } from 'react';
import { Play, Square, RotateCcw, Copy, Users, HardDrive, Cpu, Clock, Check, Loader2 } from 'lucide-react';
import { getStatus, startServer, stopServer, restartServer, ServerStatus } from '../api';

export const Dashboard: React.FC = () => {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await getStatus();
        setStatus(data);
      } catch (e) {
        console.error('Failed to fetch status:', e);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    setLoading('start');
    try {
      await startServer();
    } catch (e) {
      console.error('Failed to start:', e);
    }
    setLoading(null);
  };

  const handleStop = async () => {
    setLoading('stop');
    try {
      await stopServer();
    } catch (e) {
      console.error('Failed to stop:', e);
    }
    setLoading(null);
  };

  const handleRestart = async () => {
    setLoading('restart');
    try {
      await restartServer();
    } catch (e) {
      console.error('Failed to restart:', e);
    }
    setLoading(null);
  };

  const copyIP = () => {
    navigator.clipboard.writeText(status?.ip || 'metro.proxy.rlwy.net:22521');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatUptime = (startTime: number | null) => {
    if (!startTime || status?.status !== 'online') return '—';
    const diff = Date.now() - startTime;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours}ч ${minutes}м`;
  };

  const getStatusBadge = () => {
    switch (status?.status) {
      case 'online':
        return <span className="badge badge-online">● Онлайн</span>;
      case 'starting':
        return <span className="badge badge-starting">◐ Запуск...</span>;
      case 'stopping':
        return <span className="badge" style={{ background: 'rgba(249,115,22,0.2)', color: '#fb923c', border: '1px solid rgba(249,115,22,0.3)' }}>◐ Остановка...</span>;
      default:
        return <span className="badge badge-offline">○ Оффлайн</span>;
    }
  };

  const ramPercent = status ? (status.ramUsed / status.ramMax) * 100 : 0;

  return (
    <div style={{ paddingTop: '20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
          Dashboard
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
          Управление Minecraft сервером
        </p>
      </div>

      {/* Main Server Card */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'white', margin: 0 }}>
                My Minecraft Server
              </h2>
              {getStatusBadge()}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
              Paper {status?.version || '1.16.5'} • TLauncher Compatible (Offline Mode)
            </p>
          </div>
          
          {/* Control Buttons */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {status?.status === 'offline' ? (
              <button 
                className="btn-success" 
                onClick={handleStart}
                disabled={loading !== null}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
              >
                {loading === 'start' ? <Loader2 size={20} className="animate-spin" /> : <Play size={20} />}
                Запустить
              </button>
            ) : (
              <>
                <button 
                  className="btn-danger" 
                  onClick={handleStop}
                  disabled={loading !== null || status?.status === 'starting'}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: loading || status?.status === 'starting' ? 0.7 : 1 }}
                >
                  {loading === 'stop' ? <Loader2 size={20} className="animate-spin" /> : <Square size={20} />}
                  Остановить
                </button>
                <button 
                  className="btn-warning" 
                  onClick={handleRestart}
                  disabled={loading !== null || status?.status === 'starting'}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: loading || status?.status === 'starting' ? 0.7 : 1 }}
                >
                  {loading === 'restart' ? <Loader2 size={20} className="animate-spin" /> : <RotateCcw size={20} />}
                  Рестарт
                </button>
              </>
            )}
          </div>
        </div>

        {/* IP Address */}
        <div className="inner-card" style={{ padding: '16px', marginTop: '24px' }}>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            IP для подключения (TLauncher)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <code style={{ 
              flex: 1, 
              padding: '14px 18px', 
              background: 'rgba(0,0,0,0.4)', 
              borderRadius: '10px', 
              color: '#4ade80', 
              fontSize: '16px',
              fontFamily: 'monospace',
              fontWeight: '600'
            }}>
              {status?.ip || 'metro.proxy.rlwy.net:22521'}
            </code>
            <button 
              className="btn-primary" 
              onClick={copyIP}
              style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Скопировано!' : 'Копировать'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* RAM */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(59,130,246,0.1))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <HardDrive size={24} color="#60a5fa" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
                {status?.ramUsed || 0} MB
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                из {status?.ramMax || 1024} MB
              </div>
            </div>
          </div>
          <div className="progress-bar">
            <div 
              className={`progress-fill ${ramPercent > 80 ? 'red' : ramPercent > 60 ? 'yellow' : 'blue'}`}
              style={{ width: `${ramPercent}%` }}
            />
          </div>
        </div>

        {/* CPU */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, rgba(34,197,94,0.3), rgba(34,197,94,0.1))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Cpu size={24} color="#4ade80" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
                {status?.cpu || 0}%
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                {status?.system?.cpuCores || 1} vCPU
              </div>
            </div>
          </div>
          <div className="progress-bar">
            <div 
              className={`progress-fill ${(status?.cpu || 0) > 80 ? 'red' : (status?.cpu || 0) > 60 ? 'yellow' : 'green'}`}
              style={{ width: `${status?.cpu || 0}%` }}
            />
          </div>
        </div>

        {/* Players */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(168,85,247,0.1))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Users size={24} color="#c084fc" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
                {status?.players.length || 0}
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                Макс: {status?.maxPlayers || 20}
              </div>
            </div>
          </div>
          {status?.players && status.players.length > 0 && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Онлайн:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {status.players.map(player => (
                  <span key={player} style={{
                    padding: '4px 10px',
                    background: 'rgba(168,85,247,0.2)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#c084fc'
                  }}>
                    {player}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Uptime */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, rgba(234,179,8,0.3), rgba(234,179,8,0.1))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Clock size={24} color="#facc15" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
                {formatUptime(status?.startTime || null)}
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                {status?.status === 'online' ? 'Работает' : 'Сервер выключен'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'white', margin: '0 0 16px 0' }}>
          Информация о сервере
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div className="inner-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Режим игры</div>
            <div style={{ color: 'white', fontWeight: '600', textTransform: 'capitalize' }}>{status?.gamemode || 'survival'}</div>
          </div>
          <div className="inner-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Сложность</div>
            <div style={{ color: 'white', fontWeight: '600', textTransform: 'capitalize' }}>{status?.difficulty || 'normal'}</div>
          </div>
          <div className="inner-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>PvP</div>
            <div style={{ color: status?.pvp ? '#4ade80' : '#f87171', fontWeight: '600' }}>{status?.pvp ? 'Включен' : 'Выключен'}</div>
          </div>
          <div className="inner-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Whitelist</div>
            <div style={{ color: status?.whitelist ? '#4ade80' : 'rgba(255,255,255,0.7)', fontWeight: '600' }}>{status?.whitelist ? 'Включен' : 'Выключен'}</div>
          </div>
          <div className="inner-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Лицензия</div>
            <div style={{ color: '#facc15', fontWeight: '600' }}>TLauncher (Offline)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
