/**
 * Фирменный экран загрузки для «ленивых» разделов (v2.0).
 * Появляется с задержкой 180 мс: при быстрой загрузке игрок не увидит
 * раздражающего мигания спиннера, а при медленной — получит понятный статус.
 */

import React, { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ScreenLoaderProps {
  label?: string;
}

export const ScreenLoader: React.FC<ScreenLoaderProps> = ({ label }) => {
  const { language } = useLanguage();
  const isRu = language === 'ru';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 180);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return <div className="min-h-screen" aria-hidden="true" />;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full flex-col items-center justify-center gap-6 px-6"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 rounded-2xl border border-red-500/30" />
        <span className="sk-animate-scan absolute inset-0 rounded-2xl border-t-2 border-red-500" />
        <Radio className="h-8 w-8 animate-pulse text-red-500" aria-hidden="true" />
      </div>

      <div className="text-center">
        <p className="font-mono text-[11px] font-black uppercase tracking-[0.3em] text-red-500">
          {isRu ? 'Установка связи' : 'Establishing link'}
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          {label ?? (isRu ? 'Загрузка тактического модуля…' : 'Loading tactical module…')}
        </p>
      </div>

      {/* Индикатор прогресса (индетерминированный) */}
      <div className="h-1 w-48 overflow-hidden rounded-full bg-zinc-800">
        <div className="sk-animate-indeterminate h-full w-1/3 rounded-full bg-gradient-to-r from-red-600 via-red-400 to-cyan-400" />
      </div>
    </div>
  );
};
