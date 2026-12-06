import React from 'react';
import { X, Flame, Sparkles, Trophy, Calendar, CheckCircle2, FastForward, History } from 'lucide-react';
import { DailyPointsState, AllianceRank } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface DailyRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  pointsState: DailyPointsState;
  currentRank: AllianceRank;
  nextRank: AllianceRank | null;
  onClaim: () => void;
  onSimulateNextDay: () => void;
  todayRewardAmount: number;
}

const WEEK_REWARDS = [
  { day: 1, points: 50 },
  { day: 2, points: 65 },
  { day: 3, points: 80 },
  { day: 4, points: 95 },
  { day: 5, points: 110 },
  { day: 6, points: 125 },
  { day: 7, points: 275, isMega: true },
];

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  isOpen,
  onClose,
  pointsState,
  currentRank,
  nextRank,
  onClaim,
  onSimulateNextDay,
  todayRewardAmount,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (!isOpen) return null;

  const currentStreakDay = ((pointsState.currentStreak - 1) % 7) + 1;
  const progressToNextRank = nextRank
    ? Math.min(
        100,
        Math.max(
          0,
          ((pointsState.totalPoints - currentRank.minPoints) /
            (nextRank.minPoints - currentRank.minPoints)) *
            100
        )
      )
    : 100;

  const rankTitle = isEn ? currentRank.titleEn || currentRank.title : currentRank.title;
  const rankFraction = isEn ? currentRank.fractionEn || currentRank.fraction : currentRank.fraction;
  const nextRankTitle = nextRank ? (isEn ? nextRank.titleEn || nextRank.title : nextRank.title) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="daily-reward-modal-container"
        className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden"
      >
        {/* Glowing top ambient header */}
        <div className="relative bg-gradient-to-b from-amber-600/20 via-amber-950/10 to-transparent p-6 pb-4 border-b border-zinc-800/80">
          <button
            id="btn-close-reward-modal"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
            title={isEn ? 'Close' : 'Закрыть'}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-zinc-950 shadow-lg shadow-amber-500/30">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  {isEn ? 'Alliance Fan Points' : 'Счётчик очков фаната'}
                </h2>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-500/30">
                  Daily Login
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                {isEn ? 'Points accumulate with every daily login to the app' : 'Очки накапливаются за каждый день входа в приложение'}
              </p>
            </div>
          </div>

          {/* Large points count box */}
          <div className="mt-4 flex items-center justify-between rounded-xl bg-zinc-950/70 border border-zinc-800 p-3.5">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                {isEn ? 'Total Accumulated' : 'Всего накоплено'}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black tracking-tight text-amber-400">
                  {pointsState.totalPoints.toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-zinc-400">
                  {isEn ? 'points' : 'очков'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-orange-400 font-bold text-sm">
                <Flame className="h-4 w-4 fill-orange-400" />
                <span>
                  {pointsState.currentStreak} {isEn ? (pointsState.currentStreak === 1 ? 'day' : 'days') : (pointsState.currentStreak === 1 ? 'день' : 'дней')}
                </span>
              </div>
              <span className="text-[11px] text-zinc-500">
                {isEn ? `Record streak: ${pointsState.highestStreak} d.` : `Рекорд серии: ${pointsState.highestStreak} дн.`}
              </span>
            </div>
          </div>
        </div>

        {/* Modal body */}
        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-5">
          {/* 7-day reward streak timeline */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                <span>{isEn ? 'Daily Login Calendar (7 Days)' : 'Календарь серии входов (7 дней)'}</span>
              </div>
              <span className="text-[11px] text-zinc-400">
                {isEn ? `Current step: Day ${currentStreakDay}` : `Текущий шаг: День ${currentStreakDay}`}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {WEEK_REWARDS.map((item) => {
                const isPassed = item.day < currentStreakDay;
                const isCurrent = item.day === currentStreakDay;
                return (
                  <div
                    key={item.day}
                    className={`relative flex flex-col items-center justify-center rounded-xl p-2 text-center transition ${
                      isCurrent
                        ? 'border-2 border-amber-400 bg-amber-950/40 shadow-lg shadow-amber-500/20'
                        : isPassed
                        ? 'border border-zinc-700 bg-zinc-800/60 opacity-80'
                        : 'border border-zinc-800 bg-zinc-950/40 text-zinc-500'
                    }`}
                  >
                    <span className="text-[10px] font-semibold text-zinc-400">
                      {isEn ? `D${item.day}` : `Д${item.day}`}
                    </span>
                    <span
                      className={`text-xs font-bold my-1 ${
                        isCurrent
                          ? 'text-amber-300'
                          : isPassed
                          ? 'text-zinc-300'
                          : 'text-zinc-500'
                      }`}
                    >
                      +{item.points}
                    </span>
                    {isPassed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : item.isMega ? (
                      <span className="text-xs">🏆</span>
                    ) : (
                      <span className="text-[10px] text-zinc-500">★</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Rank & Level progression */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{currentRank.icon}</span>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-zinc-500">
                    {isEn ? 'Alliance Rank' : 'Ранг Альянса'}
                  </span>
                  <div className="text-sm font-bold text-white">
                    {rankTitle}
                  </div>
                </div>
              </div>
              <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                {rankFraction}
              </span>
            </div>

            {/* Progress bar */}
            {nextRank ? (
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>
                    {isEn ? `Next rank: "${nextRankTitle}"` : `До ранга «${nextRank.title}»`}
                  </span>
                  <span>
                    {pointsState.totalPoints} / {nextRank.minPoints} {isEn ? 'pts' : 'очков'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                    style={{ width: `${progressToNextRank}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-amber-400 font-semibold">
                {isEn ? 'Max Rank Reached! You are the Supreme Alliance Defender!' : 'Максимальный ранг достигнут! Вы высший защитник Альянса!'}
              </p>
            )}
          </div>

          {/* Action button */}
          {!pointsState.claimedToday ? (
            <button
              id="btn-claim-daily-points"
              onClick={onClaim}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {isEn
                  ? `Claim Daily Login Bonus (+${todayRewardAmount} pts)`
                  : `Забрать награду за сегодняшний вход (+${todayRewardAmount} очков)`}
              </span>
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 py-2.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isEn
                  ? "Today's reward already claimed. Check back tomorrow!"
                  : 'Награда за сегодняшний вход уже получена. Приходите завтра!'}
              </span>
            </div>
          )}

          {/* Daily accumulation simulation tester */}
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold text-zinc-300">
                  <FastForward className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{isEn ? 'Test Daily Accumulation' : 'Проверка ежедневного накопления'}</span>
                </div>
                <p className="text-[11px] text-zinc-500">
                  {isEn
                    ? 'Simulates next calendar day login to verify streak and points progression'
                    : 'Симулирует вход на следующий календарный день для демонстрации роста очков'}
                </p>
              </div>
              <button
                id="btn-simulate-next-day"
                onClick={onSimulateNextDay}
                className="shrink-0 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-900/60 active:scale-95"
              >
                {isEn ? '+1 Day (Test)' : '+1 День (Тест)'}
              </button>
            </div>
          </div>

          {/* History log */}
          {pointsState.history.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 mb-2">
                <History className="h-3.5 w-3.5" />
                <span>{isEn ? 'Reward History' : 'История начислений'}</span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {pointsState.history.map((log) => {
                  let desc = log.description;
                  if (isEn) {
                    desc = desc.replace(/Ежедневный вход/g, 'Daily login bonus');
                    desc = desc.replace(/серия/g, 'streak');
                    desc = desc.replace(/дней|дня|день/g, 'days');
                  }
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-lg bg-zinc-950/60 px-3 py-2 text-xs border border-zinc-800/60"
                    >
                      <span className="text-zinc-300 truncate max-w-[260px]">
                        {desc}
                      </span>
                      <span className="font-bold text-amber-400 shrink-0">
                        +{log.points}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
