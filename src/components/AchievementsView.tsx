import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Trophy,
  Award,
  Sparkles,
  Lock,
  CheckCircle2,
  Filter,
  Search,
  Zap,
  Shield,
  Radio,
  Film,
  HelpCircle,
  Flame,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAchievements, EnrichedAchievement } from '../hooks/useAchievements';
import { AchievementCategory } from '../data/achievements';

interface AchievementsViewProps {
  onBack: () => void;
  onNavigateToScreen?: (screen: string) => void;
}

type StatusFilter = 'all' | 'unlocked' | 'progress' | 'secret';

export const AchievementsView: React.FC<AchievementsViewProps> = ({ onBack, onNavigateToScreen }) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const isEn = language === 'en';

  const {
    achievements,
    unlockedCount,
    totalCount,
    overallPercent,
    totalBonusXP,
  } = useAchievements();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<AchievementCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAchievements = useMemo(() => {
    return achievements.filter((ach) => {
      // Status filter
      if (statusFilter === 'unlocked' && !ach.isUnlocked) return false;
      if (statusFilter === 'progress' && (ach.isUnlocked || ach.secret)) return false;
      if (statusFilter === 'secret' && !ach.secret) return false;

      // Category filter
      if (categoryFilter !== 'all' && ach.category !== categoryFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchRu = ach.titleRu.toLowerCase().includes(q) || ach.descRu.toLowerCase().includes(q);
        const matchEn = ach.titleEn.toLowerCase().includes(q) || ach.descEn.toLowerCase().includes(q);
        if (!matchRu && !matchEn) return false;
      }

      return true;
    });
  }, [achievements, statusFilter, categoryFilter, searchQuery]);

  const handleActionNavigation = (ach: EnrichedAchievement) => {
    if (!onNavigateToScreen) return;
    if (ach.category === 'radio') {
      if (ach.id.includes('squad')) {
        onNavigateToScreen('squad');
      } else {
        onNavigateToScreen('characters');
      }
    } else if (ach.category === 'archives') {
      onNavigateToScreen('episodes');
    } else if (ach.category === 'intel') {
      onNavigateToScreen('quiz');
    } else {
      onNavigateToScreen('characters');
    }
  };

  return (
    <div id="achievements-view-container" className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 max-w-5xl mx-auto pb-28">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Back to HQ' : 'В главное меню'}</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>+{totalBonusXP} XP</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow">
            <Award className="w-3.5 h-3.5 text-cyan-400" />
            <span>{unlockedCount} / {totalCount}</span>
          </div>
        </div>
      </div>

      {/* Hero Tactical Progress Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 via-slate-900/90 to-slate-950 p-5 sm:p-6 mb-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-3xl shadow-lg border border-amber-400/40 shrink-0">
              🎖️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
                  {isEn ? 'Alliance Hall of Medals' : 'Зал Военных Наград Альянса'}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  v3.0
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {isEn
                  ? 'Complete tactical milestones in chat, archives and quizzes to claim medals and XP rewards.'
                  : 'Выполняйте боевые задачи в радиоэфире, архивах серий и викторинах для получения медалей и XP.'}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 shrink-0">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium">{isEn ? 'Total Progress' : 'Общий Прогресс'}</span>
              <span className="font-mono font-bold text-amber-400">{overallPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 font-mono">
              <span>{unlockedCount} {isEn ? 'claimed' : 'получено'}</span>
              <span>{totalCount - unlockedCount} {isEn ? 'remaining' : 'осталось'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="space-y-3 mb-6">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === 'all'
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'All' : 'Все'} ({totalCount})
            </button>
            <button
              onClick={() => setStatusFilter('unlocked')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === 'unlocked'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Unlocked' : 'Полученные'} ({unlockedCount})
            </button>
            <button
              onClick={() => setStatusFilter('progress')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === 'progress'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'In Progress' : 'В процессе'}
            </button>
            <button
              onClick={() => setStatusFilter('secret')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === 'secret'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Secrets 🔒' : 'Секретные 🔒'}
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search achievements...' : 'Поиск достижений...'}
              className="w-full pl-9 pr-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'all', labelRu: 'Все категории', labelEn: 'All Categories', icon: '🌐' },
            { id: 'combat', labelRu: 'Боевые', labelEn: 'Combat', icon: '⚔️' },
            { id: 'radio', labelRu: 'Связь и Эфир', labelEn: 'Radio Comms', icon: '📻' },
            { id: 'archives', labelRu: 'Архивы Серий', labelEn: 'Archives', icon: '🎬' },
            { id: 'intel', labelRu: 'Разведка', labelEn: 'Intel & Quiz', icon: '🧠' },
            { id: 'secret', labelRu: 'Секреты', labelEn: 'Secrets', icon: '🔒' },
          ].map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id as AchievementCategory | 'all')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all ${
                  active
                    ? 'border-amber-500/60 bg-amber-950/70 text-amber-300 shadow'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                <span>{cat.icon}</span>
                <span className="font-semibold">{isEn ? cat.labelEn : cat.labelRu}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Achievement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredAchievements.map((ach) => {
          const isSecretLocked = ach.secret && !ach.isUnlocked;

          return (
            <div
              key={ach.id}
              className={`relative overflow-hidden rounded-2xl border p-4.5 transition-all ${
                ach.isUnlocked
                  ? 'border-amber-500/50 bg-gradient-to-br from-amber-950/30 to-slate-900/90 shadow-lg shadow-amber-950/20'
                  : isSecretLocked
                  ? 'border-purple-900/50 bg-slate-950/80 opacity-80'
                  : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Badge Icon */}
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-md border ${
                    ach.isUnlocked
                      ? 'border-amber-400 bg-gradient-to-br from-amber-500/40 to-red-600/40 ring-2 ring-amber-400/30'
                      : isSecretLocked
                      ? 'border-purple-800 bg-purple-950/40 text-purple-400'
                      : 'border-slate-800 bg-slate-950 text-slate-400'
                  }`}
                >
                  {isSecretLocked ? <Lock className="w-6 h-6" /> : ach.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white truncate">
                      {isSecretLocked
                        ? (isEn ? 'Classified Secret Mission' : 'Засекреченная Боевая Задача')
                        : (isEn ? ach.titleEn : ach.titleRu)}
                    </h3>

                    {/* Status Pill */}
                    {ach.isUnlocked ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>{isEn ? 'CLAIMED' : 'ПОЛУЧЕНО'}</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                        +{ach.xpReward} XP
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {isSecretLocked
                      ? (isEn ? 'Details hidden. Explore characters and hidden dialogs to uncover.' : 'Содержимое скрыто разведкой. Исследуйте диалоги и пасхалки.')
                      : (isEn ? ach.descEn : ach.descRu)}
                  </p>

                  {/* Progress Bar (if not unlocked and not secret) */}
                  {!ach.isUnlocked && !isSecretLocked && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                        <span>{isEn ? 'Progress' : 'Прогресс'}</span>
                        <span className="text-cyan-400 font-bold">
                          {ach.currentProgress} / {ach.maxProgress}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-300"
                          style={{ width: `${ach.percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Action prompt if in progress */}
                  {!ach.isUnlocked && onNavigateToScreen && (
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => handleActionNavigation(ach)}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Zap className="w-3 h-3" />
                        <span>{isEn ? 'Go to mission' : 'Выполнить задачу'} →</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredAchievements.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500">
            <Trophy className="w-10 h-10 mx-auto mb-2 text-slate-600" />
            <p className="text-xs">{isEn ? 'No achievements matching filter.' : 'Нет наград по выбранному фильтру.'}</p>
          </div>
        )}
      </div>
    </div>
  );
};
