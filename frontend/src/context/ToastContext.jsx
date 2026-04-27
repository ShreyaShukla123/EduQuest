import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastCtx = createContext(null);

const icons = {
  success: <CheckCircle2 size={16} />,
  error: <XCircle size={16} />,
  warning: <AlertTriangle size={16} />,
  info: <Info size={16} />,
};

const colors = {
  success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.35)', color: 'var(--success)' },
  error:   { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.35)',  color: 'var(--danger)' },
  warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)', color: 'var(--warning)' },
  info:    { bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.35)', color: 'var(--primary)' },
};

function ToastList({ toasts, dismiss }) {
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none'
    }}>
      {toasts.map(t => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="toast-item" style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: c.bg, border: `1px solid ${c.border}`, color: c.color,
            borderRadius: 10, padding: '10px 14px',
            fontSize: '0.875rem', fontWeight: 600,
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            pointerEvents: 'all', minWidth: 240, maxWidth: 360,
          }}>
            {icons[t.type]}
            <span style={{ flex: 1, color: 'var(--text)' }}>{t.msg}</span>
            <button onClick={() => dismiss(t.id)} style={{
              background: 'none', border: 'none', color: 'var(--text-3)',
              cursor: 'pointer', padding: 2, display: 'flex'
            }}>
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => dismiss(id), 3500);
  }, [dismiss]);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <ToastList toasts={toasts} dismiss={dismiss} />
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
