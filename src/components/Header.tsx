import React from 'react';
import { Shield, Sparkles, Flame, Trophy, Languages } from 'lucide-react';
import { DailyPointsState, AllianceRank } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  pointsState: DailyPointsState;
  currentRank: AllianceRank;
  onOpenPointsModal: () => void;
  onGoHome: () => void;
  activeSection: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  pointsState,
  currentRank,
  onOpenPointsModal,
  onGoHome,
  activeSection,
}) => {
  const { language, toggleLanguage } = useLanguage();
  const isEn = language === 'en';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand / Logo */}
        <button
          id="btn-brand-home"
          onClick={onGoHome}
          className="group flex items-center gap-3 text-left transition-transform active:scale-95"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40 transition group-hover:scale-105">
            <span className="text-xl">🚽</span>
            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900 ring-1 ring-zinc-700">
              <Shield className="h-2.5 w-2.5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-wider text-white text-base sm:text-lg">
                SKIBIDI <span className="text-cyan-400">TOILET</span>
              </span>
              <span className="hidden rounded bg-cyan-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-400 ring-1 ring-cyan-800/60 sm:inline-block">
                HUB
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">
              {isEn ? 'Universe Fanbase Hub' : 'База фанатов Вселенной'}
            </p>
          </div>
        </button>

        {/* Right side: Language toggle, daily points counter & rank button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Header Language Switcher */}
          <button
            id="btn-header-lang-toggle"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/80 px-2.5 py-1.5 text-xs font-bold text-zinc-300 hover:text-white hover:border-red-500/60 transition active:scale-95 shadow-sm"
            title={isEn ? 'Switch to Russian' : 'Переключить на English'}
          >
            <Languages className="h-3.5 w-3.5 text-red-400" />
            <span className="font-mono text-[11px] uppercase">{language === 'ru' ? 'EN' : 'RU'}</span>
          </button>

          {/* Daily streak indicator */}
          <div
            id="streak-indicator"
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-orange-500/30 bg-orange-950/20 px-2.5 py-1.5 text-xs font-semibold text-orange-400"
            title={isEn ? `Streak: ${pointsState.currentStreak} days` : `Серия входов: ${pointsState.currentStreak} дн.`}
          >
            <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-500 animate-pulse" />
            <span>
              {pointsState.currentStreak}{' '}
              {isEn
                ? pointsState.currentStreak === 1
                  ? 'day'
                  : 'days'
                : pointsState.currentStreak === 1
                ? 'день'
                : pointsState.currentStreak < 5
                ? 'дня'
                : 'дней'}
            </span>
          </div>

          {/* Points button with shiny highlight */}
          <button
            id="btn-open-points-modal"
            onClick={onOpenPointsModal}
            className="group relative flex items-center gap-2 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-zinc-900 to-zinc-900 px-3 py-1.5 text-left transition hover:border-amber-400/80 hover:shadow-[0_0_18px_rgba(245,158,11,0.25)] active:scale-95"
          >
            {/* Pulsing indicator if daily bonus is ready to claim */}
            {!pointsState.claimedToday && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-500"></span>
              </span>
            )}

            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30 group-hover:scale-105 transition">
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-amber-300 sm:text-sm">
                  {pointsState.totalPoints.toLocaleString()}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-amber-400/80 font-medium">
                  {isEn ? 'PTS' : 'ОЧКОВ'}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-[10px] text-zinc-400">
                <span>{currentRank.icon}</span>
                <span className="truncate max-w-[110px]">
                  {isEn ? currentRank.titleEn || currentRank.title : currentRank.title}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
