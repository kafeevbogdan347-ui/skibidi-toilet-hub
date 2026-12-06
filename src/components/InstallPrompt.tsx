import React, { useState, useEffect } from 'react';
import {
  Download,
  X,
  Smartphone,
  CheckCircle2,
  Share2,
  PlusSquare,
  Sparkles,
  Zap,
  Shield,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { safeStorage } from '../utils/storage';

const STORAGE_DISMISSED_KEY = 'skibidi_install_prompt_dismissed_v3';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const InstallPrompt: React.FC = () => {
  const { language } = useLanguage();
  const { incrementStat } = useAuth();
  const isEn = language === 'en';

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  useEffect(() => {
    // Check if already in standalone (installed) mode
    const isRunningStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isRunningStandalone) {
      setIsStandalone(true);
      return;
    }

    // Check if previously dismissed recently
    const dismissedAt = safeStorage.getJSON<number | null>(STORAGE_DISMISSED_KEY, null);
    if (dismissedAt && Date.now() - dismissedAt < 1000 * 60 * 60 * 24 * 3) {
      // Dismissed in last 3 days
      return;
    }

    // Check iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    if (isIosDevice) {
      setIsIOS(true);
      // Show prompt after a slight delay on iOS
      const timer = setTimeout(() => setIsVisible(true), 3500);
      return () => clearTimeout(timer);
    }

    // Handle beforeinstallprompt on Chromium / Android
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Also listen for appinstalled event
    const installedHandler = () => {
      setInstalledSuccess(true);
      setIsVisible(false);
      incrementStat('totalPoints', 50);
    };
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, [incrementStat]);

  const handleDismiss = () => {
    setIsVisible(false);
    safeStorage.setJSON(STORAGE_DISMISSED_KEY, Date.now());
  };

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }

    if (!deferredPrompt) {
      return;
    }

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalledSuccess(true);
        setIsVisible(false);
        incrementStat('totalPoints', 50);
      }
      setDeferredPrompt(null);
    } catch {
      // Fallback
    }
  };

  if (isStandalone || !isVisible) {
    return null;
  }

  return (
    <aside
      id="pwa-install-banner"
      aria-label={isEn ? 'Install tactical app on device' : 'Установка приложения на устройство'}
      className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-slate-900/95 border border-cyan-500/40 rounded-2xl shadow-2xl p-4 backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-300 selection:bg-cyan-500 selection:text-black"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center text-2xl shadow-inner border border-cyan-400/40 shrink-0">
          📱
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>{isEn ? 'Install Tactical App' : 'Установить на Экран'}</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                PWA
              </span>
            </h4>
            <button
              onClick={handleDismiss}
              className="text-slate-500 hover:text-slate-300 transition-colors p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            {isEn
              ? 'Add to home screen for instant fullscreen launch, offline caching & bonus +50 XP.'
              : 'Добавьте на домашний экран для быстрого входа без браузера, офлайн-кэша и бонуса +50 XP.'}
          </p>

          {/* Action buttons */}
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={handleInstallClick}
              className="flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isEn ? 'Install App (+50 XP)' : 'Установить (+50 XP)'}</span>
            </button>
            <button
              onClick={handleDismiss}
              className="py-1.5 px-2.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-medium transition-colors"
            >
              {isEn ? 'Later' : 'Позже'}
            </button>
          </div>

          {/* iOS Guide popup if opened */}
          {showIOSGuide && (
            <div className="mt-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Share2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Instructions for iPhone / iPad:' : 'Инструкция для iPhone / iPad:'}</span>
              </div>
              <p>1. {isEn ? 'Tap the "Share" button in Safari bottom bar' : 'Нажмите кнопку «Поделиться» 📤 внизу Safari'}</p>
              <p>2. {isEn ? 'Scroll down and select "Add to Home Screen"' : 'Прокрутите вниз и выберите «На экран «Домой» ➕'}</p>
              <p>3. {isEn ? 'Tap "Add" in top right corner' : 'Нажмите «Добавить» в верхнем правом углу'}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
