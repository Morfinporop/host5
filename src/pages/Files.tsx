import React, { useState, useEffect } from 'react';
import { Folder, File, ArrowLeft, Save, X, RefreshCw, Edit3 } from 'lucide-react';
import { getFiles, readFile, writeFile } from '../api';

export const Files: React.FC = () => {
  const [currentPath, setCurrentPath] = useState('');
  const [files, setFiles] = useState<Array<{name: string; type: string; size: number}>>([]);
  const [loading, setLoading] = useState(true);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchFiles = async (path: string) => {
    setLoading(true);
    try {
      const data = await getFiles(path);
      setFiles(data.files || []);
    } catch (e) {
      console.error('Failed to fetch files:', e);
      setFiles([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFiles(currentPath);
  }, [currentPath]);

  const handleNavigate = (name: string, type: string) => {
    if (type === 'directory' || type === 'folder') {
      setCurrentPath(currentPath ? `${currentPath}/${name}` : name);
    } else {
      handleEdit(currentPath ? `${currentPath}/${name}` : name);
    }
  };

  const handleBack = () => {
    const parts = currentPath.split('/');
    parts.pop();
    setCurrentPath(parts.join('/'));
  };

  const handleEdit = async (path: string) => {
    try {
      const data = await readFile(path);
      setFileContent(data.content || '');
      setEditingFile(path);
    } catch (e) {
      console.error('Failed to read file:', e);
    }
  };

  const handleSave = async () => {
    if (!editingFile) return;
    setSaving(true);
    try {
      await writeFile(editingFile, fileContent);
      setEditingFile(null);
    } catch (e) {
      console.error('Failed to save file:', e);
    }
    setSaving(false);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const getFileIcon = (_name: string, type: string) => {
    if (type === 'directory' || type === 'folder') {
      return <Folder size={20} color="#facc15" />;
    }
    return <File size={20} color="#60a5fa" />;
  };

  return (
    <div style={{ paddingTop: '20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
          Файлы
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
          Управление файлами сервера
        </p>
      </div>

      {/* File Editor Modal */}
      {editingFile && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '900px', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Edit3 size={20} color="#60a5fa" />
                <span style={{ color: 'white', fontWeight: '600' }}>{editingFile}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn-success" 
                  onClick={handleSave}
                  disabled={saving}
                  style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Save size={16} />
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button 
                  className="btn-secondary" 
                  onClick={() => setEditingFile(null)}
                  style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <X size={16} />
                  Закрыть
                </button>
              </div>
            </div>
            <textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              style={{
                flex: 1,
                padding: '20px',
                background: 'rgba(0,0,0,0.6)',
                color: '#4ade80',
                fontFamily: 'monospace',
                fontSize: '14px',
                lineHeight: '1.6',
                border: 'none',
                resize: 'none',
                outline: 'none'
              }}
            />
          </div>
        </div>
      )}

      {/* File Browser */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ 
          padding: '16px 20px', 
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <button 
            className="btn-secondary" 
            onClick={handleBack}
            disabled={!currentPath}
            style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px', opacity: currentPath ? 1 : 0.5 }}
          >
            <ArrowLeft size={16} />
            Назад
          </button>
          
          <div style={{ 
            flex: 1, 
            padding: '10px 16px', 
            background: 'rgba(0,0,0,0.3)', 
            borderRadius: '10px',
            color: 'rgba(255,255,255,0.7)',
            fontFamily: 'monospace',
            fontSize: '14px'
          }}>
            /{currentPath || 'minecraft'}
          </div>

          <button 
            className="btn-secondary" 
            onClick={() => fetchFiles(currentPath)}
            style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={16} />
            Обновить
          </button>
        </div>

        {/* File List */}
        <div style={{ padding: '16px' }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
              Загрузка файлов...
            </div>
          ) : files.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
              Папка пуста. Запустите сервер чтобы создать файлы.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {files.sort((a, b) => {
                if (a.type === 'directory' && b.type !== 'directory') return -1;
                if (a.type !== 'directory' && b.type === 'directory') return 1;
                return a.name.localeCompare(b.name);
              }).map((file) => (
                <div 
                  key={file.name}
                  className="file-item"
                  onClick={() => handleNavigate(file.name, file.type)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {getFileIcon(file.name, file.type)}
                    <span style={{ color: 'white', fontWeight: '500' }}>{file.name}</span>
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                    {file.type === 'directory' || file.type === 'folder' ? 'Папка' : formatSize(file.size)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Help */}
      <div className="glass-card" style={{ padding: '20px', marginTop: '20px' }}>
        <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: '0 0 12px 0' }}>
          Важные файлы
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div className="inner-card" style={{ padding: '12px' }}>
            <div style={{ color: '#60a5fa', fontWeight: '600', fontSize: '14px' }}>server.properties</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Настройки сервера</div>
          </div>
          <div className="inner-card" style={{ padding: '12px' }}>
            <div style={{ color: '#60a5fa', fontWeight: '600', fontSize: '14px' }}>plugins/</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Папка с плагинами</div>
          </div>
          <div className="inner-card" style={{ padding: '12px' }}>
            <div style={{ color: '#60a5fa', fontWeight: '600', fontSize: '14px' }}>world/</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Файлы мира</div>
          </div>
          <div className="inner-card" style={{ padding: '12px' }}>
            <div style={{ color: '#60a5fa', fontWeight: '600', fontSize: '14px' }}>ops.json</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Список операторов</div>
          </div>
        </div>
      </div>
    </div>
  );
};
