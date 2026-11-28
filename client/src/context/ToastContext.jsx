import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback(id => setToasts(t => t.filter(x => x.id !== id)), []);
  const hide = useCallback(id => {
    setToasts(t => t.map(x => (x.id === id ? { ...x, hiding: true } : x)));
    setTimeout(() => remove(id), 200);
  }, [remove]);

  const toast = useCallback((message, type = 'success') => {
    const id = nextId++;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => hide(id), 4500);
  }, [hide]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-container position-fixed bottom-0 end-0 p-3">
        {toasts.map(t => (
          <div key={t.id} className={`toast app-toast toast-${t.type} fade ${t.hiding ? '' : 'show'}`}
               role={t.type === 'success' ? 'status' : 'alert'}>
            <div className="d-flex align-items-start gap-2 p-3">
              <i className={`bi ${t.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`} />
              <div className="flex-grow-1">{t.message}</div>
              <button type="button" className="btn-close btn-close-sm" aria-label="Close" onClick={() => hide(t.id)} />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
