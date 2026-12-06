import React, { useState } from 'react';
import {
  X,
  User,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Flame,
  Database,
  Check,
  AlertCircle,
  Dices,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FactionId } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CALLSIGN_PRESETS = [
  'Камера-Оперативник #77',
  'Вантуз-Штурмовик 01',
  'ТВ-Связист Авангарда',
  'Спикер-Рейнджер Titan',
  'Мутант-Берсерк Защитник',
  'Астро-Перехватчик Дельта',
  'Разведчик Цитадели',
  'Камера-Снайпер #44',
  'ТВ-Мастер Гексагон',
];

const FACTIONS_LIST: { id: FactionId; nameRu: string; nameEn: string; icon: string; color: string }[] = [
  { id: 'cameramen', nameRu: 'Камерамены', nameEn: 'Cameramen', icon: '📷', color: 'border-cyan-500 bg-cyan-950/40 text-cyan-300' },
  { id: 'speakermen', nameRu: 'Спикермены', nameEn: 'Speakermen', icon: '🔊', color: 'border-red-500 bg-red-950/40 text-red-300' },
  { id: 'tvmen', nameRu: 'ТВ-Мены', nameEn: 'TV Men', icon: '📺', color: 'border-purple-500 bg-purple-950/40 text-purple-300' },
  { id: 'skibidi', nameRu: 'Мутанты', nameEn: 'Mutants', icon: '🧬', color: 'border-amber-500 bg-amber-950/40 text-amber-300' },
  { id: 'astro', nameRu: 'Астро', nameEn: 'Astro', icon: '🛸', color: 'border-rose-500 bg-rose-950/40 text-rose-300' },
];

const AVATARS = ['📷', '🔊', '📺', '🪠', '🧬', '🛸', '⚡', '🎯', '👑', '🛡️', '⚔️', '🤖'];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const {
    registerWithEmail,
    loginWithEmail,
    loginAsGuest,
    loading,
    authError,
    clearError,
    isLoggedIn,
    user,
  } = useAuth();

  const [tab, setTab] = useState<'login' | 'register' | 'guest'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [selectedFaction, setSelectedFaction] = useState<FactionId>('cameramen');
  const [selectedAvatar, setSelectedAvatar] = useState('📷');
  const [bio, setBio] = useState('');

  if (!isOpen) return null;

  const handleRandomizeCallsign = () => {
    const random = CALLSIGN_PRESETS[Math.floor(Math.random() * CALLSIGN_PRESETS.length)];
    setCallsign(random);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (tab === 'guest') {
      await loginAsGuest(callsign || undefined, selectedFaction, selectedAvatar, bio || undefined);
      if (onSuccess) onSuccess();
      onClose();
      return;
    }

    if (tab === 'login') {
      if (!email.trim() || !password.trim()) return;
      const ok = await loginWithEmail(email, password);
      if (ok) {
        if (onSuccess) onSuccess();
        onClose();
      }
      return;
    }

    if (tab === 'register') {
      if (!email.trim() || !password.trim()) return;
      const finalCallsign = callsign.trim() || `Агент-${email.split('@')[0]}`;
      const ok = await registerWithEmail(
        email,
        password,
        finalCallsign,
        selectedFaction,
        selectedAvatar,
        bio || undefined,
      );
      if (ok) {
        if (onSuccess) onSuccess();
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-red-500/40 bg-zinc-950 p-5 sm:p-6 shadow-[0_0_50px_rgba(239,68,68,0.25)] text-left">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-600/20 text-red-400 border border-red-500/40">
              <Shield className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-white">
                {isEn ? 'Alliance Authorization' : 'Авторизация Агента'}
              </h3>
              <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5">
                <Database className="h-3 w-3 text-emerald-400" />
                <span>{isEn ? 'Alliance Local Security Vault • 100% Offline Ready' : 'Автономный Защищённый Сейф Альянса • 100% Офлайн'}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex rounded-xl bg-zinc-900/80 p-1 border border-zinc-800 mb-4">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              clearError();
            }}
            className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-red-600 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{isEn ? 'Sign In' : 'Вход'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('register');
              clearError();
            }}
            className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-red-600 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{isEn ? 'Register' : 'Регистрация'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('guest');
              clearError();
            }}
            className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              tab === 'guest'
                ? 'bg-amber-600 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isEn ? 'Guest' : 'Гость'}</span>
          </button>
        </div>

        {/* Error Alert */}
        {authError && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/50 bg-red-950/50 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <div>{authError}</div>
          </div>
        )}

        {/* Current status if already logged in */}
        {isLoggedIn && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-2.5 text-xs text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {isEn ? 'Authorized as:' : 'Вы вошли как:'} <strong>{user.callsign}</strong>
            </span>
            <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded font-bold">
              {user.stats.rankTitle}
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab !== 'guest' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  {isEn ? 'Email address' : 'Адрес электронной почты (Email)'}
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@alliance.hq"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  {isEn ? 'Password' : 'Секретный пароль'}
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none transition"
                  />
                </div>
              </div>
            </>
          )}

          {/* Registration / Guest customization fields */}
          {(tab === 'register' || tab === 'guest') && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-zinc-300">
                    {isEn ? 'Agent Callsign' : 'Позывной Агента'}
                  </label>
                  <button
                    type="button"
                    onClick={handleRandomizeCallsign}
                    className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300 transition"
                  >
                    <Dices className="h-3 w-3" />
                    <span>{isEn ? 'Random' : 'Случайный'}</span>
                  </button>
                </div>
                <div className="relative flex items-center">
                  <User className="absolute left-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value)}
                    placeholder={isEn ? 'e.g. Camera-Scout-01' : 'например: Камера-Связист #77'}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Faction selector */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {isEn ? 'Faction Allegiance' : 'Боевая Фракция'}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {FACTIONS_LIST.map((f) => {
                    const isSelected = selectedFaction === f.id;
                    return (
                      <button
                        type="button"
                        key={f.id}
                        onClick={() => setSelectedFaction(f.id)}
                        className={`flex flex-col items-center justify-center p-1.5 rounded-xl border text-center transition ${
                          isSelected ? f.color + ' ring-1 ring-white/30' : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span className="text-base mb-0.5">{f.icon}</span>
                        <span className="text-[9px] font-bold truncate max-w-full">
                          {isEn ? f.nameEn : f.nameRu}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Avatar Icon */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {isEn ? 'Agent Emblem' : 'Боевая Эмблема'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATARS.map((av) => (
                    <button
                      type="button"
                      key={av}
                      onClick={() => setSelectedAvatar(av)}
                      className={`h-8 w-8 rounded-lg text-sm flex items-center justify-center border transition ${
                        selectedAvatar === av
                          ? 'border-red-500 bg-red-950 text-white shadow'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio / About Me for AI Bots */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  {isEn ? 'About Me (Dossier for AI Bots)' : 'Обо мне (Досье для ИИ-ботов)'}
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value.slice(0, 300))}
                  rows={2}
                  placeholder={
                    isEn
                      ? 'Tell AI bots who you are (e.g. Alliance veteran, plasma gunner, Titan specialist...)'
                      : 'Расскажите ИИ-ботам о себе (например: Ветеран Альянса, снайпер, ненавижу Скибиди-учёного...)'
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 p-2.5 text-xs text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none transition leading-relaxed"
                />
              </div>
            </>
          )}

          {/* Action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 font-bold text-xs uppercase tracking-wider text-white shadow-lg hover:from-red-500 hover:to-rose-500 active:scale-98 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>{isEn ? 'Connecting...' : 'Связь с базой...'}</span>
              </span>
            ) : tab === 'login' ? (
              <span>{isEn ? 'Confirm Sign In' : 'Войти в Систему'}</span>
            ) : tab === 'register' ? (
              <span>{isEn ? 'Register Agent Profile' : 'Зарегистрировать Агента'}</span>
            ) : (
              <span>{isEn ? 'Enter as Field Guest' : 'Войти как Полевой Гость'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
