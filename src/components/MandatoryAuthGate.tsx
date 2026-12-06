import React, { useState } from 'react';
import {
  Shield,
  Lock,
  Mail,
  User,
  Sparkles,
  Flame,
  Check,
  AlertCircle,
  Dices,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Zap,
  Globe,
  Radio,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FactionId } from '../types';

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
  'Спикер-Инженер #12',
  'Камера-Авангард 99',
  'Теневой Агент TV-Elite',
];

const FACTIONS_LIST: { id: FactionId; nameRu: string; nameEn: string; icon: string; border: string; bg: string; text: string }[] = [
  { id: 'cameramen', nameRu: 'Камерамены', nameEn: 'Cameramen', icon: '📷', border: 'border-cyan-500', bg: 'bg-cyan-950/50', text: 'text-cyan-400' },
  { id: 'speakermen', nameRu: 'Спикермены', nameEn: 'Speakermen', icon: '🔊', border: 'border-red-500', bg: 'bg-red-950/50', text: 'text-red-400' },
  { id: 'tvmen', nameRu: 'ТВ-Мены', nameEn: 'TV Men', icon: '📺', border: 'border-purple-500', bg: 'bg-purple-950/50', text: 'text-purple-400' },
  { id: 'skibidi', nameRu: 'Мутанты', nameEn: 'Mutants', icon: '🧬', border: 'border-amber-500', bg: 'bg-amber-950/50', text: 'text-amber-400' },
  { id: 'astro', nameRu: 'Астро Флот', nameEn: 'Astro Fleet', icon: '🛸', border: 'border-rose-500', bg: 'bg-rose-950/50', text: 'text-rose-400' },
];

const AVATARS = ['📷', '🔊', '📺', '🪠', '🧬', '🛸', '⚡', '🎯', '👑', '🛡️', '⚔️', '🤖'];

export const MandatoryAuthGate: React.FC = () => {
  const { language, toggleLanguage } = useLanguage();
  const isEn = language === 'en';

  const {
    registerWithEmail,
    loginWithEmail,
    quickRegister,
    loading,
    authError,
    clearError,
  } = useAuth();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedFaction, setSelectedFaction] = useState<FactionId>('cameramen');
  const [selectedAvatar, setSelectedAvatar] = useState('📷');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRandomCallsign = () => {
    const pick = CALLSIGN_PRESETS[Math.floor(Math.random() * CALLSIGN_PRESETS.length)];
    setCallsign(pick);
  };

  const handleTabSwitch = (newMode: 'register' | 'login') => {
    clearError();
    setSuccessMsg(null);
    setMode(newMode);
  };

  const handleQuickRecruit = async () => {
    clearError();
    const ok = await quickRegister(
      callsign || undefined,
      selectedFaction,
      selectedAvatar,
    );
    if (ok) {
      setSuccessMsg(isEn ? 'Recruitment approved! Entering headquarters...' : 'Жетон выдан! Допуск в штаб разрешён...');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccessMsg(null);

    if (mode === 'register') {
      if (!identifier.trim()) {
        return;
      }
      const finalCallsign = callsign.trim() || `Агент-${identifier.split('@')[0]}`;
      const ok = await registerWithEmail(
        identifier,
        password,
        finalCallsign,
        selectedFaction,
        selectedAvatar,
      );
      if (ok) {
        setSuccessMsg(isEn ? 'Enlistment confirmed! Welcome operative.' : 'Регистрация подтверждена! Добро пожаловать, агент.');
      }
    } else {
      if (!identifier.trim() || !password.trim()) {
        return;
      }
      const ok = await loginWithEmail(identifier, password);
      if (ok) {
        setSuccessMsg(isEn ? 'Agent verified! Access granted.' : 'Личность подтверждена! Допуск разрешён.');
      }
    }
  };

  return (
    <div id="mandatory-auth-gate" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-x-hidden selection:bg-red-600 selection:text-white">
      {/* Atmosphere tactical background & lights */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Top Bar with Language switch and Tactical Status */}
      <header className="relative z-10 w-full max-w-xl flex items-center justify-between mb-6 px-2">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase">
            {isEn ? 'DEFENSE NETWORK • ACTIVE' : 'СЕТЬ ОБОРОНЫ • АКТИВНА'}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>{language === 'ru' ? 'RU / EN' : 'EN / RU'}</span>
        </button>
      </header>

      {/* Central Tactical Terminal Card */}
      <div className="relative z-10 w-full max-w-xl bg-slate-900/90 border border-slate-800/90 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden flex flex-col">
        {/* Terminal Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-800/80 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600/30 to-cyan-600/30 border border-slate-700 flex items-center justify-center text-2xl shadow-inner">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white uppercase">
                  {isEn ? 'Alliance Enlistment Gate' : 'Военная Регистрация Агента'}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  v4.2
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isEn
                  ? 'Registration is mandatory for tactical channel access, video archives & leaderboards.'
                  : 'Обязательная регистрация жетона для доступа к чатам, видеоархивам и Залу Славы.'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-5 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => handleTabSwitch('register')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{isEn ? 'NEW AGENT (REGISTER)' : 'РЕГИСТРАЦИЯ АГЕНТА'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>{isEn ? 'EXISTING AGENT (LOGIN)' : 'ВХОД В СИСТЕМУ'}</span>
            </button>
          </div>
        </div>

        {/* Error and Success Alerts */}
        {authError && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 flex items-start gap-3 text-red-200 text-xs">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">{isEn ? 'Access error: ' : 'Ошибка доступа: '}</span>
              {authError}
            </div>
          </div>
        )}

        {successMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-3 text-emerald-200 text-xs">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mode === 'register' && (
            <>
              {/* Faction Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isEn ? 'Select Alliance / Faction' : 'Выберите Фракцию Альянса'}
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {FACTIONS_LIST.map((f) => {
                    const isSelected = selectedFaction === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedFaction(f.id)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                          isSelected
                            ? `${f.border} ${f.bg} ring-2 ring-offset-1 ring-offset-slate-900 ring-current scale-[1.03]`
                            : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                        }`}
                      >
                        <span className="text-xl mb-1">{f.icon}</span>
                        <span className={`text-[10px] font-bold leading-tight line-clamp-1 ${isSelected ? f.text : ''}`}>
                          {isEn ? f.nameEn : f.nameRu}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Avatar Picker */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isEn ? 'Select Avatar Emblem' : 'Эмблема жетона'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`w-9 h-9 rounded-lg border text-lg flex items-center justify-center transition-all ${
                        selectedAvatar === av
                          ? 'border-cyan-400 bg-cyan-950/60 ring-2 ring-cyan-500/50 scale-110'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Callsign with Dice Generator */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                    {isEn ? 'Callsign / Nickname' : 'Позывной Агента'}
                  </label>
                  <button
                    type="button"
                    onClick={handleRandomCallsign}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <Dices className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Randomize' : 'Случайный'}</span>
                  </button>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value)}
                    placeholder={isEn ? 'e.g. Camera-Operative #77' : 'Например: Камера-Оперативник #77'}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email / Callsign ID */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              {mode === 'register'
                ? isEn ? 'Email or Login Identifier' : 'Email или логин агента'
                : isEn ? 'Email or Callsign' : 'Email или позывной'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isEn ? 'agent77@skibidi.net or Agent77' : 'agent77@skibidi.net или Агент77'}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
              />
            </div>
          </div>

          {/* Password with Visibility Toggle */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              {isEn ? 'Secret Password' : 'Секретный пароль'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === 'register' && (
              <p className="text-[10px] text-slate-500 mt-1">
                {isEn ? 'Minimum 4 characters.' : 'Минимум 4 символа.'}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2.5">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-950/40 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : mode === 'register' ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{isEn ? 'Enlist & Enter Alliance HQ (+100 XP)' : 'Зарегистрировать жетон и войти (+100 XP)'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{isEn ? 'Authorize Agent & Enter' : 'Авторизоваться и войти в штаб'}</span>
                </>
              )}
            </button>

            {mode === 'register' && (
              <button
                type="button"
                onClick={handleQuickRecruit}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-cyan-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>{isEn ? 'Instant 1-Click Enlistment' : '⚡ Экспресс-жетон в 1 клик'}</span>
              </button>
            )}
          </div>
        </form>

        {/* Security and Features Guarantee Footer */}
        <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isEn ? 'Alliance Local Vault • 100% Offline' : 'Автономный сейф жетонов • 100% Офлайн'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>{isEn ? 'Live Statistics & Ranks' : 'Синхронизация статистики и рангов'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
