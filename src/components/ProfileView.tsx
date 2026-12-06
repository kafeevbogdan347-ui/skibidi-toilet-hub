import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  User,
  Shield,
  MessageSquare,
  Film,
  Award,
  Flame,
  Radio,
  Trophy,
  Sparkles,
  Settings,
  LogOut,
  Edit2,
  Check,
  Zap,
  HelpCircle,
  Users,
  Bot,
  FileText,
  CheckCircle2,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useAuth, calculateRankTitle } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAchievements } from '../hooks/useAchievements';
import { FactionId } from '../types';
import { AuthModal } from './AuthModal';

interface ProfileViewProps {
  onBack: () => void;
  onOpenEpisodes?: () => void;
  onOpenSquadChat?: () => void;
  onOpenAchievements?: () => void;
}

const FACTIONS_META: Record<FactionId, { nameRu: string; nameEn: string; icon: string; color: string; border: string }> = {
  cameramen: { nameRu: 'Камерамены', nameEn: 'Cameramen', icon: '📷', color: 'from-cyan-900/40 via-zinc-900 to-zinc-950', border: 'border-cyan-500/50 text-cyan-300' },
  speakermen: { nameRu: 'Спикермены', nameEn: 'Speakermen', icon: '🔊', color: 'from-red-900/40 via-zinc-900 to-zinc-950', border: 'border-red-500/50 text-red-300' },
  tvmen: { nameRu: 'ТВ-Мены', nameEn: 'TV Men', icon: '📺', color: 'from-purple-900/40 via-zinc-900 to-zinc-950', border: 'border-purple-500/50 text-purple-300' },
  skibidi: { nameRu: 'Мутанты', nameEn: 'Mutants', icon: '🧬', color: 'from-amber-900/40 via-zinc-900 to-zinc-950', border: 'border-amber-500/50 text-amber-300' },
  astro: { nameRu: 'Астро-Империя', nameEn: 'Astro Empire', icon: '🛸', color: 'from-rose-900/40 via-zinc-900 to-zinc-950', border: 'border-rose-500/50 text-rose-300' },
  all: { nameRu: 'Альянс', nameEn: 'Alliance', icon: '🛡️', color: 'from-zinc-800 via-zinc-900 to-zinc-950', border: 'border-zinc-500/50 text-zinc-300' },
  neutral: { nameRu: 'Нейтрал', nameEn: 'Neutral', icon: '⚖️', color: 'from-zinc-800 via-zinc-900 to-zinc-950', border: 'border-zinc-500/50 text-zinc-300' },
};

const DOSSIER_TEMPLATES_RU = [
  { label: '🛡️ Штурмовик Альянса', text: 'Штурмовик передовой линии Альянса. Вооружён парными плазмометами, прикрываю союзников и веду бой на дистанции в упор.' },
  { label: '🔭 Разведчик-Связист', text: 'Разведчик скрытого наблюдения. Собираю разведданные о передвижении мутантов и передаю координаты Титанам.' },
  { label: '⚡ Инженер Титанов', text: 'Главный механик и энергетик Титанов. Специализируюсь на ремонте ядра Титана ТВ-Мена и апгрейдах Камерамена.' },
  { label: '🪠 Мастер Вантузов', text: 'Ученик легендарного Планжермена. Использую усиленные вантузы и глитч-турбины для стремительных дерзких атак.' },
  { label: '📺 Void-Телепортист', text: 'Оперативник подразделения ТВ-Менов. Перемещаюсь через квантовый дым и ослепляю врагов экранами высокой частоты.' },
  { label: '🚽 Двойной Агент', text: 'Тайный агент Альянса, внедрённый в ряды Скибиди-туалетов. Изучаю разработки Скибиди-учёного изнутри.' },
];

const DOSSIER_TEMPLATES_EN = [
  { label: '🛡️ Alliance Breacher', text: 'Frontline Alliance assault trooper. Armed with dual plasma cannons, shielding allies and clearing Skibidi hostile squads.' },
  { label: '🔭 Recon Scout', text: 'Stealth reconnaissance operative. Gathering intel on enemy movements and relaying precision targets to the Titans.' },
  { label: '⚡ Titan Engineer', text: 'Lead Titan systems mechanic. Specializing in Titan core repairs and high-energy defensive shield enhancements.' },
  { label: '🪠 Plunger Specialist', text: 'Disciple of Plungerman. Deploying jet-propelled plungers and glitch-drives for rapid tactical strikes.' },
  { label: '📺 Void Teleporter', text: 'TV-Men tactical operative. Utilizing purple void smoke teleportation and hypnotic screen disruption.' },
  { label: '🚽 Double Agent', text: 'Covert infiltrator deep inside the Skibidi hierarchy, feeding internal lab intel back to the Alliance.' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  onBack,
  onOpenEpisodes,
  onOpenSquadChat,
  onOpenAchievements,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { user, isLoggedIn, logout, updateProfile } = useAuth();
  const { unlockedCount, totalCount, overallPercent, totalBonusXP } = useAchievements();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingBioCard, setIsEditingBioCard] = useState(false);
  const [editCallsign, setEditCallsign] = useState(user.callsign);
  const [editFaction, setEditFaction] = useState<FactionId>(user.faction);
  const [editAvatar, setEditAvatar] = useState(user.avatarIcon);
  const [editBio, setEditBio] = useState(user.bio || '');
  const [saveSuccessToast, setSaveSuccessToast] = useState<string | null>(null);

  // Sync state if user changes
  useEffect(() => {
    setEditCallsign(user.callsign);
    setEditFaction(user.faction);
    setEditAvatar(user.avatarIcon);
    setEditBio(user.bio || '');
  }, [user]);

  const factionMeta = FACTIONS_META[user.faction] || FACTIONS_META.cameramen;

  // Rank progression math
  const xp = user.stats.totalPoints;
  let nextRankXp = 300;
  let prevRankXp = 0;
  if (xp >= 3000) {
    nextRankXp = 5000;
    prevRankXp = 3000;
  } else if (xp >= 1500) {
    nextRankXp = 3000;
    prevRankXp = 1500;
  } else if (xp >= 750) {
    nextRankXp = 1500;
    prevRankXp = 750;
  } else if (xp >= 300) {
    nextRankXp = 750;
    prevRankXp = 300;
  } else if (xp >= 100) {
    nextRankXp = 300;
    prevRankXp = 100;
  }
  const rankProgressPercent = Math.min(
    100,
    Math.max(5, Math.round(((xp - prevRankXp) / (nextRankXp - prevRankXp)) * 100)),
  );

  const handleSaveProfile = async () => {
    await updateProfile({
      callsign: editCallsign.trim() || user.callsign,
      faction: editFaction,
      avatarIcon: editAvatar,
      bio: editBio.trim(),
    });
    setIsEditing(false);
    setSaveSuccessToast(
      isEn ? 'Profile & AI Dossier updated!' : 'Профиль и досье для ИИ сохранены!',
    );
    setTimeout(() => setSaveSuccessToast(null), 3500);
  };

  const handleSaveBioOnly = async () => {
    await updateProfile({
      bio: editBio.trim(),
    });
    setIsEditingBioCard(false);
    setSaveSuccessToast(
      isEn
        ? 'Tactical Dossier saved! AI bots now know who you are.'
        : 'Тактическое досье сохранено! ИИ-боты теперь знают, с кем имеют дело.',
    );
    setTimeout(() => setSaveSuccessToast(null), 3500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 text-left">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isEn ? 'Back' : 'Назад'}</span>
        </button>

        <div className="flex items-center gap-2">
          {onOpenAchievements && (
            <button
              onClick={onOpenAchievements}
              className="flex items-center gap-1.5 rounded-xl border border-yellow-500/50 bg-yellow-950/40 px-3 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-yellow-900/60 active:scale-95 shadow"
            >
              <Award className="h-4 w-4 text-yellow-400" />
              <span>{isEn ? 'Hall of Medals' : 'Зал Наград'}</span>
            </button>
          )}

          {!isLoggedIn ? (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-1.5 text-xs font-black text-white transition hover:from-red-500 hover:to-rose-500 active:scale-95 shadow"
            >
              <User className="h-3.5 w-3.5" />
              <span>{isEn ? 'Sign In / Register' : 'Войти / Регистрация'}</span>
            </button>
          ) : (
            <button
              onClick={logout}
              className="flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:text-red-400 transition"
              title={isEn ? 'Sign Out' : 'Выйти'}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Exit' : 'Выход'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero Badge ID Card */}
      <div
        className={`relative overflow-hidden rounded-3xl border ${factionMeta.border} bg-gradient-to-br ${factionMeta.color} p-5 sm:p-7 shadow-2xl mb-5`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-18 w-18 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-black/60 border-2 border-white/20 text-3xl sm:text-4xl shadow-inner">
              <span>{user.avatarIcon}</span>
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 rounded-full bg-emerald-500 ring-2 ring-zinc-950" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="rounded bg-black/50 border border-white/10 px-2 py-0.5 text-[10px] font-mono font-bold text-zinc-300">
                  ID: {user.uid.slice(0, 10)}
                </span>
                <span className={`rounded px-2 py-0.5 text-[10px] font-mono font-black uppercase ${factionMeta.border} bg-black/40`}>
                  {isEn ? factionMeta.nameEn : factionMeta.nameRu}
                </span>
                {isLoggedIn ? (
                  <span className="rounded bg-emerald-500/20 border border-emerald-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                    ONLINE CLOUD
                  </span>
                ) : (
                  <span className="rounded bg-amber-500/20 border border-amber-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                    FIELD GUEST
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                {user.callsign}
              </h1>

              <div className="flex items-center gap-2 text-xs text-zinc-300 mt-1">
                <Shield className="h-3.5 w-3.5 text-amber-400" />
                <span className="font-bold text-amber-300">{user.stats.rankTitle}</span>
                <span className="text-zinc-500">•</span>
                <span className="font-mono text-zinc-400">{user.stats.totalPoints} XP</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/40 px-3.5 py-2 text-xs font-bold text-white hover:bg-black/60 transition cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>{isEditing ? (isEn ? 'Cancel' : 'Отмена') : (isEn ? 'Edit Callsign' : 'Изменить позывной')}</span>
          </button>
        </div>

        {/* Editing form if toggled */}
        {isEditing && (
          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-zinc-300 mb-1">
                  {isEn ? 'New Callsign' : 'Новый позывной'}
                </label>
                <input
                  type="text"
                  value={editCallsign}
                  onChange={(e) => setEditCallsign(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-black/60 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-300 mb-1">
                  {isEn ? 'Faction' : 'Фракция'}
                </label>
                <select
                  value={editFaction}
                  onChange={(e) => setEditFaction(e.target.value as FactionId)}
                  className="w-full rounded-xl border border-zinc-700 bg-black/60 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
                >
                  <option value="cameramen">📷 Камерамены</option>
                  <option value="speakermen">🔊 Спикермены</option>
                  <option value="tvmen">📺 ТВ-Мены</option>
                  <option value="skibidi">🧬 Мутанты</option>
                  <option value="astro">🛸 Астро</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-300 mb-1">
                  {isEn ? 'Emblem' : 'Эмблема'}
                </label>
                <input
                  type="text"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  maxLength={2}
                  className="w-full rounded-xl border border-zinc-700 bg-black/60 px-3 py-1.5 text-xs text-center text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-mono text-zinc-300">
                  {isEn ? 'About Me (Dossier for AI Bots)' : 'Информация «Обо мне» (досье для ИИ-ботов)'}
                </label>
                <span className="text-[10px] font-mono text-zinc-400">
                  {editBio.length} / 500
                </span>
              </div>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value.slice(0, 500))}
                rows={2}
                placeholder={
                  isEn
                    ? 'Tell AI bots who you are, your tactical role, weapons, habits...'
                    : 'Опишите себя: роль на поле боя, снаряжение, характер или отношение к фракциям...'
                }
                className="w-full rounded-xl border border-zinc-700 bg-black/60 px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-xl border border-zinc-700 bg-black/40 px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition"
              >
                {isEn ? 'Cancel' : 'Отмена'}
              </button>
              <button
                type="button"
                onClick={handleSaveProfile}
                className="flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition shadow"
              >
                <Check className="h-4 w-4" />
                <span>{isEn ? 'Save All' : 'Сохранить всё'}</span>
              </button>
            </div>
          </div>
        )}

        {/* XP Progress to next rank */}
        <div className="mt-5 bg-black/40 rounded-2xl p-3 border border-white/10">
          <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
            <span className="text-zinc-300 flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>{isEn ? 'Next Rank Target:' : 'До следующего звания:'}</span>
              <strong className="text-white">{nextRankXp} XP</strong>
            </span>
            <span className="text-amber-400 font-bold">{rankProgressPercent}%</span>
          </div>

          <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 transition-all duration-500 rounded-full"
              style={{ width: `${rankProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {saveSuccessToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-emerald-500/50 bg-emerald-950/95 px-4 py-3 text-xs font-bold text-emerald-200 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{saveSuccessToast}</span>
        </div>
      )}

      {/* TACTICAL AI DOSSIER (ABOUT ME) CARD */}
      <div className="mb-6 overflow-hidden rounded-3xl border border-red-500/30 bg-gradient-to-b from-zinc-900/90 to-zinc-950/95 p-5 sm:p-6 shadow-xl relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-black text-white tracking-wide">
                  {isEn ? 'Personal AI Dossier («About Me»)' : 'Личное досье «Обо мне» для ИИ-ботов'}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {isEn ? 'Active in all chats' : 'Активно во всех чатах'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isEn
                  ? 'Characters in 1-on-1 chats, squad radio, and voice calls will know who they are dealing with.'
                  : 'Персонажи в личных чатах, рации отряда и аудиозвонках знают, кто вы такой, и адаптируют свои ответы.'}
              </p>
            </div>
          </div>

          {!isEditingBioCard && (
            <button
              onClick={() => setIsEditingBioCard(true)}
              className="self-start sm:self-auto flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-950/40 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-900/60 hover:text-white transition active:scale-95 shadow cursor-pointer"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>{isEn ? 'Edit Dossier' : 'Изменить досье'}</span>
            </button>
          )}
        </div>

        {isEditingBioCard ? (
          <div className="space-y-3 animate-in fade-in duration-200">
            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <label className="font-mono font-bold text-zinc-300 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-red-400" />
                  <span>{isEn ? 'Your Operational Dossier for AI:' : 'Ваше оперативное досье для ИИ:'}</span>
                </label>
                <span className="text-[11px] font-mono text-zinc-500">
                  {editBio.length} / 500 {isEn ? 'chars' : 'симв.'}
                </span>
              </div>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value.slice(0, 500))}
                rows={3}
                placeholder={
                  isEn
                    ? 'E.g.: Veteran Alliance commando, plasma-gunner, hatred towards the Scientist Skibidi, fearless tactical fighter.'
                    : 'Например: Ветеран Альянса, штурмовик-плазмометчик, ненавижу Скибиди-учёного, дерзкий тактический боец.'
                }
                className="w-full rounded-2xl border border-zinc-700 bg-black/60 p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition leading-relaxed"
              />
            </div>

            {/* Quick archetype chips */}
            <div>
              <div className="text-[11px] font-mono text-zinc-400 mb-1.5 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>{isEn ? 'Quick Role Presets (click to insert):' : 'Быстрые шаблоны ролей (нажмите для вставки):'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(isEn ? DOSSIER_TEMPLATES_EN : DOSSIER_TEMPLATES_RU).map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEditBio(tpl.text)}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-red-500/50 hover:bg-zinc-800 hover:text-white transition active:scale-95"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
              <button
                type="button"
                onClick={() => {
                  setEditBio(user.bio || '');
                  setIsEditingBioCard(false);
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition"
              >
                {isEn ? 'Cancel' : 'Отмена'}
              </button>
              <button
                type="button"
                onClick={handleSaveBioOnly}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-bold text-white shadow-lg hover:from-red-500 hover:to-rose-500 active:scale-95 transition cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isEn ? 'Save AI Dossier' : 'Сохранить досье'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-800/80 bg-black/40 p-3.5 sm:p-4">
              <div className="flex items-start gap-3">
                <span className="text-xl shrink-0 select-none">📝</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                    {isEn ? 'Current Dossier Text:' : 'Текущее содержание досье:'}
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed font-sans italic">
                    "{user.bio || (isEn ? 'No dossier provided yet.' : 'Досье пока не заполнено.')}"
                  </p>
                </div>
              </div>
            </div>

            {/* How AI bots see you */}
            <div className="rounded-2xl border border-white/5 bg-zinc-900/50 p-3 text-[11px] font-mono text-zinc-400 space-y-1">
              <div className="text-zinc-300 font-bold flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-amber-400" />
                <span>{isEn ? 'Live AI Prompt Injection Preview:' : 'Сводка досье, передаваемая Gemini ИИ-ботам:'}</span>
              </div>
              <div className="text-zinc-400 pl-5 space-y-0.5">
                <div>• <strong className="text-zinc-300">{isEn ? 'Callsign:' : 'Позывной:'}</strong> {user.callsign}</div>
                <div>• <strong className="text-zinc-300">{isEn ? 'Faction:' : 'Фракция:'}</strong> {user.faction}</div>
                <div>• <strong className="text-zinc-300">{isEn ? 'Rank:' : 'Звание:'}</strong> {user.stats.rankTitle} ({user.stats.totalPoints} XP)</div>
                <div>• <strong className="text-zinc-300">{isEn ? 'Role/Bio:' : 'Роль/Досье:'}</strong> {user.bio || (isEn ? 'Standard operative' : 'Стандартный боец')}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* STATS SECTION: Core User Metrics Requested */}
      <div className="mb-6">
        <h2 className="text-sm font-black uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-red-400" />
          <span>{isEn ? 'Agent Tactical Communications & Activity' : 'Статистика Сообщений и Боевой Активности'}</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {/* Messages Total */}
          <div className="rounded-2xl border border-red-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-red-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Messages Sent' : 'Всего Сообщений'}</span>
              <MessageSquare className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.messagesCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Total radio transmissions' : 'Всего реплик во всех чатах'}
            </p>
          </div>

          {/* Group Squad Comms */}
          <div className="rounded-2xl border border-amber-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-amber-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Squad Radio' : 'Рация Отряда'}</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.groupMessagesCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Debates & squad chat' : 'Сообщений в общем эфире'}
            </p>
          </div>

          {/* Direct Character Chats */}
          <div className="rounded-2xl border border-cyan-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-cyan-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Direct Comms' : 'Беседы 1-на-1'}</span>
              <Radio className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.directMessagesCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Hero direct interrogations' : 'Диалоги с героями саги'}
            </p>
          </div>

          {/* Episodes Watched (1—80) */}
          <div className="rounded-2xl border border-emerald-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-emerald-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Episodes (1—80)' : 'Серий Просмотрено'}</span>
              <Film className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.episodesWatchedCount} <span className="text-xs text-zinc-500">/ 80</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Marathon completion' : 'Прогресс видео-марафона'}
            </p>
          </div>

          {/* Voice Calls */}
          <div className="rounded-2xl border border-purple-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-purple-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Live Voice' : 'Голосовой Эфир'}</span>
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.voiceCallsCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Gemini Live voice comms' : 'Сессий голосовой рации'}
            </p>
          </div>

          {/* Quizzes Taken */}
          <div className="rounded-2xl border border-rose-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-rose-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Quizzes' : 'Тест «Кто ты»'}</span>
              <HelpCircle className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.quizzesTakenCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Lore tests completed' : 'Пройдено тестирований'}
            </p>
          </div>

          {/* Total Combat XP */}
          <div className="rounded-2xl border border-yellow-500/40 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-yellow-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Combat Score' : 'Боевые Очки (XP)'}</span>
              <Award className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.totalPoints}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? '+10 XP per message sent' : '+10 XP за каждое сообщение'}
            </p>
          </div>

          {/* Service Streak */}
          <div className="rounded-2xl border border-orange-500/30 bg-zinc-950/80 p-4 shadow-lg">
            <div className="flex items-center justify-between mb-1 text-orange-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Duty Streak' : 'Дней на Службе'}</span>
              <Flame className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {user.stats.streakDays}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? 'Consecutive days active' : 'Дней активности подряд'}
            </p>
          </div>

          {/* Medals & Achievements Metric */}
          <div
            onClick={onOpenAchievements}
            className={`rounded-2xl border border-yellow-500/40 bg-zinc-950/80 p-4 shadow-lg ${
              onOpenAchievements ? 'cursor-pointer hover:border-yellow-400 hover:bg-yellow-950/20 transition' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-1 text-yellow-400">
              <span className="text-xs font-mono font-bold uppercase">{isEn ? 'Medals' : 'Боевые Медали'}</span>
              <Award className="h-4 w-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {unlockedCount} <span className="text-xs text-zinc-500">/ {totalCount}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isEn ? `+${totalBonusXP} XP from achievements` : `+${totalBonusXP} XP от достижений`}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Launch Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {onOpenAchievements && (
          <button
            onClick={onOpenAchievements}
            className="flex items-center justify-between p-4 rounded-2xl border border-yellow-500/40 bg-gradient-to-r from-yellow-950/40 to-zinc-950 hover:border-yellow-400 transition cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
                <Award className="h-5 w-5 text-yellow-400 group-hover:scale-110 transition" />
              </div>
              <div className="text-left">
                <div className="text-sm font-black text-white">
                  {isEn ? 'Medals & Feats' : 'Зал Наград и Медалей'}
                </div>
                <div className="text-xs text-zinc-400">
                  {isEn ? `${unlockedCount}/${totalCount} claimed (${overallPercent}%)` : `${unlockedCount}/${totalCount} получено (${overallPercent}%)`}
                </div>
              </div>
            </div>
            <span className="text-yellow-400 font-mono text-sm">➔</span>
          </button>
        )}

        {onOpenSquadChat && (
          <button
            onClick={onOpenSquadChat}
            className="flex items-center justify-between p-4 rounded-2xl border border-red-500/40 bg-gradient-to-r from-red-950/40 to-zinc-950 hover:border-red-400 transition cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400 border border-red-500/40">
                <Radio className="h-5 w-5 text-red-400 group-hover:scale-110 transition" />
              </div>
              <div className="text-left">
                <div className="text-sm font-black text-white">
                  {isEn ? 'Transmit Message to Squad' : 'Отправить Сообщение в Рацию'}
                </div>
                <div className="text-xs text-zinc-400">
                  {isEn ? '+10 XP and +1 Message counter' : '+10 XP и +1 к счетчику сообщений'}
                </div>
              </div>
            </div>
            <span className="text-red-400 font-mono text-sm">➔</span>
          </button>
        )}
      </div>

      {/* Auth Modal Trigger */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};
