import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, RotateCcw } from 'lucide-react';
import { getConsole, sendCommand, clearConsole } from '../api';

export const Console: React.FC = () => {
  const [logs, setLogs] = useState<Array<{timestamp: string; message: string}>>([]);
  const [command, setCommand] = useState('');
  const [sending, setSending] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const fetchLogs = async () => {
    try {
      const data = await getConsole();
      setLogs(data.logs || []);
    } catch (e) {
      console.error('Failed to fetch logs:', e);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 1500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleSend = async () => {
    if (!command.trim()) return;
    setSending(true);
    try {
      await sendCommand(command);
      setCommand('');
    } catch (e) {
      console.error('Failed to send command:', e);
    }
    setSending(false);
  };

  const handleClear = async () => {
    try {
      await clearConsole();
      setLogs([]);
    } catch (e) {
      console.error('Failed to clear console:', e);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getLogColor = (message: string) => {
    if (message.includes('ERROR') || message.includes('WARN')) return '#f87171';
    if (message.includes('INFO')) return '#4ade80';
    if (message.startsWith('>')) return '#60a5fa';
    return 'rgba(255,255,255,0.8)';
  };

  return (
    <div style={{ paddingTop: '20px', height: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
          Консоль
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
          Логи сервера и выполнение команд
        </p>
      </div>

      {/* Console Window */}
      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* Toolbar */}
        <div style={{ 
          padding: '16px 20px', 
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#eab308' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ marginLeft: '12px', color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
              Server Console
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className="btn-secondary" 
              onClick={fetchLogs}
              style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
            >
              <RotateCcw size={14} />
              Обновить
            </button>
            <button 
              className="btn-secondary" 
              onClick={handleClear}
              style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
            >
              <Trash2 size={14} />
              Очистить
            </button>
          </div>
        </div>

        {/* Logs */}
        <div 
          className="console-window"
          style={{ 
            flex: 1, 
            overflow: 'auto', 
            margin: '16px',
            borderRadius: '12px',
          }}
        >
          {logs.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
              Консоль пуста. Запустите сервер для просмотра логов.
            </div>
          ) : (
            logs.map((log, index) => (
              <div key={index} className="console-line" style={{ color: getLogColor(log.message) }}>
                <span style={{ color: 'rgba(255,255,255,0.3)', marginRight: '12px', fontSize: '11px' }}>
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                {log.message}
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>

        {/* Command Input */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Введите команду (например: list, help, say Hello)"
              className="glass-input"
              style={{ flex: 1 }}
            />
            <button 
              className="btn-success" 
              onClick={handleSend}
              disabled={sending || !command.trim()}
              style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px', opacity: sending || !command.trim() ? 0.7 : 1 }}
            >
              <Send size={18} />
              Отправить
            </button>
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            Популярные команды: <code style={{ color: '#60a5fa' }}>list</code>, <code style={{ color: '#60a5fa' }}>help</code>, <code style={{ color: '#60a5fa' }}>say [сообщение]</code>, <code style={{ color: '#60a5fa' }}>op [игрок]</code>, <code style={{ color: '#60a5fa' }}>whitelist add [игрок]</code>
          </div>
        </div>
      </div>
    </div>
  );
};
