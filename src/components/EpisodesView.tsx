import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Film,
  Play,
  Search,
  Users,
  ExternalLink,
  X,
  Settings,
} from 'lucide-react';
import { EPISODES, EPISODE_SAGAS } from '../data/episodes';
import { EpisodeInfo, CharacterInfo } from '../types';
import { CHARACTERS } from '../data/characters';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { getLocalizedCharacterName } from '../i18n/characterLocalization';

interface EpisodesViewProps {
  onBack: () => void;
  onSelectCharacter?: (character: CharacterInfo) => void;
}

export const EpisodesView: React.FC<EpisodesViewProps> = ({ onBack, onSelectCharacter }) => {
  const { language } = useLanguage();
  const { openSettings } = useSettings();
  const isEn = language === 'en';

  const [selectedSaga, setSelectedSaga] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeEpisode, setActiveEpisode] = useState<EpisodeInfo | null>(null);

  const filteredEpisodes = useMemo(() => {
    return EPISODES.filter((ep) => {
      const matchesSaga = selectedSaga === 'all' || ep.sagaId === selectedSaga;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesSaga;

      const numMatch = q.replace(/[^\d]/g, '');
      if (numMatch && ep.id.toString() === numMatch) {
        return true;
      }

      const matchesText =
        ep.title.toLowerCase().includes(q) ||
        (ep.titleEn && ep.titleEn.toLowerCase().includes(q)) ||
        ep.description.toLowerCase().includes(q) ||
        (ep.descriptionEn && ep.descriptionEn.toLowerCase().includes(q)) ||
        ep.saga.toLowerCase().includes(q) ||
        (ep.sagaEn && ep.sagaEn.toLowerCase().includes(q)) ||
        ep.featuredCharacters.some((char) => char.toLowerCase().includes(q)) ||
        ep.keyEvents.some((ev) => ev.toLowerCase().includes(q)) ||
        (ep.keyEventsEn && ep.keyEventsEn.some((ev) => ev.toLowerCase().includes(q)));

      return matchesSaga && matchesText;
    });
  }, [selectedSaga, searchQuery]);

  // Find character object if user wants to chat with a character from the episode
  const getFeaturedCharLabel = (charName: string) => {
    if (!isEn) return charName;
    const cleanName = charName.toLowerCase();
    const found =
      CHARACTERS.find((c) => c.name.toLowerCase().includes(cleanName)) ||
      CHARACTERS.find((c) => cleanName.includes(c.name.toLowerCase().slice(0, 8)));
    if (found) {
      return getLocalizedCharacterName(found, 'en');
    }
    const map: Record<string, string> = {
      'Астро Джаггернаут': 'Astro Juggernaut',
      'Титан ТВ-Мен 2.0': 'Titan TV Man 2.0',
      'Берсеркер Мутант': 'Berserker Mutant',
      'Астро Герцогиня': 'Astro Duchess',
      'Астро Задержатель': 'Astro Detainer',
      'Титан Камерамен 2.0': 'Titan Cameraman 2.0',
      'Титан Спикермен': 'Titan Speakerman',
      'G-Man Туалет': 'G-Man Toilet',
      'Планджермен': 'Plungerman',
      'ТВ-Вумен': 'TV Woman',
      'Спикервумен': 'Speakerwoman',
      'Камеравумен': 'Camerawoman',
      'Учёный Скибидист': 'Scientist Toilet',
      'Секретный Агент': 'Secret Agent',
      'Тёмный Спикермен': 'Dark Speakerman',
    };
    return map[charName] || charName;
  };

  const handleChatWithCharacter = (charName: string) => {
    if (!onSelectCharacter) return;
    const cleanName = charName.toLowerCase();
    const found =
      CHARACTERS.find((c) => c.name.toLowerCase().includes(cleanName)) ||
      CHARACTERS.find((c) => cleanName.includes(c.name.toLowerCase().slice(0, 8))) ||
      CHARACTERS.find((c) => {
        const en = getLocalizedCharacterName(c, 'en').toLowerCase();
        return en.includes(cleanName) || cleanName.includes(en);
      });
    if (found) {
      setActiveEpisode(null);
      onSelectCharacter(found);
    }
  };

  return (
    <div
      id="episodes-container"
      className="flex flex-1 flex-col min-h-[calc(100vh-2rem)] pb-24 sm:pb-6 max-w-6xl mx-auto w-full px-2.5 sm:px-4 py-3 sm:py-4"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-zinc-700/80 bg-zinc-950/85 p-3 sm:p-4 backdrop-blur-md shadow-2xl mb-3">
        <div className="flex items-center gap-3">
          <button
            id="btn-episodes-back"
            onClick={onBack}
            className="group flex items-center gap-1.5 rounded-xl border border-white/20 bg-zinc-900/90 px-3 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-zinc-800 active:scale-95 shadow"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>{isEn ? 'Main Menu' : 'Главное меню'}</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Film className="h-5 w-5 text-cyan-400" />
              <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                {isEn ? 'DaFuq!?Boom! Series Chronicle' : 'Хроника битв DaFuq!?Boom!'}
              </h1>
              <span className="rounded-md bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 text-[11px] font-mono font-bold text-cyan-300">
                1 — 77+
              </span>
              <span className="rounded-md bg-amber-500/20 border border-amber-400/50 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                ⚡ {isEn ? 'VPN may be needed for YouTube' : 'В РФ нужен VPN для YouTube'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden sm:block">
              {isEn
                ? 'Canonical episodes, pivotal Titan battles, and the Alliance War chronicle'
                : 'Каноничные серии, ключевые битвы Титанов и история войны Альянса против Скибиди'}
            </p>
          </div>
        </div>
        {/* Settings and Total badge */}
        <div className="flex items-center gap-2">
          <button
            id="btn-episodes-settings"
            onClick={openSettings}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800 active:scale-95 shadow"
            title="Настройки / Settings"
          >
            <Settings className="h-3.5 w-3.5 text-red-400" />
            <span className="hidden sm:inline">НАСТРОЙКИ</span>
          </button>
          <div className="text-right hidden sm:block">
            <span className="text-[11px] font-mono text-zinc-400">{isEn ? 'Found: ' : 'Найдено: '}</span>
            <span className="text-xs font-bold text-cyan-400">
              {filteredEpisodes.length} {isEn ? 'episodes' : 'серий'}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Saga Filter Bar */}
      <div className="space-y-2 mb-3">
        {/* Search */}
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-400" />
          <input
            id="input-episodes-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isEn
                ? 'Search by episode number (77, 70, 50), Titans, characters, or battles...'
                : 'Поиск по номеру (77, 70, 50), Титанам, персонажам или битвам...'
            }
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/90 pl-10 pr-10 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 backdrop-blur-md focus:border-cyan-500 focus:outline-none transition shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 rounded-md p-1 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Saga Tabs Horizontal Scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {EPISODE_SAGAS.map((saga) => {
            const isSelected = selectedSaga === saga.id;
            const sagaTitle = isEn ? saga.nameEn || saga.name : saga.name;
            return (
              <button
                key={saga.id}
                onClick={() => setSelectedSaga(saga.id)}
                className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-medium transition active:scale-95 ${
                  isSelected
                    ? 'border-cyan-500 bg-cyan-950/60 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'border-zinc-800 bg-zinc-900/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{sagaTitle}</span>
                <span className="text-[10px] font-mono px-1 rounded bg-black/40 text-zinc-400">
                  {saga.episodeRange}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Episodes Grid Scrollable */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-6">
          {filteredEpisodes.map((ep) => {
            const outcomeColor =
              ep.battleOutcome === 'Альянс'
                ? 'text-cyan-300 bg-cyan-950/80 border-cyan-500/40'
                : ep.battleOutcome === 'Скибидисты'
                ? 'text-amber-300 bg-amber-950/80 border-amber-500/40'
                : ep.battleOutcome === 'Астро'
                ? 'text-red-400 bg-red-950/80 border-red-500/40'
                : 'text-purple-300 bg-purple-950/80 border-purple-500/40';

            const localizedOutcome = () => {
              if (isEn && ep.battleOutcomeEn) {
                return `🏆 ${ep.battleOutcomeEn}`;
              }
              if (!ep.battleOutcome) return null;
              if (ep.battleOutcome === 'Ловушка') return isEn ? '⚠️ Ambush' : '⚠️ Ловушка';
              if (ep.battleOutcome === 'Перемирие') return isEn ? '🤝 Truce' : '🤝 Перемирие';
              if (isEn) {
                if (ep.battleOutcome === 'Альянс') return '🏆 Alliance Victory';
                if (ep.battleOutcome === 'Скибидисты') return '🏆 Skibidi Victory';
                if (ep.battleOutcome === 'Астро') return '🏆 Astro Victory';
              }
              return `🏆 ${ep.battleOutcome}`;
            };

            const epTitle = isEn ? ep.titleEn || ep.title : ep.title;
            const epSaga = isEn ? ep.sagaEn || ep.saga : ep.saga;
            const epDesc = isEn ? ep.descriptionEn || ep.description : ep.description;
            const epEvents = isEn && ep.keyEventsEn ? ep.keyEventsEn : ep.keyEvents;

            return (
              <div
                key={ep.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950/85 p-4 backdrop-blur-md hover:border-cyan-500/60 hover:bg-zinc-900/80 transition-all shadow-lg"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600/20 text-cyan-300 font-mono font-black text-xs border border-cyan-500/40 shadow">
                        #{ep.id}
                      </span>
                      <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-mono text-zinc-400 border border-zinc-800">
                        {epSaga}
                      </span>
                    </div>
                    {ep.battleOutcome && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${outcomeColor}`}
                      >
                        {localizedOutcome()}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-sm sm:text-base font-black text-white group-hover:text-cyan-300 transition line-clamp-2 mb-1.5">
                    {epTitle}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3 mb-3">
                    {epDesc}
                  </p>

                  {/* Key Events Bulletins */}
                  <div className="space-y-1 mb-3 bg-black/40 rounded-xl p-2.5 border border-zinc-800/80">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-400 block mb-1">
                      {isEn ? 'Key highlights:' : 'Ключевые события:'}
                    </span>
                    {epEvents.map((ev, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] text-zinc-300">
                        <span className="text-cyan-400 font-bold">•</span>
                        <span className="line-clamp-1">{ev}</span>
                      </div>
                    ))}
                  </div>

                  {/* Featured Characters Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {ep.featuredCharacters.map((charName, i) => {
                      const localizedName = getFeaturedCharLabel(charName);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleChatWithCharacter(charName)}
                          title={isEn ? `Open chat with ${localizedName}` : `Чат с ${charName}`}
                          className="inline-flex items-center gap-1 rounded bg-zinc-900 border border-zinc-700/60 px-2 py-0.5 text-[10px] font-medium text-zinc-300 hover:text-white hover:border-cyan-400 transition"
                        >
                          <Users className="h-2.5 w-2.5 text-cyan-400" />
                          <span>{localizedName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Watch Button Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-xs gap-1.5 flex-wrap">
                  <span className="font-mono text-[11px] text-zinc-400">
                    ⏱️ {isEn ? 'Duration:' : 'Длина:'} {ep.duration}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={
                        ep.id === 81
                          ? `https://www.youtube.com/results?search_query=DaFuq%21%3FBoom%21+skibidi+toilet+81`
                          : `https://www.youtube.com/watch?v=${ep.youtubeId}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-xl border border-red-500/40 bg-red-950/70 px-2.5 py-1.5 font-bold text-red-200 shadow hover:bg-red-900/80 hover:border-red-400 active:scale-95 transition"
                      title={isEn ? 'Watch directly on YouTube (no embed errors)' : 'Смотреть на YouTube (без ошибок)'}
                    >
                      <ExternalLink className="h-3 w-3 text-red-400" />
                      <span>YouTube ↗</span>
                    </a>
                    <button
                      onClick={() => setActiveEpisode(ep)}
                      className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-1.5 font-bold text-white shadow hover:from-cyan-500 hover:to-blue-500 active:scale-95 transition"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{isEn ? 'Player' : 'Плеер'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredEpisodes.length === 0 && (
            <div className="col-span-full text-center py-12 border border-zinc-800 rounded-2xl bg-zinc-950/60 p-6">
              <p className="text-zinc-400 text-sm">
                {isEn
                  ? `No episodes found for "${searchQuery}".`
                  : `Серий по запросу «${searchQuery}» не найдено.`}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSaga('all');
                }}
                className="mt-3 text-xs text-cyan-400 underline font-semibold"
              >
                {isEn ? 'Reset filters' : 'Сбросить фильтры'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Video Player Modal */}
      {activeEpisode && (
        <div
          id="episode-player-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/90 backdrop-blur-md animate-fadeIn"
          onClick={() => setActiveEpisode(null)}
        >
          <div
            id="episode-player-modal-content"
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-950 p-4 sm:p-6 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              id="btn-close-episode-modal"
              onClick={() => setActiveEpisode(null)}
              className="absolute top-4 right-4 rounded-xl border border-zinc-700 bg-zinc-900 p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition z-10"
              title={isEn ? 'Close' : 'Закрыть'}
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="mb-3 pr-10">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono text-xs text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded font-bold">
                  {isEn ? `Episode #${activeEpisode.id}` : `Серия #${activeEpisode.id}`}
                </span>
                <span className="font-mono text-xs text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded">
                  {isEn ? activeEpisode.sagaEn || activeEpisode.saga : activeEpisode.saga}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  ⏱️ {isEn ? 'Duration:' : 'Длина:'} {activeEpisode.duration}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">
                {isEn ? activeEpisode.titleEn || activeEpisode.title : activeEpisode.title}
              </h2>
            </div>

            {/* Helpful Notification Banner explaining the YouTube iframe error */}
            <div className="mb-3 rounded-xl border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
              <div className="flex items-start gap-2.5">
                <span className="text-base leading-none">⚠️</span>
                <div className="flex-1">
                  <p className="font-bold text-amber-100">
                    {isEn
                      ? 'Why does YouTube show an error or "Playback restricted"?'
                      : 'Почему YouTube пишет ошибку или «Воспроизведение ограничено»?'}
                  </p>
                  <p className="mt-1 text-amber-300/90 text-[11px] leading-relaxed">
                    {isEn
                      ? 'YouTube blocks in-frame player playback inside sandboxed web environments and preview frames. Click the red button below to watch directly on the official DaFuq!?Boom! channel without errors!'
                      : 'YouTube блокирует воспроизведение некоторых видео во встроенных фреймах (sandbox iframe). Нажмите кнопку ниже, чтобы открыть официальный ролик на канале DaFuq!?Boom! без ограничений.'}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                    <a
                      href={
                        activeEpisode.id === 81
                          ? `https://www.youtube.com/results?search_query=DaFuq%21%3FBoom%21+skibidi+toilet+81`
                          : `https://www.youtube.com/watch?v=${activeEpisode.youtubeId}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 font-bold text-white shadow hover:bg-red-500 active:scale-95 transition text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{isEn ? '▶ Watch on YouTube (Official)' : '▶ Смотреть на YouTube (Официально)'}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded YouTube Player */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black shadow-inner mb-4">
              <iframe
                title={isEn ? activeEpisode.titleEn || activeEpisode.title : activeEpisode.title}
                src={`https://www.youtube.com/embed/${activeEpisode.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Episode Lore & Breakdown */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 mb-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1">
                {isEn ? 'Episode Synopsis' : 'Сюжет серии'}
              </h4>
              <p className="text-sm text-zinc-200 leading-relaxed mb-3">
                {isEn ? activeEpisode.descriptionEn || activeEpisode.description : activeEpisode.description}
              </p>

              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-1">
                {isEn ? 'Key Events & Battles:' : 'Ключевые события и битвы:'}
              </h4>
              <ul className="space-y-1">
                {(isEn && activeEpisode.keyEventsEn ? activeEpisode.keyEventsEn : activeEpisode.keyEvents).map((ev, i) => (
                  <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{ev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-zinc-800">
              <a
                href={`https://www.youtube.com/watch?v=${activeEpisode.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
              >
                <span>{isEn ? 'Watch on YouTube DaFuq!?Boom!' : 'Открыть на YouTube DaFuq!?Boom!'}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveEpisode(null)}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800 transition"
                >
                  {isEn ? 'Close' : 'Закрыть'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
