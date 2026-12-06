import React, { useState } from 'react';
import {
  Settings,
  Languages,
  Zap,
  Clock,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
  RotateCcw,
  Check,
  X,
  HelpCircle,
  Flame,
  Database,
} from 'lucide-react';
import { useSettings, ResponseLength, FontSize, CharacterPersonality } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';

export const SettingsModal: React.FC = () => {
  const { settings, updateSetting, resetSettings, isSettingsOpen, closeSettings } = useSettings();
  const { language, setLanguage, t } = useLanguage();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isSettingsOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleLanguageChange = (lang: 'ru' | 'en') => {
    setLanguage(lang);
    showToast(lang === 'ru' ? 'Язык изменён на Русский 🇷🇺' : 'Language changed to English 🇬🇧');
  };

  const handleResponseLength = (len: ResponseLength) => {
    updateSetting('responseLength', len);
    showToast(
      len === 'short'
        ? (language === 'ru' ? 'Выбран режим: Коротко и быстро ⚡' : 'Mode selected: Short & fast ⚡')
        : len === 'balanced'
        ? (language === 'ru' ? 'Выбран режим: Сбалансированный ⚖️' : 'Mode selected: Balanced ⚖️')
        : (language === 'ru' ? 'Выбран режим: Много и подробно 📜' : 'Mode selected: Detailed & deep 📜')
    );
  };

  const handlePersonality = (pers: CharacterPersonality) => {
    updateSetting('personality', pers);
  };

  const handleFontSize = (size: FontSize) => {
    updateSetting('fontSize', size);
  };

  return (
    <div
      id="global-settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={closeSettings}
    >
      <div
        id="global-settings-modal-content"
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-red-500/40 bg-zinc-950 p-5 sm:p-7 shadow-[0_0_50px_rgba(239,68,68,0.25)] text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          id="btn-close-global-settings"
          onClick={closeSettings}
          className="absolute top-4 right-4 rounded-xl border border-zinc-700 bg-zinc-900 p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          aria-label="Close settings"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-6 border-b border-zinc-800 pb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg border border-red-400/30">
            <Settings className="h-6 w-6 animate-[spin_10s_linear_infinite]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
              {t.settings.title}
            </h2>
            <p className="text-xs text-zinc-400 font-medium">
              {t.settings.subtitle}
            </p>
          </div>
        </div>

        {/* Toast notification banner */}
        {toastMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-950/80 border border-emerald-500/50 px-4 py-2.5 text-xs font-bold text-emerald-300 animate-fadeIn">
            <Check className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* SECTION 1: DUAL-LANGUAGE TOGGLE BUTTON (IN BOTH RU AND EN) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Languages className="h-4 w-4 text-red-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                {t.settings.languageSection}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              {t.settings.languageDescription}
            </p>

            {/* Dual language toggle button */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                id="btn-lang-set-ru"
                onClick={() => handleLanguageChange('ru')}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  language === 'ru'
                    ? 'border-red-500 bg-red-950/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] font-bold'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🇷🇺</span>
                  <div className="text-left">
                    <div className="text-sm font-bold text-white leading-tight">Русский язык</div>
                    <div className="text-[11px] text-zinc-400">Russian language</div>
                  </div>
                </div>
                {language === 'ru' && <Check className="h-5 w-5 text-red-400" />}
              </button>

              <button
                id="btn-lang-set-en"
                onClick={() => handleLanguageChange('en')}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  language === 'en'
                    ? 'border-red-500 bg-red-950/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] font-bold'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🇬🇧</span>
                  <div className="text-left">
                    <div className="text-sm font-bold text-white leading-tight">English Language</div>
                    <div className="text-[11px] text-zinc-400">Английский язык</div>
                  </div>
                </div>
                {language === 'en' && <Check className="h-5 w-5 text-red-400" />}
              </button>
            </div>
          </div>

          {/* SECTION 2: AI CHARACTER RESPONSE SPEED & LENGTH (КОРОТКО НО БЫСТРО / МНОГО НО ДОЛГО) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="h-4 w-4 text-yellow-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                {t.settings.aiSection}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              {t.settings.responseSpeedDesc}
            </p>

            <div className="space-y-2.5">
              {/* Option 1: Short but Fast */}
              <button
                id="btn-ai-speed-short"
                onClick={() => handleResponseLength('short')}
                className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                  settings.responseLength === 'short'
                    ? 'border-yellow-500/70 bg-yellow-950/30 text-white shadow-[0_0_15px_rgba(234,179,8,0.2)]'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 mt-0.5">
                  <Zap className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {t.settings.speedShort}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-yellow-950 text-yellow-400 border border-yellow-500/40 uppercase font-bold">
                      {language === 'ru' ? 'БЫСТРО' : 'FAST'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {t.settings.speedShortDesc}
                  </p>
                </div>
                {settings.responseLength === 'short' && (
                  <Check className="h-5 w-5 text-yellow-400 shrink-0 mt-1" />
                )}
              </button>

              {/* Option 2: Balanced */}
              <button
                id="btn-ai-speed-balanced"
                onClick={() => handleResponseLength('balanced')}
                className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                  settings.responseLength === 'balanced'
                    ? 'border-cyan-500/70 bg-cyan-950/30 text-white shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 mt-0.5">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {t.settings.speedBalanced}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {t.settings.speedBalancedDesc}
                  </p>
                </div>
                {settings.responseLength === 'balanced' && (
                  <Check className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                )}
              </button>

              {/* Option 3: Detailed but Longer */}
              <button
                id="btn-ai-speed-detailed"
                onClick={() => handleResponseLength('detailed')}
                className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                  settings.responseLength === 'detailed'
                    ? 'border-purple-500/70 bg-purple-950/30 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30 mt-0.5">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {t.settings.speedDetailed}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 uppercase font-bold">
                      {language === 'ru' ? 'ЛОНГРИД' : 'DETAILED'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {t.settings.speedDetailedDesc}
                  </p>
                </div>
                {settings.responseLength === 'detailed' && (
                  <Check className="h-5 w-5 text-purple-400 shrink-0 mt-1" />
                )}
              </button>
            </div>
          </div>

          {/* SECTION 3: AI PERSONALITY & TONE (ПЕРСОНАЛИЗАЦИЯ) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                {t.settings.personality}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              {t.settings.personalityDesc}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Canonical */}
              <button
                id="btn-personality-canonical"
                onClick={() => handlePersonality('canonical')}
                className={`flex flex-col p-3 rounded-xl border text-left transition-all ${
                  settings.personality === 'canonical'
                    ? 'border-cyan-500 bg-cyan-950/40 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.settings.personalityCanonical}
                  </span>
                  {settings.personality === 'canonical' && <Check className="h-4 w-4 text-cyan-400" />}
                </div>
                <span className="text-[11px] text-zinc-400 mt-1">
                  {t.settings.personalityCanonicalDesc}
                </span>
              </button>

              {/* Battle */}
              <button
                id="btn-personality-battle"
                onClick={() => handlePersonality('battle')}
                className={`flex flex-col p-3 rounded-xl border text-left transition-all ${
                  settings.personality === 'battle'
                    ? 'border-red-500 bg-red-950/40 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.settings.personalityBattle}
                  </span>
                  {settings.personality === 'battle' && <Check className="h-4 w-4 text-red-400" />}
                </div>
                <span className="text-[11px] text-zinc-400 mt-1">
                  {t.settings.personalityBattleDesc}
                </span>
              </button>

              {/* Friendly */}
              <button
                id="btn-personality-friendly"
                onClick={() => handlePersonality('friendly')}
                className={`flex flex-col p-3 rounded-xl border text-left transition-all ${
                  settings.personality === 'friendly'
                    ? 'border-emerald-500 bg-emerald-950/40 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.settings.personalityFriendly}
                  </span>
                  {settings.personality === 'friendly' && <Check className="h-4 w-4 text-emerald-400" />}
                </div>
                <span className="text-[11px] text-zinc-400 mt-1">
                  {t.settings.personalityFriendlyDesc}
                </span>
              </button>

              {/* Funny */}
              <button
                id="btn-personality-funny"
                onClick={() => handlePersonality('funny')}
                className={`flex flex-col p-3 rounded-xl border text-left transition-all ${
                  settings.personality === 'funny'
                    ? 'border-amber-500 bg-amber-950/40 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.settings.personalityFunny}
                  </span>
                  {settings.personality === 'funny' && <Check className="h-4 w-4 text-amber-400" />}
                </div>
                <span className="text-[11px] text-zinc-400 mt-1">
                  {t.settings.personalityFunnyDesc}
                </span>
              </button>
            </div>
          </div>

          {/* SECTION 4: FONT SIZE (ИЗМЕНЕНИЕ РАЗМЕРА ШРИФТА) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Type className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                {t.settings.fontSize}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              {t.settings.fontSizeDesc}
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn-font-size-small"
                onClick={() => handleFontSize('small')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  settings.fontSize === 'small'
                    ? 'border-emerald-500 bg-emerald-950/40 text-white font-bold'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-bold">A</div>
                <div className="text-[11px] mt-1 text-zinc-300">{t.settings.fontSmall}</div>
              </button>

              <button
                id="btn-font-size-medium"
                onClick={() => handleFontSize('medium')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  settings.fontSize === 'medium'
                    ? 'border-emerald-500 bg-emerald-950/40 text-white font-bold'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-bold">A+</div>
                <div className="text-[11px] mt-1 text-zinc-300">{t.settings.fontMedium}</div>
              </button>

              <button
                id="btn-font-size-large"
                onClick={() => handleFontSize('large')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  settings.fontSize === 'large'
                    ? 'border-emerald-500 bg-emerald-950/40 text-white font-bold'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="text-base font-bold">A++</div>
                <div className="text-[11px] mt-1 text-zinc-300">{t.settings.fontLarge}</div>
              </button>
            </div>
          </div>

          {/* SECTION 5: SOUND FX */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800 text-zinc-200">
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-zinc-500" />
                )}
              </div>
              <div>
                <div className="text-sm font-bold text-white">{t.settings.soundSection}</div>
                <div className="text-xs text-zinc-400">{t.settings.soundEffects}</div>
              </div>
            </div>

            <button
              id="btn-toggle-sound-settings"
              onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.soundEnabled ? 'bg-emerald-600' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* SECTION 6: LOCAL ALLIANCE VAULT ARCHITECTURE */}
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-zinc-900/60 to-zinc-950 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Database className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{language === 'ru' ? 'Автономное Хранилище Альянса' : 'Alliance Local Vault'}</span>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      100% OFFLINE-READY
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    {language === 'ru' ? 'Архитектура: ' : 'Architecture: '}<span className="text-emerald-300 font-semibold">Zero-Cloud / Local Encrypted</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                <span className="rounded bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-zinc-300">
                  0ms Latency
                </span>
                <span className="rounded bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-zinc-300">
                  Privacy-First
                </span>
                <span className="rounded bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-zinc-300">
                  No Cloud Lock
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-400 mt-1">
              {language === 'ru'
                ? 'Автономный локальный сейф Альянса активен. Все жетоны, позывные, диалоги, достижения и прогресс серий сохраняются в защищённом локальном хранилище устройства с нулевой задержкой без внешних облачных зависимостей.'
                : 'Alliance local vault is fully active. All agent tokens, callsigns, comms, achievements, and episode progress are stored securely on your device with zero latency and zero cloud dependencies.'}
            </p>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="mt-7 flex items-center justify-between pt-4 border-t border-zinc-800 flex-wrap gap-2">
          <button
            id="btn-reset-settings"
            onClick={() => {
              resetSettings();
              showToast(language === 'ru' ? 'Настройки сброшены' : 'Settings reset');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-700/80 bg-zinc-900 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.settings.reset}</span>
          </button>

          <button
            id="btn-save-close-settings"
            onClick={closeSettings}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs sm:text-sm font-bold shadow-lg transition active:scale-95"
          >
            <Check className="h-4 w-4" />
            <span>{t.settings.close}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
