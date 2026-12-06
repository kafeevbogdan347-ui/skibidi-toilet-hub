import React from 'react';
import {
  MapPin,
  X,
  Check,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  CHAT_LOCATIONS,
  ChatLocationId,
  getDefaultLocationForCharacter,
} from '../data/chatLocations';
import { CharacterInfo } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ChatLocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocationId: ChatLocationId;
  onSelectLocation: (locationId: ChatLocationId) => void;
  character?: CharacterInfo;
  isAnimated: boolean;
  onToggleAnimated: () => void;
  isAmbiencePlaying: boolean;
  onToggleAmbience: () => void;
}

export const ChatLocationPickerModal: React.FC<ChatLocationPickerModalProps> = ({
  isOpen,
  onClose,
  currentLocationId,
  onSelectLocation,
  character,
  isAnimated,
  onToggleAnimated,
  isAmbiencePlaying,
  onToggleAmbience,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (!isOpen) return null;

  const defaultLocId = character ? getDefaultLocationForCharacter(character) : 'destroyed_city';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-zinc-700/80 bg-zinc-950/95 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/20 border border-red-500/40 text-red-400">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black uppercase text-white tracking-wide">
                {isEn ? 'Combat Warzone & Location' : 'Локация & Поле боя чата'}
              </h3>
              <p className="text-xs text-zinc-400">
                {isEn
                  ? 'Dynamic animated background changes based on the combat sector'
                  : 'Динамический анимированный фон меняется под выбранное место действия'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action Toggles Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:px-5 bg-zinc-900/40 border-b border-zinc-800/80 text-xs">
          <div className="flex items-center gap-2">
            {/* Animation Toggle */}
            <button
              onClick={onToggleAnimated}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition active:scale-95 ${
                isAnimated
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-400'
              }`}
              title={isEn ? 'Toggle background dynamic animations' : 'Переключить анимации фона'}
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isAnimated ? (isEn ? 'FX: Active' : 'Анимации: Вкл') : (isEn ? 'FX: Static' : 'Анимации: Выкл')}</span>
            </button>

            {/* Ambient Sound Toggle */}
            <button
              onClick={onToggleAmbience}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition active:scale-95 ${
                isAmbiencePlaying
                  ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-400'
              }`}
              title={isEn ? 'Toggle subtle atmospheric ambient soundscape' : 'Переключить фоновый звук окружения'}
            >
              {isAmbiencePlaying ? (
                <Volume2 className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
              )}
              <span>{isAmbiencePlaying ? (isEn ? 'Ambience: ON' : 'Звук: Вкл') : (isEn ? 'Ambience: OFF' : 'Звук: Выкл')}</span>
            </button>
          </div>

          {/* Reset to Canonical Default */}
          {character && currentLocationId !== defaultLocId && (
            <button
              onClick={() => onSelectLocation(defaultLocId)}
              className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-bold transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isEn ? 'Character Default' : 'По умолчанию для персонажа'}</span>
            </button>
          )}
        </div>

        {/* Locations List Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-2.5 max-h-[60vh] no-scrollbar">
          {CHAT_LOCATIONS.map((loc) => {
            const isSelected = loc.id === currentLocationId;
            const isDefault = character && loc.id === defaultLocId;

            return (
              <div
                key={loc.id}
                onClick={() => {
                  onSelectLocation(loc.id);
                  onClose();
                }}
                className={`group relative flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer select-none active:scale-[0.99] ${
                  isSelected
                    ? 'border-white bg-zinc-900 shadow-[0_0_25px_rgba(255,255,255,0.15)] ring-1 ring-white/40'
                    : 'border-zinc-800/80 bg-zinc-950/70 hover:border-zinc-700 hover:bg-zinc-900/60'
                }`}
              >
                {/* Location Icon Avatar */}
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-2xl shadow-inner transition group-hover:scale-110"
                  style={{
                    backgroundColor: `${loc.accentColor}18`,
                    borderColor: `${loc.accentColor}50`,
                  }}
                >
                  {loc.icon}
                </div>

                {/* Location Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="text-sm sm:text-base font-black text-white group-hover:text-cyan-300 transition">
                      {isEn ? loc.nameEn : loc.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${loc.badgeBg} ${loc.badgeBorder}`}
                    >
                      {isEn ? loc.tagEn : loc.tag}
                    </span>
                    {isDefault && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[9px] font-mono font-bold">
                        {isEn ? '⭐ HERO LORE' : '⭐ КАНОН ГЕРОЯ'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                    {isEn ? loc.descEn : loc.desc}
                  </p>
                </div>

                {/* Selection Checkmark Indicator */}
                <div className="shrink-0 pt-1">
                  {isSelected ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black font-black shadow-md">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="h-6 w-6 rounded-full border border-zinc-700 group-hover:border-zinc-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-zinc-800/80 bg-zinc-900/60 flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" />
            <span>
              {isEn
                ? 'Location auto-syncs when switching characters'
                : 'Локация синхронизируется при смене персонажа'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white text-black font-bold hover:bg-zinc-200 transition"
          >
            {isEn ? 'Done' : 'Готово'}
          </button>
        </div>
      </div>
    </div>
  );
};
