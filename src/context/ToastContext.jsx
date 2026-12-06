import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';
import { EASE_SMOOTH } from '../components/Motion/MotionPrimitives';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const confirmResolverRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 3800) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    }
    return id;
  }, [dismissToast]);

  const toast = {
    success: (msg, duration) => addToast(msg, 'success', duration),
    error: (msg, duration) => addToast(msg, 'error', duration),
    info: (msg, duration) => addToast(msg, 'info', duration),
  };

  const confirm = useCallback(({
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary'
  }) => {
    return new Promise((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmState({ title, message, confirmText, cancelText, variant });
    });
  }, []);

  const handleConfirmResponse = (result) => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(result);
      confirmResolverRef.current = null;
    }
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Floating Animated Toast Container */}
      <div className="fixed bottom-5 right-5 z-[1100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const styles =
              t.type === 'success'
                ? 'bg-[#10192D] text-white border-[#07865F]'
                : t.type === 'error'
                ? 'bg-red-950 text-white border-red-600'
                : 'bg-white text-[#10192D] border-[#E5E9EC] shadow-xl';

            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.94 }}
                transition={{ duration: 0.26, ease: EASE_SMOOTH }}
                className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl border shadow-xl ${styles}`}
              >
                {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#CFF7E8] shrink-0 mt-0.5" />}
                {t.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
                {t.type === 'info' && <Info className="w-5 h-5 text-[#07865F] shrink-0 mt-0.5" />}
                <p className="text-xs font-semibold leading-relaxed flex-1">{t.message}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="opacity-70 hover:opacity-100 transition-opacity shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Animated Confirmation Dialog Modal */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[1200] bg-[#10192D]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E5E9EC] space-y-5"
            >
              <div className="flex items-start gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmState.variant === 'danger' ? 'bg-red-100 text-red-600' : 'bg-[#CFF7E8] text-[#07865F]'
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-[#10192D] font-heading">
                    {confirmState.title}
                  </h3>
                  <p className="text-xs text-[#667085] leading-relaxed">
                    {confirmState.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5E9EC]">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleConfirmResponse(false)}
                  className="px-4 py-2 rounded-xl bg-[#EFF3F7] hover:bg-slate-200 text-[#10192D] text-xs font-bold transition-colors"
                >
                  {confirmState.cancelText}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleConfirmResponse(true)}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md transition-all ${
                    confirmState.variant === 'danger'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gradient-to-r from-[#07865F] to-[#006B63] hover:opacity-95'
                  }`}
                >
                  {confirmState.confirmText}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: {
        success: () => {},
        error: () => {},
        info: () => {}
      },
      confirm: async ({ message }) => window.confirm(message)
    };
  }
  return ctx;
}
