/**
 * Глобальные тактические уведомления (тосты).
 * Раньше приложение молча проглатывало ошибки сети и сохранения —
 * теперь у любого экрана есть единый способ сообщить игроку, что произошло.
 */

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, WifiOff, X } from 'lucide-react';

export type ToastKind = 'info' | 'success' | 'error' | 'offline';

export interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastContextType {
  toasts: Toast[];
  push: (toast: Omit<Toast, 'id'> & { durationMs?: number }) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const KIND_STYLES: Record<ToastKind, { border: string; glow: string; icon: React.ElementType; tint: string }> = {
  info: { border: 'border-cyan-500/40', glow: 'shadow-cyan-900/40', icon: Info, tint: 'text-cyan-400' },
  success: { border: 'border-emerald-500/40', glow: 'shadow-emerald-900/40', icon: CheckCircle2, tint: 'text-emerald-400' },
  error: { border: 'border-red-500/50', glow: 'shadow-red-900/50', icon: AlertTriangle, tint: 'text-red-400' },
  offline: { border: 'border-amber-500/40', glow: 'shadow-amber-900/40', icon: WifiOff, tint: 'text-amber-400' },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    ({ durationMs = 4200, ...toast }: Omit<Toast, 'id'> & { durationMs?: number }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      // Держим максимум 3 уведомления, чтобы не перекрывать интерфейс.
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      if (durationMs > 0) {
        timers.current[id] = setTimeout(() => dismiss(id), durationMs);
      }
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex flex-col items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        {toasts.map((toast) => {
          const style = KIND_STYLES[toast.kind];
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto sk-animate-toast flex w-full max-w-sm items-start gap-3 rounded-2xl border ${style.border} bg-zinc-950/95 px-4 py-3 shadow-2xl ${style.glow} backdrop-blur-xl`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.tint}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-black uppercase tracking-wider text-white">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(toast.id)}
                aria-label="Закрыть уведомление"
                className="shrink-0 rounded-lg p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  // Безопасный no-op, если компонент отрендерен вне провайдера.
  if (!ctx) return { toasts: [], push: () => '', dismiss: () => {} };
  return ctx;
};
