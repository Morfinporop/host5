import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Shield, Zap, Server, ChevronRight } from 'lucide-react';

const LOGO_URL = 'https://img.favpng.com/16/19/19/minecraft-dirt-block-minecraft-grass-block-K19vEV6m_t.jpg';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen w-full relative">
      {/* Background */}
      <div className="landing-background" />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img 
              src={LOGO_URL} 
              alt="Logo" 
              style={{ width: '48px', height: '48px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }} 
            />
            <span style={{ fontSize: '24px', fontWeight: '700', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              MineHost
            </span>
          </div>
          <Link to="/dashboard">
            <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              Открыть панель
              <ChevronRight size={18} />
            </button>
          </Link>
        </header>

        {/* Hero */}
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
          <div style={{ textAlign: 'center', maxWidth: '800px' }}>
            <h1 style={{ 
              fontSize: 'clamp(36px, 6vw, 64px)', 
              fontWeight: '800', 
              color: 'white', 
              margin: '0 0 24px 0',
              textShadow: '0 4px 8px rgba(0,0,0,0.5)',
              lineHeight: '1.1'
            }}>
              Твой личный
              <span style={{ 
                background: 'linear-gradient(135deg, #22c55e, #4ade80)', 
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'block'
              }}>
                Minecraft сервер
              </span>
            </h1>
            <p style={{ 
              fontSize: '20px', 
              color: 'rgba(255,255,255,0.8)', 
              maxWidth: '600px', 
              margin: '0 auto 40px',
              lineHeight: '1.6'
            }}>
              Запусти свой сервер Paper 1.16.5 с поддержкой TLauncher. 
              Полный контроль через удобную панель управления.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/dashboard">
                <button className="btn-success" style={{ padding: '18px 36px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Rocket size={22} />
                  Запустить сервер
                </button>
              </Link>
            </div>
          </div>
        </main>

        {/* Features */}
        <section style={{ padding: '60px 40px', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ 
              textAlign: 'center', 
              fontSize: '32px', 
              fontWeight: '700', 
              color: 'white', 
              marginBottom: '48px',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)'
            }}>
              Возможности
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
              <div className="landing-card">
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '14px', 
                  background: 'linear-gradient(135deg, rgba(34,197,94,0.3), rgba(34,197,94,0.1))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}>
                  <Zap size={28} color="#4ade80" />
                </div>
                <h3 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: '0 0 12px 0' }}>
                  Быстрый запуск
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: '1.6' }}>
                  Автоматическая установка Paper 1.16.5. Сервер готов к игре за минуту.
                </p>
              </div>

              <div className="landing-card">
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '14px', 
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(59,130,246,0.1))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}>
                  <Server size={28} color="#60a5fa" />
                </div>
                <h3 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: '0 0 12px 0' }}>
                  Полный контроль
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: '1.6' }}>
                  Консоль, файловый менеджер, установка плагинов и настройки сервера.
                </p>
              </div>

              <div className="landing-card">
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '14px', 
                  background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(168,85,247,0.1))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}>
                  <Shield size={28} color="#c084fc" />
                </div>
                <h3 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: '0 0 12px 0' }}>
                  TLauncher Ready
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: '1.6' }}>
                  Offline режим включён по умолчанию. Играй с друзьями без лицензии.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Connection Info */}
        <section style={{ padding: '60px 40px' }}>
          <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
              <h3 style={{ color: 'white', fontSize: '24px', fontWeight: '600', margin: '0 0 20px 0' }}>
                IP для подключения
              </h3>
              <code style={{ 
                display: 'block',
                padding: '20px 32px', 
                background: 'rgba(0,0,0,0.4)', 
                borderRadius: '12px', 
                color: '#4ade80', 
                fontSize: '22px',
                fontFamily: 'monospace',
                fontWeight: '600',
                marginBottom: '20px'
              }}>
                metro.proxy.rlwy.net:22521
              </code>
              <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
                Добавь этот адрес в TLauncher для подключения к серверу
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ padding: '24px 32px', borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.4)', margin: 0, fontSize: '14px' }}>
            MineHost Panel © 2025 • Powered by Railway
          </p>
        </footer>
      </div>
    </div>
  );
};
