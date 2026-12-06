import React from 'react';
import { ArrowLeft, Construction } from 'lucide-react';

interface EmptySectionViewProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
}

export const EmptySectionView: React.FC<EmptySectionViewProps> = ({
  title,
  subtitle = 'Пока что здесь пусто',
  onBack,
}) => {
  return (
    <div
      id="empty-section-view"
      className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center"
    >
      {/* Top back button */}
      <div className="w-full max-w-xl mb-8 flex justify-start">
        <button
          id="btn-back-to-menu"
          onClick={onBack}
          className="group flex items-center gap-2 rounded-xl border border-white/20 bg-black/60 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-black/80 active:scale-95 shadow-lg"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Назад в меню</span>
        </button>
      </div>

      {/* Main empty container */}
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-black/60 p-8 sm:p-12 backdrop-blur-xl shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-zinc-400">
          <Construction className="h-8 w-8 animate-pulse text-zinc-400" />
        </div>

        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-wider text-white">
          {title}
        </h1>

        <p className="mt-3 text-sm sm:text-base text-zinc-400">
          {subtitle}
        </p>

        <div className="mt-8 pt-6 border-t border-white/10">
          <button
            onClick={onBack}
            className="rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-xs uppercase font-bold tracking-wider text-zinc-200 transition hover:bg-white/20 hover:text-white"
          >
            Вернуться в главное меню
          </button>
        </div>
      </div>
    </div>
  );
};
