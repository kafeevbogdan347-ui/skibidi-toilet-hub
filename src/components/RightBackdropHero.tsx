import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, Zap, Radio, Shield, Heart } from 'lucide-react';
import { ambientAudio } from '../utils/ambientAudio';

export type BackdropTheme = 'speakerwoman' | 'titancameraman' | 'titantvman' | 'gman';

interface RightBackdropHeroProps {
  onPulse?: () => void;
}

export const RightBackdropHero: React.FC<RightBackdropHeroProps> = () => {
  const [selectedTheme, setSelectedTheme] = useState<BackdropTheme>('speakerwoman');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isPulsing, setIsPulsing] = useState<boolean>(false);

  const toggleMusic = () => {
    const playing = ambientAudio.toggle();
    setIsAudioPlaying(playing);
  };

  const triggerManualBass = () => {
    ambientAudio.triggerBassKick();
    setIsPulsing(true);
    setTimeout(() => setIsPulsing(false), 600);
  };

  // Periodic subtle pulse simulation for the speaker
  useEffect(() => {
    const interval = setInterval(() => {
      setIsPulsing((prev) => !prev);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const themeConfig = {
    speakerwoman: {
      name: 'Спикервумен',
      role: 'Элитный агент Альянса • Твоя напарница',
      quote: '*тихо пульсирует басами, поправила галстук* Прикрою твою спину в любом бою... Рада видеть тебя в штабе!',
      quoteSub: 'Любимый трек: Tears for Fears — «Everybody Wants to Rule the World»',
      coreColor: 'from-rose-500 via-red-600 to-red-700',
      glowColor: 'shadow-[0_0_60px_rgba(239,68,68,0.45)]',
      borderGlow: 'border-red-500/40',
      tagColor: 'bg-red-950/60 text-red-300 border-red-500/30',
      icon: '🔊',
      status: 'Боевая готовность 100% • Режим любви активен',
    },
    titancameraman: {
      name: 'Титан Камерамен',
      role: 'Флагман Альянса • Защитник городов',
      quote: '*навёл фотонную пушку и показал палец вверх* Враг не пройдёт. Ядро заряжено на максимум.',
      quoteSub: 'Модернизация: Плазменный щит и огнемётное орудие',
      coreColor: 'from-cyan-400 via-blue-500 to-blue-700',
      glowColor: 'shadow-[0_0_60px_rgba(6,182,212,0.45)]',
      borderGlow: 'border-cyan-500/40',
      tagColor: 'bg-cyan-950/60 text-cyan-300 border-cyan-500/30',
      icon: '📷',
      status: 'Системы наведения: Калиброваны',
    },
    titantvman: {
      name: 'Титан ТВ Мэн',
      role: 'Спецагент темной материи • Экраны THX',
      quote: '*[ ЗВУК ТЕЛЕПОРТАЦИИ ] Экран светится фиолетовым: >:)* Ни один Скибидист не спасётся от гипноза.',
      quoteSub: 'Способность: Оранжевый и фиолетовый парализующий спектр',
      coreColor: 'from-fuchsia-400 via-purple-600 to-indigo-800',
      glowColor: 'shadow-[0_0_60px_rgba(168,85,247,0.45)]',
      borderGlow: 'border-purple-500/40',
      tagColor: 'bg-purple-950/60 text-purple-300 border-purple-500/30',
      icon: '📺',
      status: 'Телепортационные катушки: Стабильны',
    },
    gman: {
      name: 'G-Man Туалет',
      role: 'Лидер Скибидистов • 6 лазерных пушек',
      quote: '*Skibidi dop dop dop yes yes!* Готовьтесь, Альянс, следующая волна будет беспощадной...',
      quoteSub: 'Оснащение: Лазерные турели Mk-4 и бронированный шлем',
      coreColor: 'from-amber-400 via-orange-500 to-yellow-600',
      glowColor: 'shadow-[0_0_60px_rgba(245,158,11,0.45)]',
      borderGlow: 'border-amber-500/40',
      tagColor: 'bg-amber-950/60 text-amber-300 border-amber-500/30',
      icon: '🚽',
      status: 'Уровень угрозы: Критический',
    },
  };

  const current = themeConfig[selectedTheme];

  return (
    <div
      id="right-backdrop-hero-container"
      className="relative flex h-full min-h-[540px] flex-col justify-between overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-6 sm:p-8 shadow-2xl transition-all duration-500"
    >
      {/* Dynamic Cyber Grid & Scanline Background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:28px_28px]" />
      
      {/* Radial ambient glow matching theme */}
      <div
        className={`pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full blur-3xl opacity-40 transition-colors duration-700 ${
          selectedTheme === 'speakerwoman'
            ? 'bg-red-600'
            : selectedTheme === 'titancameraman'
            ? 'bg-cyan-500'
            : selectedTheme === 'titantvman'
            ? 'bg-purple-600'
            : 'bg-amber-500'
        }`}
      />

      {/* Top Bar inside Backdrop: Theme switcher & Audio atmosphere toggle */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        {/* Character switcher pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl bg-zinc-950/90 p-1 border border-zinc-800/90">
          {(['speakerwoman', 'titancameraman', 'titantvman', 'gman'] as BackdropTheme[]).map((theme) => (
            <button
              key={theme}
              id={`btn-theme-${theme}`}
              onClick={() => setSelectedTheme(theme)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                selectedTheme === theme
                  ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>{themeConfig[theme].icon}</span>
              <span className="hidden sm:inline-block">{themeConfig[theme].name}</span>
            </button>
          ))}
        </div>

        {/* Ambient music toggle */}
        <button
          id="btn-toggle-ambient-audio"
          onClick={toggleMusic}
          className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
            isAudioPlaying
              ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
              : 'border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
          }`}
          title="Включить/выключить фоновый синти-поп эмбиент Альянса"
        >
          {isAudioPlaying ? (
            <>
              <Volume2 className="h-4 w-4 animate-pulse text-emerald-400" />
              <span>Эмбиент ON</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-zinc-500" />
              <span>Эмбиент OFF</span>
            </>
          )}
        </button>
      </div>

      {/* Center Stage: Interactive Speakerwoman / Character Graphic Art */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6 text-center">
        {/* HUD Target frame and Speaker cone visual */}
        <div className="relative flex items-center justify-center">
          {/* Animated concentric soundwave rings */}
          <div
            className={`absolute h-64 w-64 rounded-full border border-red-500/20 transition-all duration-700 ${
              isPulsing ? 'scale-110 opacity-70' : 'scale-95 opacity-20'
            }`}
          />
          <div
            className={`absolute h-80 w-80 rounded-full border border-dashed border-red-500/10 transition-all duration-1000 ${
              isPulsing ? 'scale-105 opacity-40 rotate-12' : 'scale-100 opacity-10 rotate-0'
            }`}
          />

          {/* Central Main Audio Speaker Body */}
          <div
            onClick={triggerManualBass}
            id="speaker-interactive-core"
            className={`group relative flex h-48 w-48 sm:h-56 sm:w-56 cursor-pointer items-center justify-center rounded-3xl border-2 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black p-4 transition-all duration-300 ${
              current.borderGlow
            } ${current.glowColor} ${
              isPulsing ? 'scale-105 ring-4 ring-red-500/30' : 'scale-100 hover:scale-[1.02]'
            }`}
            title="Нажмите, чтобы выдать звуковой импульс басов!"
          >
            {/* Outer Speaker Bezel */}
            <div className="absolute inset-2 rounded-2xl border border-zinc-700/60 bg-zinc-950 flex items-center justify-center overflow-hidden">
              {/* Mesh texture lines */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#000000_90%)]" />

              {/* Speaker Subwoofer Sub-Cone (pulsing core) */}
              <div
                className={`relative flex h-32 w-32 sm:h-36 sm:w-36 items-center justify-center rounded-full border-4 border-zinc-800 bg-gradient-to-tr ${
                  current.coreColor
                } shadow-2xl transition-transform duration-200 ${
                  isPulsing ? 'scale-110 brightness-125' : 'scale-95'
                }`}
              >
                {/* Center Dust Cap */}
                <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-zinc-900/60 bg-zinc-950 shadow-inner">
                  {selectedTheme === 'speakerwoman' ? (
                    <div className="relative flex items-center justify-center">
                      <Heart className="h-6 w-6 text-red-400 fill-red-500 animate-pulse" />
                      <span className="absolute -top-6 text-[10px] uppercase font-mono tracking-tighter text-red-300">
                        BASS
                      </span>
                    </div>
                  ) : (
                    <span className="text-xl sm:text-2xl">{current.icon}</span>
                  )}
                </div>

                {/* Concentric woofer ridges */}
                <div className="pointer-events-none absolute inset-2 rounded-full border border-white/20 opacity-50" />
                <div className="pointer-events-none absolute inset-4 rounded-full border border-black/30" />
              </div>

              {/* Headphones representation for Speakerwoman */}
              {selectedTheme === 'speakerwoman' && (
                <>
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 h-16 w-3 rounded-r-md bg-zinc-800 border-r border-red-500/40 shadow" />
                  <div className="absolute -right-1 top-1/2 -translate-y-1/2 h-16 w-3 rounded-l-md bg-zinc-800 border-l border-red-500/40 shadow" />
                </>
              )}
            </div>

            {/* Click to pulse hint badge */}
            <div className="absolute -bottom-3 rounded-full border border-red-500/40 bg-zinc-950 px-3 py-0.5 text-[10px] font-bold text-red-300 shadow-md">
              Нажми: Удар басов ⚡
            </div>
          </div>
        </div>

        {/* Audio Visualizer Frequency Bars */}
        <div className="mt-8 flex items-center justify-center gap-1.5 h-10">
          {[40, 75, 55, 90, 100, 70, 85, 45, 95, 60, 80, 50, 65, 88].map((h, i) => (
            <div
              key={i}
              className={`w-1 sm:w-1.5 rounded-full transition-all duration-300 ${
                selectedTheme === 'speakerwoman'
                  ? 'bg-gradient-to-t from-red-600 to-rose-400'
                  : selectedTheme === 'titancameraman'
                  ? 'bg-gradient-to-t from-blue-600 to-cyan-400'
                  : selectedTheme === 'titantvman'
                  ? 'bg-gradient-to-t from-purple-600 to-fuchsia-400'
                  : 'bg-gradient-to-t from-orange-600 to-amber-400'
              }`}
              style={{
                height: isPulsing
                  ? `${Math.min(100, h * 1.2)}%`
                  : `${Math.max(20, (h * ((i % 3) + 1)) / 3.5)}%`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom Area: Character Lore, Quotes & Tactical Telemetry */}
      <div className="relative z-10 space-y-3 border-t border-zinc-800/80 pt-4">
        {/* Identity & Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black text-white sm:text-xl">
                {current.name}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${current.tagColor}`}
              >
                {current.role}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">{current.status}</p>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
            <Radio className="h-3.5 w-3.5 text-red-400 animate-pulse" />
            <span>Штаб Альянса • Канал #88</span>
          </div>
        </div>

        {/* Character Quote Box */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/70 p-3.5 text-left backdrop-blur">
          <p className="text-xs sm:text-sm text-zinc-200 italic leading-relaxed">
            «{current.quote}»
          </p>
          <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400 border-t border-zinc-800/60 pt-1.5">
            <span>{current.quoteSub}</span>
            <span className="text-zinc-500">Вселенная Skibidi Toilet</span>
          </div>
        </div>
      </div>
    </div>
  );
};
