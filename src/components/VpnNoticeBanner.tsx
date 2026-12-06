import React, { useState } from 'react';
import { Globe, ShieldAlert, X, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const VpnNoticeBanner: React.FC = () => {
  const { t, language } = useLanguage();
  const isRu = language === 'ru';

  // Persistent or session state
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('skibidi_vpn_banner_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  const [isAcknowledged, setIsAcknowledged] = useState<boolean>(() => {
    try {
      return localStorage.getItem('skibidi_vpn_confirmed') === 'true';
    } catch {
      return false;
    }
  });

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem('skibidi_vpn_banner_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  const handleAcknowledge = () => {
    setIsAcknowledged(true);
    setIsDismissed(true);
    try {
      localStorage.setItem('skibidi_vpn_confirmed', 'true');
      sessionStorage.setItem('skibidi_vpn_banner_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  const handleReopen = () => {
    setIsDismissed(false);
    try {
      sessionStorage.removeItem('skibidi_vpn_banner_dismissed');
    } catch {
      // ignore
    }
  };

  // If dismissed, show a discreet, compact floating pill at the top right so user can always re-verify
  if (isDismissed) {
    return (
      <div className="fixed top-2.5 right-2.5 sm:top-3 sm:right-4 z-50">
        <button
          id="btn-vpn-reopen-badge"
          onClick={handleReopen}
          className="group flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-950/80 px-2.5 py-1 text-[10px] sm:text-xs font-mono font-bold text-amber-300 backdrop-blur-md shadow-[0_0_15px_rgba(245,158,11,0.3)] transition hover:border-amber-400 hover:bg-amber-900/90 hover:scale-105 active:scale-95"
          title={isRu ? 'Нажмите, чтобы развернуть плашку про VPN' : 'Click to expand VPN notice'}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
          </span>
          <Globe className="h-3 w-3 text-amber-400" />
          <span>{isAcknowledged ? (isRu ? 'VPN ✓' : 'VPN ON') : (isRu ? 'НУЖЕН VPN' : 'VPN REQUIRED')}</span>
          <ChevronDown className="h-3 w-3 text-amber-400 transition-transform group-hover:translate-y-0.5" />
        </button>
      </div>
    );
  }

  return (
    <aside
      id="global-vpn-notice-banner"
      aria-label="VPN Requirement Notice"
      className="relative z-50 w-full border-b-2 border-amber-500/60 bg-gradient-to-r from-amber-950/95 via-red-950/90 to-zinc-950/95 text-white backdrop-blur-md shadow-[0_4px_25px_rgba(245,158,11,0.25)]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6 sm:py-2.5">
        {/* Left Side: Glowing Icon & Text Information */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/60 bg-amber-600/30 text-amber-300 shadow-inner">
            <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-80"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500"></span>
            </span>
          </div>

          <div className="min-w-0 text-left">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-200">
                {t.vpnNoticeTitle}
              </span>
              <span className="rounded-md bg-gradient-to-r from-red-600 to-amber-600 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-black uppercase text-white shadow">
                {t.vpnBadge}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-amber-100/90 leading-tight mt-0.5 max-w-3xl">
              {t.vpnNoticeDesc}
            </p>
          </div>
        </div>

        {/* Right Side: Action Confirmation & Dismiss Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            id="btn-vpn-banner-confirm"
            onClick={handleAcknowledge}
            className="flex items-center gap-1 rounded-lg sm:rounded-xl border border-emerald-500/60 bg-emerald-950/70 px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900 active:scale-95 shadow-sm"
            title={isRu ? 'Подтвердить, что VPN подключен' : 'Confirm VPN is active'}
          >
            <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400 shrink-0" />
            <span className="hidden xs:inline sm:inline">
              {isRu ? 'VPN подключен' : 'VPN Active'}
            </span>
          </button>

          <button
            id="btn-vpn-banner-dismiss"
            onClick={handleDismiss}
            className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg sm:rounded-xl border border-amber-500/40 bg-zinc-900/80 text-amber-300 transition hover:border-amber-400 hover:bg-zinc-800 hover:text-white active:scale-95"
            aria-label="Закрыть плашку"
            title={t.vpnBannerDismiss}
          >
            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
