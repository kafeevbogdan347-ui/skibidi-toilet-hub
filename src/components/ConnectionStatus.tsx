/**
 * Индикатор связи (v2.0).
 * Важно для этого приложения: почти каждый раздел (чат, допрос, рация, звонки)
 * ходит в Gemini через /api. Раньше при пропаже сети игрок видел только
 * загадочные «запасные» реплики персонажей и думал, что приложение сломалось.
 */

import React, { useEffect, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export const ConnectionStatus: React.FC = () => {
  const { language } = useLanguage();
  const { push } = useToast();
  const isRu = language === 'ru';

  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const wasOffline = useRef(false);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      if (wasOffline.current) {
        wasOffline.current = false;
        push({
          kind: 'success',
          title: isRu ? 'Связь восстановлена' : 'Link restored',
          description: isRu ? 'Канал с базой снова активен.' : 'Channel with HQ is active again.',
        });
      }
    };
    const handleOffline = () => {
      setOnline(false);
      wasOffline.current = true;
      push({
        kind: 'offline',
        title: isRu ? 'Нет сети' : 'No connection',
        description: isRu
          ? 'Каталог и серии работают, ИИ-ответы временно недоступны.'
          : 'Catalog and episodes still work, AI replies are paused.',
        durationMs: 6000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isRu, push]);

  if (online) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-500/40 bg-zinc-950/95 px-4 py-2 shadow-2xl backdrop-blur-xl sm:bottom-6"
    >
      <WifiOff className="h-3.5 w-3.5 animate-pulse text-amber-400" aria-hidden="true" />
      <span className="font-mono text-[10px] font-black uppercase tracking-widest text-amber-300">
        {isRu ? 'Офлайн-режим' : 'Offline mode'}
      </span>
    </div>
  );
};
