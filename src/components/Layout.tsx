import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Terminal, 
  Puzzle, 
  Settings, 
  Menu,
  X
} from 'lucide-react';
import { getStatus, ServerStatus } from '../api';

interface LayoutProps {
  children: React.ReactNode;
}

const LOGO_URL = 'https://img.favpng.com/16/19/19/minecraft-dirt-block-minecraft-grass-block-K19vEV6m_t.jpg';

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/console', icon: Terminal, label: 'Консоль' },
    { path: '/files', icon: FolderOpen, label: 'Файлы' },
    { path: '/plugins', icon: Puzzle, label: 'Плагины' },
    { path: '/settings', icon: Settings, label: 'Настройки' },
  ];

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'online': return '#22c55e';
      case 'offline': return '#6b7280';
      case 'starting': return '#eab308';
      case 'stopping': return '#f97316';
      default: return '#6b7280';
    }
  };

  const getStatusText = (s: string) => {
    switch (s) {
      case 'online': return 'Онлайн';
      case 'offline': return 'Оффлайн';
      case 'starting': return 'Запуск...';
      case 'stopping': return 'Остановка...';
      default: return 'Неизвестно';
    }
  };

  return (
    <div className="min-h-screen w-full flex relative">
      {/* Новый фон для панели */}
      <div className="panel-background" />
      
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="glass-card md:hidden"
        style={{
          position: 'fixed',
          top: '16px',
          left: '16px',
          zIndex: 100,
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {sidebarOpen ? <X size={24} color="white" /> : <Menu size={24} color="white" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`glass-sidebar ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '280px',
          zIndex: 50,
          transition: 'transform 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '32px' }}>
          <img 
            src={LOGO_URL} 
            alt="Logo" 
            style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
            }} 
          />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '700', color: 'white', margin: 0 }}>MineHost</h1>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Local Panel</p>
          </div>
        </div>

        {/* Server Status Card */}
        <div className="inner-card" style={{ padding: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div 
              className={status?.status === 'starting' ? 'animate-pulse' : ''}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: getStatusColor(status?.status || 'offline'),
                boxShadow: status?.status === 'online' ? '0 0 12px #22c55e' : 'none'
              }}
            />
            <span style={{ color: 'white', fontWeight: '600', fontSize: '14px' }}>
              {getStatusText(status?.status || 'offline')}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
            Игроки: <span style={{ color: '#4ade80', fontWeight: '600' }}>{status?.players.length || 0}</span>/{status?.maxPlayers || 20}
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
            Версия: <span style={{ color: '#60a5fa' }}>{status?.version || '1.16.5'}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
                style={{ marginBottom: '8px' }}
              >
                <Icon size={20} />
                <span style={{ fontWeight: '500' }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
            MineHost Panel v1.0
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 40,
          }}
          className="md:hidden"
        />
      )}

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          marginLeft: '0',
          padding: '24px',
          minHeight: '100vh',
          position: 'relative',
          zIndex: 10,
        }}
        className="md:ml-[280px]"
      >
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
};
