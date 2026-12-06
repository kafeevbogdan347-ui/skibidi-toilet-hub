import React, { useState } from 'react';
import {
  X,
  Flame,
  Sparkles,
  Calendar,
  CheckCircle2,
  FastForward,
  History,
  Shield,
  Coins,
  Zap,
  Gift,
  Lock,
  ChevronRight,
  Sparkle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useDailyRewards, DAILY_7_DAY_PLAN } from '../hooks/useDailyRewards';
import { EXCLUSIVE_SKINS, ExclusiveSkin, getSkinById } from '../data/exclusiveSkins';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo } from '../types';

interface DailyRewardsProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCharacter?: (character: CharacterInfo) => void;
}

export const DailyRewards: React.FC<DailyRewardsProps> = ({
  isOpen,
  onClose,
  onSelectCharacter,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const {
    state,
    currentStreakDay,
    todayRewardPlan,
    claimTodayReward,
    simulateNextDay,
    unlockSkinWithCurrency,
    equipSkin,
    unequipSkin,
    getEquippedSkinForCharacter,
    isCelebrationOpen,
    closeCelebration,
    lastClaimedReward,
  } = useDailyRewards();

  const [activeTab, setActiveTab] = useState<'calendar' | 'skins' | 'history'>('calendar');
  const [selectedSkinDetail, setSelectedSkinDetail] = useState<ExclusiveSkin | null>(null);

  if (!isOpen) return null;

  return (
    <div
      id="daily-rewards-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        id="daily-rewards-container"
        className="relative w-full max-w-2xl rounded-3xl border border-zinc-700/80 bg-zinc-950 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Top Header with Glowing Ambient Badge */}
        <div className="relative bg-gradient-to-r from-amber-600/25 via-red-600/20 to-purple-600/25 p-4 sm:p-6 pb-4 border-b border-zinc-800">
          <button
            id="btn-close-daily-rewards"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-xl p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition cursor-pointer"
            title={isEn ? 'Close' : 'Закрыть'}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 text-zinc-950 shadow-lg shadow-amber-500/30">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-white tracking-wide">
                  {isEn ? 'DAILY LOGIN REWARDS' : 'ЕЖЕДНЕВНЫЕ НАГРАДЫ'}
                </h2>
                <span className="rounded-full bg-amber-500/25 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 ring-1 ring-amber-500/40 font-mono">
                  {isEn ? 'LOGIN STREAK' : 'СЕРИЯ ВХОДОВ'}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                {isEn
                  ? 'Login every day to earn virtual currency and unlock exclusive character skins!'
                  : 'Заходите каждый день, получайте игровую валюту и открывайте эксклюзивные скины бойцов!'}
              </p>
            </div>
          </div>

          {/* Currency Balances & Streak Banner */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {/* Skibidi Credits */}
            <div className="flex items-center gap-2 rounded-xl bg-zinc-900/90 border border-amber-500/30 p-2.5 shadow-sm">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Coins className="h-4 w-4" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block truncate">
                  {isEn ? 'Credits' : 'Кредиты'}
                </span>
                <span className="text-sm sm:text-base font-black text-amber-400 font-mono">
                  🪙 {state.credits.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Astro Energy Shards */}
            <div className="flex items-center gap-2 rounded-xl bg-zinc-900/90 border border-cyan-500/30 p-2.5 shadow-sm">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                <Zap className="h-4 w-4" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block truncate">
                  {isEn ? 'Astro Shards' : 'Осколки'}
                </span>
                <span className="text-sm sm:text-base font-black text-cyan-300 font-mono">
                  ⚡ {state.shards.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Streak Counter */}
            <div className="flex items-center gap-2 rounded-xl bg-zinc-900/90 border border-orange-500/30 p-2.5 shadow-sm">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/20 text-orange-400">
                <Flame className="h-4 w-4 fill-orange-400" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block truncate">
                  {isEn ? 'Streak' : 'Серия'}
                </span>
                <span className="text-sm sm:text-base font-black text-orange-400 font-mono">
                  🔥 {state.currentStreak} {isEn ? 'd.' : 'дн.'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="mt-4 flex items-center gap-2 border-b border-zinc-800/80 -mb-4 pt-1">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                activeTab === 'calendar'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>{isEn ? '7-Day Calendar' : 'Календарь (7 дней)'}</span>
            </button>
            <button
              onClick={() => setActiveTab('skins')}
              className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                activeTab === 'skins'
                  ? 'border-purple-400 text-purple-300'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>{isEn ? 'Exclusive Skins' : 'Эксклюзивные скины'}</span>
              <span className="rounded-full bg-purple-500/30 px-1.5 py-0.2 text-[9px] text-purple-200 font-mono">
                {state.unlockedSkinIds.length}/{EXCLUSIVE_SKINS.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                activeTab === 'history'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>{isEn ? 'Reward Log' : 'История'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: 7-DAY CALENDAR */}
          {activeTab === 'calendar' && (
            <div className="space-y-5">
              {/* Daily Login Cards Grid */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">
                      {isEn ? '7-Day Login Milestone Track' : 'Линейка наград за 7 дней серии'}
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {isEn ? `Current: Day ${currentStreakDay}` : `Текущий шаг: День ${currentStreakDay}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {DAILY_7_DAY_PLAN.map((item) => {
                    const isPassed = item.day < currentStreakDay || (item.day === currentStreakDay && state.claimedToday);
                    const isToday = item.day === currentStreakDay && !state.claimedToday;
                    const isCurrentDay = item.day === currentStreakDay;
                    const skinObj = item.skinRewardId ? getSkinById(item.skinRewardId) : undefined;

                    return (
                      <div
                        key={item.day}
                        className={`relative flex flex-col items-center justify-between rounded-2xl p-3 text-center transition border-2 ${
                          isToday
                            ? 'border-amber-400 bg-amber-950/40 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/50 scale-[1.02]'
                            : isPassed
                            ? 'border-emerald-700/60 bg-emerald-950/20 opacity-85'
                            : 'border-zinc-800 bg-zinc-900/60 text-zinc-400'
                        }`}
                      >
                        {/* Day Tag */}
                        <div className="flex items-center justify-between w-full mb-1">
                          <span
                            className={`text-[11px] font-black font-mono ${
                              isCurrentDay ? 'text-amber-300' : 'text-zinc-400'
                            }`}
                          >
                            {isEn ? `DAY ${item.day}` : `ДЕНЬ ${item.day}`}
                          </span>
                          {isPassed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : item.isMilestone ? (
                            <span className="text-xs">🎁</span>
                          ) : null}
                        </div>

                        {/* Visual Icon / Skin Preview */}
                        <div className="my-2 flex flex-col items-center justify-center min-h-[48px]">
                          {skinObj ? (
                            <div className="relative flex flex-col items-center">
                              <span className="text-2xl drop-shadow-md">{skinObj.avatarIcon}</span>
                              <span className="text-[9px] font-bold text-amber-300 mt-1 uppercase tracking-tight line-clamp-1 max-w-[80px]">
                                {isEn ? skinObj.nameEn : skinObj.name}
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-sm font-black text-amber-400 font-mono">
                                +{item.credits} 🪙
                              </span>
                              <span className="text-[11px] font-bold text-cyan-300 font-mono">
                                +{item.shards} ⚡
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Badge / Status */}
                        <div className="w-full pt-1 border-t border-zinc-800/80 mt-1">
                          {isPassed ? (
                            <span className="text-[10px] font-bold text-emerald-400">
                              {isEn ? 'Claimed' : 'Получено'}
                            </span>
                          ) : isToday ? (
                            <span className="text-[10px] font-black text-amber-400 animate-pulse">
                              {isEn ? 'READY!' : 'ДОСТУПНО!'}
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {isEn ? `Day ${item.day}` : `День ${item.day}`}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Main Claim Button or Claimed Status */}
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <Gift className="h-5 w-5 text-amber-400" />
                    <h4 className="text-base font-bold text-white">
                      {isEn ? `Day ${currentStreakDay} Daily Bonus` : `Награда за ${currentStreakDay}-й день`}
                    </h4>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {todayRewardPlan.skinRewardId ? (
                      <span className="text-amber-300 font-semibold">
                        🎁 {isEn ? 'EXCLUSIVE CHARACTER SKIN UNLOCK!' : 'ЭКСКЛЮЗИВНЫЙ СКИН ПЕРСОНАЖА!'}
                      </span>
                    ) : (
                      <span>
                        +{todayRewardPlan.credits} {isEn ? 'Credits' : 'кредитов'} & +
                        {todayRewardPlan.shards} {isEn ? 'Astro Shards' : 'осколков'}
                      </span>
                    )}
                  </p>
                </div>

                {!state.claimedToday ? (
                  <button
                    id="btn-claim-daily-reward-action"
                    onClick={claimTodayReward}
                    className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 px-6 py-3 text-sm font-black text-zinc-950 shadow-lg shadow-amber-500/30 transition hover:brightness-110 active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{isEn ? 'CLAIM DAILY REWARD' : 'ЗАБРАТЬ НАГРАДУ'}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-5 py-2.5 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {isEn
                        ? "Today's reward already claimed! Come back tomorrow."
                        : 'Награда за сегодня получена! Возвращайтесь завтра.'}
                    </span>
                  </div>
                )}
              </div>

              {/* Simulation Testing Tool (Reviewer / Fast Forward) */}
              <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/60 p-3.5 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
                    <FastForward className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{isEn ? 'Tester: Fast-Forward Calendar (+1 Day)' : 'Тестирование: Перемотка календаря (+1 День)'}</span>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    {isEn
                      ? 'Simulates next calendar day to easily test Day 2, Day 3 (Skin), Day 5 (Skin), and Day 7 rewards!'
                      : 'Симулирует вход на следующий день для мгновенной проверки скинов на 3, 5 и 7 день!'}
                  </p>
                </div>
                <button
                  id="btn-simulate-next-day-rewards"
                  onClick={simulateNextDay}
                  className="rounded-xl border border-cyan-500/40 bg-cyan-950/50 px-3.5 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-900/60 hover:text-white active:scale-95 cursor-pointer"
                >
                  {isEn ? '+1 Day (Simulate)' : '+1 День (Тест)'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: EXCLUSIVE SKINS ARMORY */}
          {activeTab === 'skins' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isEn ? 'Exclusive Character Skins Armory' : 'Оружейная эксклюзивных скинов'}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {isEn
                      ? 'Equip unlocked skins to customize heroes in chat and voice calls!'
                      : 'Экипируйте открытые скины для изменения внешнего вида героев в чатах и звонках!'}
                  </p>
                </div>
                <span className="text-xs font-mono text-purple-300 bg-purple-950/60 border border-purple-800 px-2 py-1 rounded-lg">
                  {state.unlockedSkinIds.length} / {EXCLUSIVE_SKINS.length} {isEn ? 'Unlocked' : 'Открыто'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXCLUSIVE_SKINS.map((skin) => {
                  const isUnlocked = state.unlockedSkinIds.includes(skin.id);
                  const isEquipped = state.equippedSkins[skin.characterId] === skin.id;
                  const targetChar = CHARACTERS.find((c) => c.id === skin.characterId);
                  const canBuy =
                    !isUnlocked &&
                    skin.costCredits !== undefined &&
                    state.credits >= skin.costCredits &&
                    state.shards >= (skin.costShards || 0);

                  return (
                    <div
                      key={skin.id}
                      className={`relative rounded-2xl border-2 p-3.5 transition flex flex-col justify-between ${
                        isEquipped
                          ? `${skin.borderAccent} bg-zinc-900/90 shadow-xl shadow-purple-500/15 ring-1 ring-purple-400/40`
                          : isUnlocked
                          ? 'border-zinc-700 bg-zinc-900/60'
                          : 'border-zinc-800/80 bg-zinc-950/40 opacity-85'
                      }`}
                    >
                      <div>
                        {/* Header with Avatar & Badge */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-950 border border-zinc-700 text-2xl shadow-inner">
                              {skin.avatarIcon}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white leading-tight">
                                {isEn ? skin.nameEn : skin.name}
                              </h4>
                              <p className="text-[11px] text-zinc-400">
                                {targetChar ? (isEn ? targetChar.nameEn || targetChar.name : targetChar.name) : skin.characterId}
                              </p>
                            </div>
                          </div>

                          <span className="rounded px-2 py-0.5 text-[9px] font-mono font-bold bg-zinc-800 text-amber-300 border border-amber-500/30">
                            {isEn ? skin.badgeEn : skin.badge}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-zinc-300/90 mb-3 line-clamp-2">
                          {isEn ? skin.descEn : skin.desc}
                        </p>
                      </div>

                      {/* Action Bar */}
                      <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-2">
                        {isUnlocked ? (
                          <>
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {isEn ? 'Unlocked' : 'Разблокировано'}
                            </span>
                            <div className="flex items-center gap-2">
                              {targetChar && onSelectCharacter && (
                                <button
                                  onClick={() => {
                                    onSelectCharacter(targetChar);
                                    onClose();
                                  }}
                                  className="text-[11px] font-bold text-zinc-400 hover:text-white px-2 py-1 rounded bg-zinc-800/60 transition cursor-pointer"
                                >
                                  {isEn ? 'Chat' : 'В чат'}
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  if (isEquipped) {
                                    unequipSkin(skin.characterId);
                                  } else {
                                    equipSkin(skin.characterId, skin.id);
                                  }
                                }}
                                className={`rounded-xl px-3 py-1.5 text-xs font-black transition active:scale-95 cursor-pointer ${
                                  isEquipped
                                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/30'
                                    : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                                }`}
                              >
                                {isEquipped
                                  ? isEn
                                    ? '✓ EQUIPPED'
                                    : '✓ НАДЕТО'
                                  : isEn
                                  ? 'EQUIP'
                                  : 'НАДЕТЬ'}
                              </button>
                            </div>
                          </>
                        ) : skin.unlockDay ? (
                          <div className="w-full flex items-center justify-between text-xs text-amber-400">
                            <span className="flex items-center gap-1">
                              <Lock className="h-3.5 w-3.5" />
                              {isEn ? `Unlock on Day ${skin.unlockDay} Login` : `Награда за День ${skin.unlockDay} входа`}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-500">
                              {currentStreakDay >= skin.unlockDay ? 'Готово к получению' : `Осталось: ${skin.unlockDay - currentStreakDay} дн.`}
                            </span>
                          </div>
                        ) : (
                          <div className="w-full flex items-center justify-between gap-2">
                            <div className="text-[11px] font-mono text-zinc-400">
                              🪙 {skin.costCredits} | ⚡ {skin.costShards}
                            </div>
                            <button
                              disabled={!canBuy}
                              onClick={() => unlockSkinWithCurrency(skin.id)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-black transition active:scale-95 cursor-pointer ${
                                canBuy
                                  ? 'bg-amber-500 text-black hover:bg-amber-400 shadow-md shadow-amber-500/20'
                                  : 'bg-zinc-800/60 text-zinc-500 cursor-not-allowed'
                              }`}
                            >
                              {isEn ? 'UNLOCK' : 'ОТКРЫТЬ'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: REWARD HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-white">
                  {isEn ? 'Login & Rewards Log' : 'История получения наград'}
                </h3>
                <span className="text-xs text-zinc-400">
                  {state.history.length} {isEn ? 'entries' : 'записей'}
                </span>
              </div>

              {state.history.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-xs">
                  {isEn ? 'No reward history recorded yet.' : 'История пока пуста. Забирайте награды каждый день!'}
                </div>
              ) : (
                <div className="space-y-2">
                  {state.history.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-xl bg-zinc-900/70 border border-zinc-800 p-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-zinc-200">
                          {isEn ? log.titleEn : log.title}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                          {log.date}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 font-mono font-black shrink-0">
                        {log.credits !== 0 && (
                          <span className={log.credits > 0 ? 'text-amber-400' : 'text-zinc-500'}>
                            {log.credits > 0 ? `+${log.credits}` : log.credits} 🪙
                          </span>
                        )}
                        {log.shards !== 0 && (
                          <span className={log.shards > 0 ? 'text-cyan-300' : 'text-zinc-500'}>
                            {log.shards > 0 ? `+${log.shards}` : log.shards} ⚡
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Celebration Popup Modal when a reward is claimed */}
        {isCelebrationOpen && lastClaimedReward && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in zoom-in-95 duration-200">
            <div className="relative w-full max-w-sm rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-6 text-center shadow-2xl shadow-amber-500/30">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 shadow-xl shadow-amber-500/40 text-3xl">
                {lastClaimedReward.skin ? lastClaimedReward.skin.avatarIcon : '🎉'}
              </div>

              <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-black text-amber-300 ring-1 ring-amber-500/40 font-mono">
                {isEn ? 'REWARD CLAIMED!' : 'НАГРАДА ПОЛУЧЕНА!'}
              </span>

              <h3 className="text-xl font-black text-white mt-2">
                {lastClaimedReward.skin
                  ? isEn
                    ? `EXCLUSIVE SKIN: ${lastClaimedReward.skin.nameEn}!`
                    : `ЭКСКЛЮЗИВНЫЙ СКИН: ${lastClaimedReward.skin.name}!`
                  : isEn
                  ? `Day ${lastClaimedReward.day} Bonus Claimed!`
                  : `Бонус за День ${lastClaimedReward.day} зачислен!`}
              </h3>

              <div className="my-4 flex items-center justify-center gap-3">
                <span className="rounded-xl bg-amber-950/60 border border-amber-500/40 px-3 py-1.5 text-sm font-black text-amber-400 font-mono">
                  +{lastClaimedReward.credits} 🪙
                </span>
                <span className="rounded-xl bg-cyan-950/60 border border-cyan-500/40 px-3 py-1.5 text-sm font-black text-cyan-300 font-mono">
                  +{lastClaimedReward.shards} ⚡
                </span>
              </div>

              {lastClaimedReward.skin && (
                <p className="text-xs text-purple-300 font-semibold mb-4 bg-purple-950/40 p-2 rounded-xl border border-purple-700/40">
                  {isEn
                    ? 'The skin has been automatically unlocked and added to your Armory!'
                    : 'Скин разблокирован и добавлен в вашу оружейную!'}
                </p>
              )}

              <button
                onClick={closeCelebration}
                className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-black text-zinc-950 shadow-lg shadow-amber-500/30 transition hover:brightness-110 active:scale-95 cursor-pointer"
              >
                {isEn ? 'AWESOME!' : 'ОТЛИЧНО!'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
