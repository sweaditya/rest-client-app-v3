import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Clock, Trash2, ChevronLeft, ChevronRight, Terminal, Zap } from 'lucide-react';

interface RequestHistory {
  id: number;
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string;
  response?: string;
  statusCode?: number;
  statusText?: string;
  responseTime?: number;
  createdAt: string;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function Home() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts');
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [selectedHistory, setSelectedHistory] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(true);

  const fetchHistory = useCallback(async (page: number = 1) => {
    try {
      const res = await fetch(`/api/history?page=${page}&limit=20`);
      const data = await res.json();
      setHistory(data.items);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const executeRequest = async () => {
    setLoading(true);
    setResponse(null);

    try {
      let parsedHeaders = {};
      if (headers.trim()) {
        try {
          parsedHeaders = JSON.parse(headers);
        } catch (e) {
          setResponse({ error: 'Invalid JSON in headers' });
          setLoading(false);
          return;
        }
      }

      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          url,
          headers: parsedHeaders,
          body: body.trim() || undefined,
        }),
      });

      const data = await res.json();
      setResponse(data);
      await fetchHistory();
    } catch (error: any) {
      setResponse({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = async (id: number) => {
    try {
      const res = await fetch(`/api/history/${id}`);
      const item = await res.json();
      setMethod(item.method);
      setUrl(item.url);
      setHeaders(item.headers ? JSON.stringify(item.headers, null, 2) : '');
      setBody(item.body || '');
      setResponse({
        response: item.response,
        statusCode: item.statusCode,
        statusText: item.statusText,
        responseTime: item.responseTime,
      });
      setSelectedHistory(id);
    } catch (error) {
      console.error('Failed to load history item:', error);
    }
  };

  const deleteHistoryItem = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/history/${id}`, { method: 'DELETE' });
      await fetchHistory(pagination.page);
      if (selectedHistory === id) {
        setSelectedHistory(null);
      }
    } catch (error) {
      console.error('Failed to delete history item:', error);
    }
  };

  const getStatusColor = (code?: number) => {
    if (!code) return 'var(--error)';
    if (code >= 200 && code < 300) return 'var(--success)';
    if (code >= 300 && code < 400) return 'var(--warning)';
    return 'var(--error)';
  };

  return (
    <div className="app">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Oxanium:wght@700;800&display=swap');

        :root {
          --bg-primary: #0a0e14;
          --bg-secondary: #0f141c;
          --bg-tertiary: #151b26;
          --accent: #00ff9f;
          --accent-dim: #00cc7f;
          --text: #e6edf3;
          --text-dim: #8b949e;
          --border: #1f2937;
          --success: #00ff9f;
          --warning: #ffb800;
          --error: #ff4d4d;
          --shadow: rgba(0, 255, 159, 0.1);
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'JetBrains Mono', monospace;
          background: var(--bg-primary);
          color: var(--text);
          overflow-x: hidden;
        }

        .app {
          min-height: 100vh;
          display: grid;
          grid-template-rows: auto 1fr;
        }

        .header {
          background: var(--bg-secondary);
          border-bottom: 2px solid var(--accent);
          padding: 1.5rem 2rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 4px 20px var(--shadow);
        }

        .logo {
          font-family: 'Oxanium', monospace;
          font-size: 2rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--accent) 0%, #00ccff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .pulse {
          width: 12px;
          height: 12px;
          background: var(--accent);
          border-radius: 50%;
          box-shadow: 0 0 20px var(--accent);
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.8); }
        }

        .container {
          display: grid;
          grid-template-columns: 1fr 400px;
          height: calc(100vh - 90px);
          gap: 0;
        }

        .main-panel {
          display: flex;
          flex-direction: column;
          background: var(--bg-primary);
          border-right: 1px solid var(--border);
        }

        .request-builder {
          padding: 2rem;
          flex: 1;
          overflow-y: auto;
        }

        .method-url {
          display: grid;
          grid-template-columns: 140px 1fr auto;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .method-select {
          background: var(--bg-tertiary);
          border: 2px solid var(--border);
          color: var(--accent);
          padding: 0.875rem 1rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
        }

        .method-select:hover {
          border-color: var(--accent);
          box-shadow: 0 0 15px var(--shadow);
        }

        .method-select:focus {
          outline: none;
          border-color: var(--accent);
        }

        .url-input {
          background: var(--bg-tertiary);
          border: 2px solid var(--border);
          color: var(--text);
          padding: 0.875rem 1rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.95rem;
          transition: all 0.2s;
        }

        .url-input:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 15px var(--shadow);
        }

        .send-btn {
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dim) 100%);
          border: none;
          color: var(--bg-primary);
          padding: 0.875rem 2rem;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-transform: uppercase;
          transition: all 0.3s;
          position: relative;
          overflow: hidden;
        }

        .send-btn::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .send-btn:hover::before {
          width: 300px;
          height: 300px;
        }

        .send-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px var(--shadow);
        }

        .send-btn:active {
          transform: translateY(0);
        }

        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .section-label {
          color: var(--accent);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .section-label::before {
          content: '▸';
          color: var(--accent);
        }

        textarea {
          background: var(--bg-tertiary);
          border: 2px solid var(--border);
          color: var(--text);
          padding: 1rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.875rem;
          width: 100%;
          resize: vertical;
          transition: all 0.2s;
          line-height: 1.6;
        }

        textarea:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 15px var(--shadow);
        }

        .input-group {
          margin-bottom: 2rem;
        }

        .response-panel {
          background: var(--bg-secondary);
          padding: 2rem;
          border-top: 1px solid var(--border);
        }

        .response-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          font-weight: 700;
          font-size: 0.875rem;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.05);
        }

        .response-time {
          color: var(--text-dim);
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .response-content {
          background: var(--bg-tertiary);
          border: 2px solid var(--border);
          padding: 1rem;
          max-height: 300px;
          overflow-y: auto;
          font-size: 0.875rem;
          line-height: 1.6;
        }

        .response-content pre {
          margin: 0;
          white-space: pre-wrap;
          word-break: break-all;
        }

        .history-panel {
          background: var(--bg-secondary);
          border-left: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .history-header {
          padding: 1.5rem;
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .history-title {
          font-family: 'Oxanium', monospace;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--accent);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .history-list {
          flex: 1;
          overflow-y: auto;
          padding: 0.5rem;
        }

        .history-item {
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          padding: 1rem;
          margin-bottom: 0.5rem;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .history-item:hover {
          border-color: var(--accent);
          transform: translateX(-4px);
          box-shadow: 4px 0 0 var(--accent);
        }

        .history-item.selected {
          border-color: var(--accent);
          background: rgba(0, 255, 159, 0.05);
        }

        .history-method {
          font-weight: 700;
          font-size: 0.75rem;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }

        .history-url {
          font-size: 0.75rem;
          color: var(--text-dim);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 0.5rem;
        }

        .history-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.7rem;
          color: var(--text-dim);
        }

        .delete-btn {
          background: none;
          border: none;
          color: var(--error);
          cursor: pointer;
          padding: 0.25rem;
          display: flex;
          align-items: center;
          transition: all 0.2s;
        }

        .delete-btn:hover {
          transform: scale(1.2);
          filter: brightness(1.2);
        }

        .pagination {
          padding: 1rem 1.5rem;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .pagination-info {
          font-size: 0.75rem;
          color: var(--text-dim);
        }

        .pagination-controls {
          display: flex;
          gap: 0.5rem;
        }

        .page-btn {
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          color: var(--text);
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .page-btn:hover:not(:disabled) {
          border-color: var(--accent);
          color: var(--accent);
        }

        .page-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .loading {
          text-align: center;
          color: var(--text-dim);
          padding: 2rem;
        }

        .spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        ::-webkit-scrollbar-track {
          background: var(--bg-primary);
        }

        ::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: var(--accent-dim);
        }

        @media (max-width: 1024px) {
          .container {
            grid-template-columns: 1fr;
          }
          .history-panel {
            display: none;
          }
        }
      `}</style>

      <div className="header">
        <div className="pulse"></div>
        <div className="logo">
          <Terminal size={32} />
          API Nexus
        </div>
      </div>

      <div className="container">
        <div className="main-panel">
          <div className="request-builder">
            <div className="method-url">
              <select 
                className="method-select" 
                value={method} 
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
              </select>

              <input
                type="text"
                className="url-input"
                placeholder="https://api.example.com/endpoint"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && executeRequest()}
              />

              <motion.button
                className="send-btn"
                onClick={executeRequest}
                disabled={loading}
                whileTap={{ scale: 0.95 }}
              >
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    SENDING
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    EXECUTE
                  </>
                )}
              </motion.button>
            </div>

            <div className="input-group">
              <div className="section-label">Headers (JSON)</div>
              <textarea
                rows={6}
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                placeholder='{\n  "Content-Type": "application/json",\n  "Authorization": "Bearer token"\n}'
              />
            </div>

            <div className="input-group">
              <div className="section-label">Request Body</div>
              <textarea
                rows={8}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{\n  "key": "value"\n}'
              />
            </div>
          </div>

          {response && (
            <motion.div
              className="response-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="response-header">
                <div className="section-label">Response</div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  {response.responseTime && (
                    <div className="response-time">
                      <Zap size={14} />
                      {response.responseTime}ms
                    </div>
                  )}
                  {response.statusCode && (
                    <div 
                      className="status-badge" 
                      style={{ color: getStatusColor(response.statusCode) }}
                    >
                      {response.statusCode} {response.statusText}
                    </div>
                  )}
                </div>
              </div>
              <div className="response-content">
                <pre>{JSON.stringify(response.response || response.error, null, 2)}</pre>
              </div>
            </motion.div>
          )}
        </div>

        <div className="history-panel">
          <div className="history-header">
            <div className="history-title">
              <Clock size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
              History
            </div>
          </div>

          <div className="history-list">
            <AnimatePresence>
              {history.map((item, index) => (
                <motion.div
                  key={item.id}
                  className={`history-item ${selectedHistory === item.id ? 'selected' : ''}`}
                  onClick={() => loadHistoryItem(item.id)}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <div 
                    className="history-method" 
                    style={{ color: getStatusColor(item.statusCode) }}
                  >
                    {item.method}
                  </div>
                  <div className="history-url">{item.url}</div>
                  <div className="history-meta">
                    <span>
                      {item.statusCode || 'ERR'} · {item.responseTime}ms
                    </span>
                    <button
                      className="delete-btn"
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="pagination">
            <div className="pagination-info">
              {pagination.total} total · Page {pagination.page}/{pagination.totalPages}
            </div>
            <div className="pagination-controls">
              <button
                className="page-btn"
                onClick={() => fetchHistory(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                className="page-btn"
                onClick={() => fetchHistory(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
