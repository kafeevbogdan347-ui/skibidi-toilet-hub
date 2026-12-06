import React, { useState } from 'react';
import {
  ArrowLeft,
  Construction,
  Sparkles,
  Bell,
  CheckCircle,
  MessageSquare,
  Film,
  Flame,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { SectionInfo, SectionId } from '../types';
import { SECTIONS } from '../data/sections';

interface UnderDevelopmentViewProps {
  section: SectionInfo;
  onBack: () => void;
  onSelectSection: (id: SectionId) => void;
}

export const UnderDevelopmentView: React.FC<UnderDevelopmentViewProps> = ({
  section,
  onBack,
  onSelectSection,
}) => {
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Icon mapping
  const renderIcon = () => {
    switch (section.iconName) {
      case 'MessageSquare':
        return <MessageSquare className="h-8 w-8 text-blue-400" />;
      case 'Film':
        return <Film className="h-8 w-8 text-cyan-400" />;
      case 'Sparkles':
        return <Sparkles className="h-8 w-8 text-amber-400" />;
      case 'Flame':
        return <Flame className="h-8 w-8 text-rose-400" />;
      default:
        return <Construction className="h-8 w-8 text-amber-400" />;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      {/* Back button */}
      <button
        id="btn-back-to-menu"
        onClick={onBack}
        className="group mb-8 inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-2 text-sm font-semibold text-zinc-300 backdrop-blur transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        <span>Назад в главное меню</span>
      </button>

      {/* Main card */}
      <div
        id={`view-under-development-${section.id}`}
        className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/90 shadow-2xl p-6 sm:p-10 backdrop-blur-xl"
      >
        {/* Ambient background glow */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />

        {/* Development badge banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-950 border border-zinc-800 shadow-inner">
              {renderIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-black text-white sm:text-3xl">
                  {section.title}
                </h1>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{section.shortDesc}</p>
            </div>
          </div>

          {/* Prominent UNDER DEVELOPMENT status badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
            <Construction className="h-4 w-4 text-amber-400 animate-bounce" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Раздел в разработке
            </span>
          </div>
        </div>

        {/* Empty state content area */}
        <div className="my-8 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-amber-400 shadow-inner mb-4">
            <Clock className="h-8 w-8 text-amber-400" />
          </div>

          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Раздел находится в активной разработке
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-400 leading-relaxed">
            Пока что этот раздел пуст, как и запланировано на этапе раннего доступа.
            Инженеры Альянса уже готовят серверные мощности и контент!
          </p>

          {/* What will be here preview */}
          <div className="mx-auto mt-6 max-w-xl text-left rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Что появится здесь после релиза:</span>
            </div>
            <ul className="space-y-2 text-sm text-zinc-300">
              {section.previewFeatures.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span className="leading-tight">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive notification toggle */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              id="btn-subscribe-notification"
              onClick={() => setIsSubscribed((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition shadow-lg ${
                isSubscribed
                  ? 'border border-emerald-500/50 bg-emerald-950/40 text-emerald-300 shadow-emerald-500/10'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-zinc-950 shadow-cyan-500/20 hover:brightness-110 active:scale-95'
              }`}
            >
              {isSubscribed ? (
                <>
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>Уведомление включено ✓</span>
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4" />
                  <span>Уведомить меня при открытии</span>
                </>
              )}
            </button>

            <button
              id="btn-back-secondary"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-700 hover:text-white"
            >
              Вернуться в меню
            </button>
          </div>
        </div>

        {/* Other sections switcher */}
        <div className="border-t border-zinc-800 pt-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 block mb-3">
            Перейти к другим разделам:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SECTIONS.map((sec) => {
              const isCurrent = sec.id === section.id;
              return (
                <button
                  key={sec.id}
                  id={`btn-nav-switch-${sec.id}`}
                  disabled={isCurrent}
                  onClick={() => onSelectSection(sec.id)}
                  className={`flex flex-col items-center justify-center rounded-xl p-3 text-center border transition ${
                    isCurrent
                      ? 'border-cyan-500/50 bg-cyan-950/30 text-cyan-300'
                      : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold leading-tight line-clamp-1">
                    {sec.title}
                  </span>
                  <span className="mt-1 text-[10px] text-amber-400/80 font-medium">
                    В разработке
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
