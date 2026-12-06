import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Copy, Check, Home, RefreshCw, Trash2 } from 'lucide-react';
import { safeStorage } from '../utils/storage';

interface Props {
  children: ReactNode;
  /** Вызывается при нажатии «В меню» — позволяет вернуть роутер в корень. */
  onReset?: () => void;
  /** Ключ: при его изменении граница ошибок сбрасывается автоматически. */
  resetKey?: string | number;
  /** Тихий режим для модалок: не занимает весь экран. */
  silent?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  componentStack: string | null;
  copied: boolean;
  lastResetKey: string | number | undefined;
}

function detectRu(): boolean {
  try {
    const saved = safeStorage.get('skibidi_app_language');
    if (saved === 'ru') return true;
    if (saved === 'en') return false;
    return typeof navigator !== 'undefined' && navigator.language.startsWith('ru');
  } catch {
    return true;
  }
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      componentStack: null,
      copied: false,
      lastResetKey: props.resetKey,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  /** Смена resetKey (например, переход в другой раздел) снимает экран ошибки. */
  public static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.lastResetKey) {
      return { hasError: false, error: null, componentStack: null, lastResetKey: props.resetKey };
    }
    return null;
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
    this.setState({ componentStack: errorInfo.componentStack ?? null });
  }

  private handleReload = () => window.location.reload();

  private handleReset = () => {
    this.setState({ hasError: false, error: null, componentStack: null, copied: false });
    this.props.onReset?.();
  };

  private handleHardReset = () => {
    // Частая причина падений — повреждённые данные в localStorage
    // (оборванный JSON истории чата). Даём кнопку, чтобы вычистить их.
    safeStorage.wipe();
    window.location.hash = '#/menu';
    window.location.reload();
  };

  private handleCopy = async () => {
    const report = [
      `Error: ${this.state.error?.message ?? 'unknown'}`,
      `Stack: ${this.state.error?.stack ?? '—'}`,
      `Components: ${this.state.componentStack ?? '—'}`,
      `UA: ${navigator.userAgent}`,
      `URL: ${window.location.href}`,
      `Time: ${new Date().toISOString()}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(report);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      /* буфер обмена недоступен */
    }
  };

  public override render() {
    if (!this.state.hasError) return this.props.children;

    const ru = detectRu();
    const compact = this.props.silent;

    return (
      <div
        role="alert"
        className={`flex w-full flex-col items-center justify-center p-6 text-center ${
          compact ? 'py-12' : 'min-h-screen bg-zinc-950'
        } text-white`}
      >
        <div className="w-full max-w-md rounded-2xl border border-red-500/40 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-600/20 text-red-500">
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          </div>

          <h2 className="mb-2 text-xl font-black uppercase tracking-wider text-white">
            {ru ? 'Системный сбой протокола' : 'Protocol failure'}
          </h2>
          <p className="mb-6 text-xs leading-relaxed text-zinc-400">
            {ru
              ? 'Модуль интерфейса аварийно остановлен. Можно вернуться в меню — остальные разделы продолжат работать.'
              : 'An interface module crashed. You can return to the menu — other sections keep working.'}
          </p>

          {this.state.error && (
            <div className="mb-5 max-h-32 overflow-auto rounded-xl border border-zinc-800 bg-black/60 p-3 text-left font-mono text-[11px] text-red-400">
              {this.state.error.message || String(this.state.error)}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={this.handleReset}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-700 active:scale-95 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ru ? 'В меню' : 'To menu'}</span>
            </button>
            <button
              onClick={this.handleReload}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-500 active:scale-95 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ru ? 'Перезагрузить' : 'Reload'}</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={this.handleCopy}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 transition hover:text-zinc-300 cursor-pointer"
            >
              {this.state.copied ? (
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
              <span>
                {this.state.copied
                  ? ru
                    ? 'Скопировано'
                    : 'Copied'
                  : ru
                    ? 'Скопировать отчёт'
                    : 'Copy report'}
              </span>
            </button>

            <button
              onClick={this.handleHardReset}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600 transition hover:text-red-400 cursor-pointer"
              title={ru ? 'Удалить сохранённые данные и перезапустить' : 'Wipe saved data and restart'}
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>{ru ? 'Сбросить данные' : 'Wipe data'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
