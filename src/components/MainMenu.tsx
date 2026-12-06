import React, { useState } from 'react';
import {
  Users,
  Film,
  ArrowRight,
  Settings,
  Radio,
  ShieldAlert,
  Globe,
  Sparkles,
  Gift,
  Star,
  Flame,
  MessageSquare,
  User,
  Trophy,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useDailyRewards } from '../hooks/useDailyRewards';
import { useFavorites } from '../hooks/useFavorites';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo } from '../types';
import { getLocalizedCharacterName } from '../i18n/characterLocalization';
import { DailyRewards } from './DailyRewards';

interface MainMenuProps {
  onOpenCharacters: () => void;
  onOpenEpisodes: () => void;
  onOpenSquadChat: () => void;
  onOpenInterrogation: () => void;
  onOpenQuiz: () => void;
  onOpenWhatsNew: () => void;
  onSelectCharacter?: (character: CharacterInfo) => void;
  onOpenFavorites?: () => void;
  onOpenDailyRewards?: () => void;
  onOpenVoiceComms?: () => void;
  onOpenProfile?: () => void;
  onOpenAchievements?: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onOpenCharacters,
  onOpenEpisodes,
  onOpenSquadChat,
  onOpenInterrogation,
  onOpenQuiz,
  onOpenWhatsNew,
  onSelectCharacter,
  onOpenFavorites,
  onOpenDailyRewards,
  onOpenVoiceComms,
  onOpenProfile,
  onOpenAchievements,
}) => {
  const { t, language } = useLanguage();
  const { openSettings } = useSettings();
  const { user } = useAuth();
  const { state, canClaimToday, getEquippedSkinForCharacter } = useDailyRewards();
  const { favoriteCharacters, favoritesCount } = useFavorites();
  const [isDailyRewardsOpen, setIsDailyRewardsOpen] = useState(false);

  const handleOpenRewards = () => {
    if (onOpenDailyRewards) {
      onOpenDailyRewards();
    } else {
      setIsDailyRewardsOpen(true);
    }
  };

  return (
    <div
      id="main-menu-container"
      className="flex flex-1 flex-col items-center justify-center px-3.5 sm:px-4 py-6 sm:py-10 pb-24 sm:pb-12 text-center max-w-lg mx-auto w-full"
    >
      {/* Top Action Buttons: Profile, Achievements, Settings, Daily Rewards & What's New Pill */}
      <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-center gap-2">
        {/* Agent Profile Pill */}
        {onOpenProfile && (
          <button
            id="btn-main-menu-profile"
            onClick={onOpenProfile}
            className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-cyan-500/60 bg-cyan-950/70 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-cyan-200 backdrop-blur-md transition hover:border-cyan-400 hover:bg-cyan-900/80 hover:shadow-[0_0_20px_rgba(6,182,212,0.35)] active:scale-95 shadow-md cursor-pointer"
            title={language === 'ru' ? 'Личное дело агента и статистика' : 'Agent Dossier & Stats'}
          >
            <span className="text-sm">{user.avatarIcon || '📷'}</span>
            <span className="tracking-wide text-[11px] sm:text-xs truncate max-w-[120px]">
              {user.callsign || (language === 'ru' ? 'ПРОФИЛЬ' : 'PROFILE')}
            </span>
          </button>
        )}

        {/* Hall of Fame / Achievements Pill */}
        {onOpenAchievements && (
          <button
            id="btn-main-menu-achievements"
            onClick={onOpenAchievements}
            className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-purple-500/60 bg-purple-950/70 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-purple-200 backdrop-blur-md transition hover:border-purple-400 hover:bg-purple-900/80 hover:shadow-[0_0_20px_rgba(168,85,247,0.35)] active:scale-95 shadow-md cursor-pointer"
            title={language === 'ru' ? 'Зал наград и медалей' : 'Hall of Fame & Medals'}
          >
            <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-400" />
            <span className="tracking-wide text-[11px] sm:text-xs">
              {language === 'ru' ? 'МЕДАЛИ' : 'MEDALS'}
            </span>
          </button>
        )}

        <button
          id="btn-main-menu-settings"
          onClick={openSettings}
          className="group flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/90 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-zinc-100 backdrop-blur-md transition hover:border-red-500 hover:bg-zinc-800 hover:shadow-[0_0_20px_rgba(239,68,68,0.35)] active:scale-95 shadow-md cursor-pointer"
          title="Настройки приложения и ИИ / App & AI Settings"
        >
          <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-400 transition-transform duration-500 group-hover:rotate-90" />
          <span className="tracking-wide text-[11px] sm:text-xs">НАСТРОЙКИ</span>
          <span className="text-[9px] sm:text-[10px] text-zinc-400 font-mono ml-1 px-1.5 py-0.2 rounded bg-zinc-800 border border-zinc-700/50">
            ⚙️
          </span>
        </button>

        {/* Daily Rewards Quick Trigger Button */}
        <button
          id="btn-main-menu-rewards-pill"
          onClick={handleOpenRewards}
          className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-amber-500/60 bg-amber-950/70 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-amber-200 backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-900/80 hover:shadow-[0_0_20px_rgba(245,158,11,0.35)] active:scale-95 shadow-md cursor-pointer"
          title={language === 'ru' ? 'Ежедневные награды и эксклюзивные скины' : 'Daily Rewards & Exclusive Skins'}
        >
          <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 animate-bounce" />
          <span className="tracking-wide text-[11px] sm:text-xs">
            {language === 'ru' ? 'НАГРАДЫ' : 'REWARDS'}
          </span>
          {canClaimToday ? (
            <span className="text-[9px] sm:text-[10px] text-black bg-amber-400 font-black font-mono px-1.5 py-0.2 rounded-full shadow">
              !
            </span>
          ) : (
            <span className="text-[9px] sm:text-[10px] text-amber-300 font-mono">
              🔥 {state.currentStreak}
            </span>
          )}
        </button>

        <button
          id="btn-main-menu-whats-new-pill"
          onClick={onOpenWhatsNew}
          className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-emerald-500/60 bg-emerald-950/70 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-emerald-200 backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-900/80 hover:shadow-[0_0_20px_rgba(16,185,129,0.35)] active:scale-95 shadow-md cursor-pointer"
          title={language === 'ru' ? 'Что нового и добавленные герои' : "What's New & Added"}
        >
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 animate-pulse" />
          <span className="tracking-wide text-[11px] sm:text-xs">
            {language === 'ru' ? 'ЧТО НОВОГО' : "WHAT'S NEW"}
          </span>
        </button>
      </div>

      {/* Title */}
      <div className="mb-6 sm:mb-8 max-w-xl">
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-widest text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          SKIBIDI <span className="text-red-500">TOILET</span>
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-2">
          <div className="h-0.5 w-6 sm:w-8 bg-red-500/60" />
          <span className="text-[10px] sm:text-xs uppercase font-mono tracking-widest text-zinc-400">
            {t.appSubtitle}
          </span>
          <div className="h-0.5 w-6 sm:w-8 bg-red-500/60" />
        </div>
      </div>

      {/* VPN NOTICE BANNER / ПРЕДУПРЕЖДЕНИЕ VPN */}
      <div
        id="vpn-notice-banner"
        className="mb-4 sm:mb-5 flex w-full items-center justify-between gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-950/30 p-2.5 sm:p-3.5 text-left backdrop-blur-md shadow-[0_0_20px_rgba(245,158,11,0.15)] transition hover:border-amber-400"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/40">
            <Globe className="h-4 w-4 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-amber-300">
                {t.vpnNoticeTitle}
              </span>
              <span className="rounded bg-amber-500/30 border border-amber-400/60 px-1 py-0.2 text-[8px] sm:text-[9px] font-mono font-black text-amber-200">
                {t.vpnBadge}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-amber-200/80 leading-tight mt-0.5">
              {t.vpnNoticeDesc}
            </p>
          </div>
        </div>
      </div>

      {/* FAVORITES MODE SECTION / ИЗБРАННЫЕ ГЕРОИ */}
      <div
        id="favorites-mode-section"
        className="mb-3.5 sm:mb-4 w-full rounded-2xl border border-amber-500/40 bg-zinc-950/85 p-3 sm:p-4 text-left backdrop-blur-md shadow-[0_0_20px_rgba(245,158,11,0.12)] transition"
      >
        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-inner">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <span>{language === 'ru' ? 'РЕЖИМ ИЗБРАННОГО' : 'FAVORITES MODE'}</span>
                <span className="rounded-full bg-amber-500/20 px-1.5 py-0.2 text-[9px] font-mono font-bold text-amber-300 border border-amber-500/40">
                  {favoritesCount}
                </span>
              </h3>
              <p className="text-[10px] text-zinc-400">
                {language === 'ru'
                  ? 'Мгновенный чат в 1 клик с вашими любимыми героями'
                  : 'Instant 1-click chat with your favorite heroes'}
              </p>
            </div>
          </div>
          {favoritesCount > 0 && onOpenFavorites && (
            <button
              id="btn-all-favorites-catalog"
              onClick={onOpenFavorites}
              className="text-[11px] font-mono text-amber-400 hover:text-amber-300 underline font-bold transition cursor-pointer"
            >
              {language === 'ru' ? 'Все' : 'All'} ({favoritesCount}) →
            </button>
          )}
        </div>

        {favoriteCharacters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {favoriteCharacters.slice(0, 4).map((char) => {
              const equippedSkin = getEquippedSkinForCharacter(char.id);
              return (
                <div
                  key={char.id}
                  id={`btn-fav-card-${char.id}`}
                  onClick={() => {
                    if (onSelectCharacter) {
                      onSelectCharacter(char);
                    } else {
                      onOpenCharacters();
                    }
                  }}
                  className="group/fav flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/90 p-2 hover:border-amber-500/60 hover:bg-zinc-855 transition cursor-pointer active:scale-95 shadow"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 border border-zinc-700 text-lg group-hover/fav:scale-105 transition">
                      {equippedSkin ? equippedSkin.avatarIcon : char.avatarIcon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white truncate group-hover/fav:text-amber-300 transition">
                          {equippedSkin
                            ? language === 'en'
                              ? equippedSkin.nameEn
                              : equippedSkin.name
                            : getLocalizedCharacterName(char, language)}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 block truncate">
                        [{char.indexNumber}] {char.factionName}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-1.5">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 px-2 py-1 text-[10px] font-bold uppercase transition">
                      <MessageSquare className="h-3 w-3" />
                      <span>{language === 'ru' ? 'Чат' : 'Chat'}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-dashed border-zinc-700/80 bg-zinc-900/40 p-2.5 sm:p-3 text-left">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">⭐</span>
              <p className="text-[11px] text-zinc-400 leading-tight">
                {language === 'ru'
                  ? 'В избранном пока пусто. Нажмите звездочку на любой карточке героя!'
                  : 'No favorite characters yet. Click the star on any hero card!'}
              </p>
            </div>
            <button
              onClick={onOpenCharacters}
              className="rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 px-2.5 py-1 text-[10px] font-bold text-amber-300 whitespace-nowrap ml-2 transition cursor-pointer"
            >
              {language === 'ru' ? 'Выбрать' : 'Select'}
            </button>
          </div>
        )}
      </div>

      {/* NAVIGATION BUTTONS: ОСНОВНЫЕ РАЗДЕЛЫ */}
      <div className="w-full space-y-2.5 sm:space-y-3.5">
        {/* BUTTON: ЕЖЕДНЕВНЫЕ НАГРАДЫ / DAILY REWARDS */}
        <button
          id="btn-daily-rewards-main"
          onClick={handleOpenRewards}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-amber-500/50 bg-gradient-to-r from-amber-950/40 via-zinc-950/80 to-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-amber-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(245,158,11,0.3)] active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/40 shadow-inner group-hover:scale-105 transition">
              <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-amber-400 animate-bounce" />
              {canClaimToday && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
                </span>
              )}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-amber-300 transition">
                  {language === 'ru' ? 'ЕЖЕДНЕВНЫЕ НАГРАДЫ' : 'DAILY REWARDS'}
                </h2>
                {canClaimToday ? (
                  <span className="rounded bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black uppercase tracking-wider px-1.5 py-0.2 text-[8px] sm:text-[9px] shadow animate-pulse">
                    {language === 'ru' ? 'ЗАБРАТЬ!' : 'CLAIM!'}
                  </span>
                ) : (
                  <span className="rounded bg-zinc-800 border border-zinc-700 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono text-zinc-400">
                    {language === 'ru' ? 'День ' + state.currentStreak : 'Day ' + state.currentStreak}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] sm:text-xs text-zinc-400 font-mono">
                <span className="flex items-center gap-1 text-amber-300 font-bold">
                  <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-orange-400 fill-orange-400" />
                  {state.currentStreak} {language === 'ru' ? 'дней стрика' : 'days streak'}
                </span>
                <span>•</span>
                <span className="text-amber-200">🪙 {state.credits}</span>
                <span className="text-cyan-300">⚡ {state.shards}</span>
              </div>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-amber-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON 1: ГЕРОИ ВСЕЛЕННОЙ / CHARACTERS */}
        <button
          id="btn-characters"
          onClick={onOpenCharacters}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-red-500/40 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-red-500 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(239,68,68,0.3)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 shadow-inner group-hover:scale-105 transition">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-red-400" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-red-300 transition">
                  {t.characters}
                </h2>
                <span className="rounded bg-red-500/20 border border-red-500/50 px-1.5 py-0.2 text-[9px] sm:text-[10px] font-mono font-bold text-red-300">
                  217+
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.charactersDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-red-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON: ЧТО НОВОГО / WHAT'S NEW & ADDED */}
        <button
          id="btn-whats-new-main"
          onClick={onOpenWhatsNew}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-emerald-500/50 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-emerald-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 shadow-inner group-hover:scale-105 transition">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-400 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-emerald-300 transition">
                  {t.whatsNew.menuButton}
                </h2>
                <span className="rounded bg-gradient-to-r from-emerald-600 to-teal-500 border border-emerald-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-white shadow-sm">
                  {t.whatsNew.badge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.whatsNew.menuDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON 2: ВСЕ СЕРИИ / EPISODES */}
        <button
          id="btn-episodes"
          onClick={onOpenEpisodes}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-cyan-500/40 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-cyan-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(6,182,212,0.3)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-600/20 text-cyan-400 border border-cyan-500/40 shadow-inner group-hover:scale-105 transition">
              <Film className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-cyan-300 transition">
                  {t.episodes}
                </h2>
                <span className="rounded bg-amber-500/20 border border-amber-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-amber-300">
                  {t.vpnBadge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.episodesDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON: ГОЛОСОВАЯ СВЯЗЬ GEMINI 3.8 LIVE & 3.5 TRANSCRIBE */}
        {onOpenVoiceComms && (
          <button
            id="btn-voice-comms-menu"
            onClick={onOpenVoiceComms}
            className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-cyan-500/50 bg-gradient-to-r from-zinc-950 via-cyan-950/20 to-zinc-950 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-cyan-400 hover:shadow-[0_0_30px_rgba(6,182,212,0.35)] active:scale-[0.98] cursor-pointer"
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-600/20 text-cyan-400 border border-cyan-500/40 shadow-inner group-hover:scale-105 transition">
                <Radio className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
                </span>
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-cyan-300 transition">
                    {t.voiceComms.menuButton}
                  </h2>
                  <span className="rounded bg-gradient-to-r from-cyan-600 to-blue-600 border border-cyan-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-white shadow-sm">
                    {t.voiceComms.menuBadge}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                  {t.voiceComms.menuDesc}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
          </button>
        )}

        {/* BUTTON 3: ОБЩИЙ ЧАТ / SQUAD CHAT */}
        <button
          id="btn-squad-chat"
          onClick={onOpenSquadChat}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-amber-500/40 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-amber-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(245,158,11,0.3)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/40 shadow-inner group-hover:scale-105 transition">
              <Radio className="h-5 w-5 sm:h-6 sm:w-6 text-amber-400" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-amber-300 transition">
                  {t.squadChat.title}
                </h2>
                <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-amber-300">
                  NEW
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.squadChat.subtitle}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-amber-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON 4: ДОПРОС: НАЙДИ ПАРАЗИТА / PARASITE INTERROGATION */}
        <button
          id="btn-interrogation"
          onClick={onOpenInterrogation}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-purple-500/50 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-purple-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(168,85,247,0.35)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/40 shadow-inner group-hover:scale-105 transition">
              <ShieldAlert className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-purple-300 transition">
                  {t.interrogation.title}
                </h2>
                <span className="rounded bg-gradient-to-r from-red-600 to-purple-600 border border-purple-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-white shadow-sm">
                  {t.interrogation.badge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.interrogation.subtitle}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>

        {/* BUTTON 5: ТЕСТ: КТО ТЫ ИЗ SKIBIDI TOILET? / CHARACTER QUIZ */}
        <button
          id="btn-quiz"
          onClick={onOpenQuiz}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border-2 border-emerald-500/50 bg-zinc-950/80 p-3.5 sm:p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-emerald-400 hover:bg-zinc-900/90 hover:shadow-[0_0_25px_rgba(16,185,129,0.35)] active:scale-[0.98]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 shadow-inner group-hover:scale-105 transition">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-400 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white group-hover:text-emerald-300 transition">
                  {t.quizTitle}
                </h2>
                <span className="rounded bg-gradient-to-r from-emerald-600 to-teal-500 border border-emerald-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-white shadow-sm">
                  {t.quizBadge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 line-clamp-1 sm:line-clamp-none">
                {t.quizSubtitle}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-400 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-2" />
        </button>
      </div>

      {/* Daily Rewards Modal */}
      <DailyRewards isOpen={isDailyRewardsOpen} onClose={() => setIsDailyRewardsOpen(false)} />
    </div>
  );
};
