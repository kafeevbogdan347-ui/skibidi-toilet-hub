import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Radio,
  Terminal,
  ChevronRight,
  Shield,
  Search,
  Users,
  Camera,
  Volume2,
  Tv,
  Skull,
  Compass,
  UserCheck,
  Zap,
  BookOpen,
  X,
  MessageSquare,
  Sparkles,
  Phone,
  AlertTriangle,
  Film,
  HelpCircle,
  Tag,
  Settings,
  Star,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo, FactionId, CharacterCategory, WikiCategoryTag } from '../types';
import { WIKI_CATEGORY_LIST, matchesWikiTag } from '../data/wikiCategories';
import {
  playCharacterVoiceLine,
  stopSpeaking,
  getCanonicalVoiceLine,
  unlockAudioAndVoices,
} from '../utils/callAudio';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../hooks/useFavorites';
import { useDailyRewards } from '../hooks/useDailyRewards';
import {
  getLocalizedCharacterName,
  getLocalizedRole,
  getLocalizedFactionName,
  getLocalizedCategoryName,
  getLocalizedBadge,
  getLocalizedAbilities,
  getLocalizedLore,
  getLocalizedStatus,
} from '../i18n/characterLocalization';

interface CharacterSelectViewProps {
  onSelectCharacter: (character: CharacterInfo) => void;
  onBackToMenu: () => void;
  onCallCharacter?: (character: CharacterInfo) => void;
  onOpenWhatsNew?: () => void;
  initialQuery?: string;
  initialOnlyFavorites?: boolean;
}

const NEW_LETTER_E_IDS = [
  'executor_speakerman',
  'energy_speaker_ship',
  'eli_vance_skibidi_toilet',
  'explosive_barrel_skibidi_toilet',
  'egg_skibidi_toilet',
  'engineer_skibidi_toilet',
  'emp_blaster_cameraman',
  'elderly_skibidi_toilet',
  'engineercameraman',
];

export const CharacterSelectView: React.FC<CharacterSelectViewProps> = ({
  onSelectCharacter,
  onBackToMenu,
  onCallCharacter,
  onOpenWhatsNew,
  initialQuery = '',
  initialOnlyFavorites = false,
}) => {
  const { language, t } = useLanguage();
  const { openSettings } = useSettings();
  const { isFavorite, toggleFavorite, favoritesCount } = useFavorites();
  const { getEquippedSkinForCharacter } = useDailyRewards();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedFaction, setSelectedFaction] = useState<FactionId>('all');
  const [selectedCategory, setSelectedCategory] = useState<CharacterCategory>('all');
  const [selectedWikiTag, setSelectedWikiTag] = useState<WikiCategoryTag>('all');
  const [isNewOnly, setIsNewOnly] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(initialOnlyFavorites);
  const [dossierCharacter, setDossierCharacter] = useState<CharacterInfo | null>(null);
  const [playingVoiceCharId, setPlayingVoiceCharId] = useState<string | null>(null);

  const handleToggleVoicePreview = (char: CharacterInfo) => {
    if (playingVoiceCharId === char.id) {
      stopSpeaking();
      setPlayingVoiceCharId(null);
      return;
    }
    stopSpeaking();
    unlockAudioAndVoices();
    setPlayingVoiceCharId(char.id);
    playCharacterVoiceLine(
      char,
      undefined,
      language,
      () => setPlayingVoiceCharId(char.id),
      () => setPlayingVoiceCharId(null)
    );
  };

  const factionTabs: Array<{ id: FactionId; label: string; icon: React.ReactNode; count: number }> = [
    {
      id: 'all',
      label: t.factions.all,
      icon: <Users className="h-3.5 w-3.5" />,
      count: CHARACTERS.length,
    },
    {
      id: 'cameramen',
      label: t.factions.cameramen,
      icon: <Camera className="h-3.5 w-3.5 text-blue-400" />,
      count: CHARACTERS.filter((c) => c.faction === 'cameramen').length,
    },
    {
      id: 'speakermen',
      label: t.factions.speakermen,
      icon: <Volume2 className="h-3.5 w-3.5 text-rose-400" />,
      count: CHARACTERS.filter((c) => c.faction === 'speakermen').length,
    },
    {
      id: 'tvmen',
      label: t.factions.tvmen,
      icon: <Tv className="h-3.5 w-3.5 text-purple-400" />,
      count: CHARACTERS.filter((c) => c.faction === 'tvmen').length,
    },
    {
      id: 'skibidi',
      label: t.factions.skibidi,
      icon: <Skull className="h-3.5 w-3.5 text-yellow-400" />,
      count: CHARACTERS.filter((c) => c.faction === 'skibidi').length,
    },
    {
      id: 'astro',
      label: t.factions.astro,
      icon: <Compass className="h-3.5 w-3.5 text-red-500" />,
      count: CHARACTERS.filter((c) => c.faction === 'astro').length,
    },
    {
      id: 'neutral',
      label: t.factions.neutral,
      icon: <UserCheck className="h-3.5 w-3.5 text-emerald-400" />,
      count: CHARACTERS.filter((c) => c.faction === 'neutral').length,
    },
  ];

  const categoryTabs: Array<{ id: CharacterCategory; label: string }> = [
    { id: 'all', label: t.categories.all },
    { id: 'titans', label: `⚡ ${t.categories.titans}` },
    { id: 'elites', label: `⭐ ${t.categories.elites}` },
    { id: 'infantry', label: `🪖 ${t.categories.infantry}` },
    { id: 'vehicles', label: `🚜 ${t.categories.vehicles}` },
    { id: 'mutants', label: `🪓 ${t.categories.mutants}` },
    { id: 'bosses', label: `💥 ${t.categories.bosses}` },
    { id: 'special', label: `🔮 ${t.categories.special}` },
    { id: 'neutral', label: `👤 ${t.categories.neutral}` },
  ];

  const filteredCharacters = useMemo(() => {
    return CHARACTERS.filter((char) => {
      if (onlyFavorites && !isFavorite(char.id)) return false;
      if (isNewOnly && !NEW_LETTER_E_IDS.includes(char.id)) return false;

      const matchesFaction = selectedFaction === 'all' || char.faction === selectedFaction;
      const matchesCategory =
        selectedCategory === 'all' || (char.category && char.category === selectedCategory);
      const matchesWiki = matchesWikiTag(char, selectedWikiTag);

      if (!matchesFaction || !matchesCategory || !matchesWiki) return false;

      const query = searchQuery.trim().toLowerCase();
      if (!query) return true;

      // Match number like "4" or "[4]"
      const numMatch = query.replace(/[^\d]/g, '');
      if (numMatch && char.indexNumber.toString() === numMatch) {
        return true;
      }

      const nameEn = (char as any).nameEn || char.name;
      const roleEn = (char as any).roleEn || char.role;
      const statusEn = (char as any).statusEn || char.status;

      const matchesText =
        char.name.toLowerCase().includes(query) ||
        nameEn.toLowerCase().includes(query) ||
        char.role.toLowerCase().includes(query) ||
        roleEn.toLowerCase().includes(query) ||
        char.status.toLowerCase().includes(query) ||
        statusEn.toLowerCase().includes(query) ||
        char.factionName.toLowerCase().includes(query) ||
        (char.categoryName && char.categoryName.toLowerCase().includes(query)) ||
        (char.lore && char.lore.toLowerCase().includes(query)) ||
        (char.abilities && char.abilities.some((ab) => ab.toLowerCase().includes(query))) ||
        (char.abilitiesEn && char.abilitiesEn.some((ab) => ab.toLowerCase().includes(query))) ||
        (char.aliases && char.aliases.some((al) => al.toLowerCase().includes(query)));

      return matchesText;
    });
  }, [searchQuery, selectedFaction, selectedCategory, selectedWikiTag, isNewOnly, onlyFavorites, isFavorite]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredCharacters.length > 0) {
      onSelectCharacter(filteredCharacters[0]);
    }
  };

  return (
    <div
      id="character-select-container"
      className="flex flex-1 flex-col items-center justify-start px-3 sm:px-4 py-6 max-w-5xl mx-auto w-full min-h-[90vh]"
    >
      {/* Top Bar with Back Button & Terminal Status */}
      <div className="w-full flex items-center justify-between mb-5 flex-wrap gap-2">
        <button
          id="btn-back-to-main"
          onClick={onBackToMenu}
          className="group flex items-center gap-2 rounded-xl border border-white/20 bg-black/60 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-black/80 active:scale-95 shadow-lg"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>{t.backToMenu}</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
          {onOpenWhatsNew && (
            <button
              id="btn-characters-open-whats-new"
              onClick={onOpenWhatsNew}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-900/80 hover:text-white active:scale-95 shadow cursor-pointer"
              title={language === 'ru' ? 'Что нового и что добавлено' : "What's New & Added"}
            >
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">{language === 'ru' ? 'ЧТО НОВОГО • v3.6' : "WHAT'S NEW"}</span>
              <span className="sm:hidden">NEW</span>
            </button>
          )}

          <button
            id="btn-characters-open-settings"
            onClick={openSettings}
            className="flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800 active:scale-95 shadow"
            title="Настройки / Settings"
          >
            <Settings className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-400" />
            <span className="hidden sm:inline">НАСТРОЙКИ</span>
            <span className="sm:hidden">⚙️</span>
          </button>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 px-2.5 py-1.5 rounded-xl shadow">
            <Radio className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-pulse text-cyan-400 shrink-0" />
            <span>{CHARACTERS.length}</span>
          </div>
        </div>
      </div>

      {/* Main Terminal Header */}
      <div className="w-full text-center mb-3 sm:mb-5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-950/60 px-3 py-0.5 sm:px-4 sm:py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-red-300 mb-1.5 shadow-lg">
          <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-400" />
          <span>{language === 'ru' ? 'Энциклопедия Wiki' : 'Wiki Encyclopedia'}</span>
        </div>
        <h1 className="text-xl sm:text-3xl md:text-4xl font-black uppercase tracking-wider text-white">
          {language === 'ru' ? 'ПЕРСОНАЖИ ВСЕЛЕННОЙ' : 'UNIVERSE CHARACTERS'}
        </h1>
        <p className="text-[11px] sm:text-xs text-zinc-400 mt-1 max-w-xl mx-auto line-clamp-1 sm:line-clamp-none">
          {language === 'ru'
            ? 'Канонические герои и злодеи из Skibidi Toilet Wiki: выберите для диалога'
            : 'Canonical heroes and villains from Skibidi Toilet Wiki: tap to chat'}
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleQuickSubmit} className="w-full mb-3">
        <div className="flex items-center gap-2 rounded-2xl border border-zinc-700/80 bg-zinc-950/85 p-2 backdrop-blur-md shadow-xl focus-within:border-cyan-500 transition">
          <Search className="h-4 w-4 text-zinc-500 ml-3 shrink-0" />
          <input
            id="input-search-character"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          {filteredCharacters.length > 0 && searchQuery && (
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:brightness-110 active:scale-95 shadow-md shrink-0"
            >
              {language === 'ru' ? 'Выбрать' : 'Select'} [{filteredCharacters[0].indexNumber}]
            </button>
          )}
        </div>
      </form>

      {/* Faction Filter Tabs */}
      <div className="w-full flex items-center gap-2 overflow-x-auto pb-2 mb-2 no-scrollbar">
        {/* Dedicated Favorites Mode Filter Tab */}
        <button
          id="btn-filter-favorites-tab"
          onClick={() => setOnlyFavorites((prev) => !prev)}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition whitespace-nowrap active:scale-95 border cursor-pointer ${
            onlyFavorites
              ? 'bg-amber-400 text-black border-amber-300 shadow-lg shadow-amber-500/30'
              : 'bg-zinc-900/80 text-amber-300 border-amber-500/40 hover:border-amber-400 hover:bg-zinc-850'
          }`}
          title={language === 'ru' ? 'Показать только избранных персонажей' : 'Show only favorite characters'}
        >
          <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-black text-black' : 'fill-amber-400 text-amber-400'}`} />
          <span>{language === 'ru' ? 'Избранные' : 'Favorites'}</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
              onlyFavorites ? 'bg-black text-amber-300 font-bold' : 'bg-amber-950 text-amber-300 border border-amber-500/40'
            }`}
          >
            {favoritesCount}
          </span>
        </button>

        {factionTabs.map((tab) => {
          const isActive = selectedFaction === tab.id && !onlyFavorites;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setOnlyFavorites(false);
                setSelectedFaction(tab.id);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition whitespace-nowrap active:scale-95 border cursor-pointer ${
                isActive
                  ? 'bg-white text-black border-white shadow-lg'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-700/60 hover:border-zinc-500 hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  isActive ? 'bg-black text-white' : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Subfilter Pills */}
      <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
        {/* Quick Filter: What's New / What's Added (Letter E) */}
        <button
          id="btn-filter-whats-added"
          onClick={() => setIsNewOnly((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition active:scale-95 border cursor-pointer ${
            isNewOnly
              ? 'bg-emerald-500 text-black border-emerald-400 font-black shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/50 hover:border-emerald-400 hover:bg-emerald-900/60'
          }`}
        >
          <Sparkles className="h-3 w-3 text-emerald-400" />
          <span>{t.whatsNew.filterNew}</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
              isNewOnly ? 'bg-black text-white' : 'bg-emerald-800/80 text-emerald-200'
            }`}
          >
            {NEW_LETTER_E_IDS.length}
          </span>
        </button>

        {categoryTabs.map((cat) => {
          const isActive = !isNewOnly && selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setIsNewOnly(false);
                setSelectedCategory(cat.id);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition active:scale-95 border ${
                isActive
                  ? 'bg-red-600 text-white border-red-500 shadow'
                  : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-zinc-200'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Active "What's Added" Filter Alert Banner */}
      {isNewOnly && (
        <div className="w-full mb-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/60 p-3 text-left backdrop-blur-md shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 animate-pulse" />
            <div>
              <span className="text-xs font-bold text-white">
                {language === 'ru'
                  ? '⚡ Показаны 9 новых персонажей из обновления Буква «E»'
                  : '⚡ Displaying 9 newly added characters from Letter "E" Update'}
              </span>
              <p className="text-[11px] text-emerald-300/80">
                {language === 'ru'
                  ? 'Исполнитель Спикермен, Энергетический Корабль, Илай Вэнс 4x4, Яйцо Steak, BLU Инженер TF2...'
                  : 'Executor Speakerman, Energy Speaker Ship, Eli Vance 4x4, Egg Steak, BLU Engineer TF2...'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsNewOnly(false)}
            className="rounded-lg bg-emerald-900/80 border border-emerald-500/60 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:text-white hover:bg-emerald-800 transition cursor-pointer shrink-0"
          >
            {language === 'ru' ? '✕ Сбросить' : '✕ Clear'}
          </button>
        </div>
      )}

      {/* Fandom Wiki Specific Categories / Tags (Шлемы, HDVG, Балаклавы, Пилы и др.) */}
      <div className="w-full flex flex-col gap-1.5 pb-2 mb-4 bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-800/80">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-400 px-1">
          <div className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-zinc-300 font-mono uppercase tracking-wider text-[11px]">
              {t.wikiTags.title}
            </span>
          </div>
          {selectedWikiTag !== 'all' && (
            <button
              onClick={() => setSelectedWikiTag('all')}
              className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
            >
              {language === 'ru' ? '✕ Сбросить фильтр' : '✕ Reset filter'}
            </button>
          )}
        </div>
        <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedWikiTag('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition active:scale-95 border cursor-pointer ${
              selectedWikiTag === 'all'
                ? 'bg-amber-500 text-black border-amber-400 font-bold shadow'
                : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white'
            }`}
          >
            {t.wikiTags.all}
          </button>
          {WIKI_CATEGORY_LIST.map((wikiCat) => {
            const isSelected = selectedWikiTag === wikiCat.id;
            const count = CHARACTERS.filter((c) => matchesWikiTag(c, wikiCat.id)).length;
            return (
              <button
                key={wikiCat.id}
                onClick={() => setSelectedWikiTag(isSelected ? 'all' : wikiCat.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition active:scale-95 border cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-black border-amber-400 font-bold shadow-md ring-1 ring-amber-400'
                    : 'bg-zinc-900/90 text-zinc-300 border-zinc-800 hover:border-amber-500/50 hover:text-amber-300'
                }`}
                title={language === 'ru' ? wikiCat.descriptionRu : wikiCat.descriptionEn}
              >
                <span>{wikiCat.icon}</span>
                <span>{t.wikiTags[wikiCat.labelKey]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    isSelected ? 'bg-black text-amber-400 font-bold' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Character Cards Grid/List */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 pb-24 sm:pb-8">
        {filteredCharacters.map((char) => {
          const isFav = isFavorite(char.id);
          const equippedSkin = getEquippedSkinForCharacter(char.id);

          return (
            <div
              key={char.id}
              id={`btn-select-character-${char.id}`}
              role="button"
              tabIndex={0}
              onClick={() => onSelectCharacter(char)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCharacter(char);
                }
              }}
              className={`group relative flex flex-col justify-between rounded-2xl border-2 cursor-pointer ${
                equippedSkin ? equippedSkin.borderAccent : char.borderAccent
              } ${
                isFav ? 'ring-1 ring-amber-500/30' : ''
              } bg-zinc-950/85 p-4 text-left backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:bg-zinc-900/90 active:scale-[0.99] shadow-lg`}
            >
              {/* Header Info */}
              <div className="flex items-start gap-3.5 mb-2">
                {/* Number Badge & Avatar (with Equipped Skin override if active) */}
                <div className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-700 shadow-inner group-hover:scale-105 transition text-2xl">
                  {equippedSkin ? equippedSkin.avatarIcon : char.avatarIcon}
                  <div className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-800 border border-zinc-600 text-[11px] font-black font-mono text-white shadow">
                    [{char.indexNumber}]
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-base sm:text-lg font-black text-white group-hover:text-zinc-100 transition truncate">
                        {equippedSkin ? (language === 'en' ? equippedSkin.nameEn : equippedSkin.name) : getLocalizedCharacterName(char, language)}
                      </span>
                    </div>

                    {/* Favorite Toggle Button */}
                    <button
                      id={`btn-star-char-${char.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(char.id);
                      }}
                      className={`p-1.5 rounded-lg border transition active:scale-90 cursor-pointer shrink-0 ${
                        isFav
                          ? 'bg-amber-500/20 text-amber-400 border-amber-400/60 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                          : 'bg-zinc-900/70 text-zinc-500 border-zinc-700/60 hover:text-amber-300 hover:border-amber-500/40'
                      }`}
                      title={
                        isFav
                          ? language === 'ru'
                            ? 'Удалить из избранных'
                            : 'Remove from favorites'
                          : language === 'ru'
                          ? 'Добавить в избранные'
                          : 'Add to favorites'
                      }
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    {equippedSkin && (
                      <span className="rounded-md bg-purple-950/90 px-1.5 py-0.5 text-[10px] font-mono font-bold text-purple-300 border border-purple-500/50 flex items-center gap-1 shadow-sm">
                        <span>✨</span>
                        <span>{language === 'en' ? equippedSkin.badgeEn : equippedSkin.badge}</span>
                      </span>
                    )}
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300 border border-zinc-700">
                      {getLocalizedFactionName(char.faction, language)}
                    </span>
                    {char.categoryName && (
                      <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 border border-zinc-700/80">
                        {getLocalizedCategoryName(char.category, language)}
                      </span>
                    )}
                    <span className="rounded-md bg-zinc-800/80 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-zinc-400 border border-zinc-700">
                      {getLocalizedBadge(char.badge, language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status / Equipment */}
              <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2 my-1">
                — {getLocalizedStatus(char, language)}
              </p>

              {/* Abilities preview tags */}
              {char.abilities && char.abilities.length > 0 && (
                <div className="flex flex-wrap gap-1 my-1.5">
                  {getLocalizedAbilities(char.abilities, language).slice(0, 3).map((ability, aIdx) => (
                    <span
                      key={aIdx}
                      className="rounded bg-zinc-900/90 border border-zinc-700/60 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300/90 truncate max-w-[170px]"
                    >
                      ⚡ {ability}
                    </span>
                  ))}
                  {char.abilities.length > 3 && (
                    <span className="rounded bg-zinc-900/60 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                      +{char.abilities.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Bottom connect bar */}
              <div className="flex items-center justify-between pt-2 mt-2 border-t border-zinc-800/80 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDossierCharacter(char);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-400 hover:text-cyan-300 underline font-semibold transition"
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>{t.characterCard.dossier}</span>
                  </button>

                  {/* Quick Voice Preview Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleVoicePreview(char);
                    }}
                    className={`inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-lg font-bold transition shadow active:scale-95 ${
                      playingVoiceCharId === char.id
                        ? 'bg-amber-500/25 text-amber-300 border border-amber-500/60 shadow-[0_0_8px_rgba(245,158,11,0.35)]'
                        : 'text-zinc-300 hover:text-white bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/60'
                    }`}
                    title={language === 'ru' ? 'Послушать голос персонажа' : 'Listen to character voice'}
                  >
                    <Volume2
                      className={`h-2.5 w-2.5 ${
                        playingVoiceCharId === char.id ? 'animate-pulse text-amber-400' : 'text-zinc-400'
                      }`}
                    />
                    <span>
                      {playingVoiceCharId === char.id
                        ? language === 'ru'
                          ? 'Стоп'
                          : 'Stop'
                        : language === 'ru'
                        ? 'Голос'
                        : 'Voice'}
                    </span>
                  </button>

                  {onCallCharacter && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCallCharacter(char);
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300 hover:text-white bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 px-2 py-0.5 rounded-lg font-bold transition shadow"
                      title={language === 'ru' ? 'Позвонить персонажу голосом' : 'Voice call this character'}
                    >
                      <Phone className="h-2.5 w-2.5 text-emerald-400" />
                      <span>{t.characterCard.call}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 font-bold text-zinc-400 group-hover:text-white transition">
                  <span>{t.characterCard.chat}</span>
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </div>
          );
        })}

        {filteredCharacters.length === 0 && (
          <div className="col-span-full text-center py-12 border border-zinc-800 rounded-3xl bg-zinc-950/75 p-6 backdrop-blur-md">
            {onlyFavorites ? (
              <div className="max-w-md mx-auto">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-2xl">
                  ⭐
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {language === 'ru' ? 'В избранном пока нет бойцов' : 'No Favorite Characters Yet'}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 mb-4">
                  {language === 'ru'
                    ? 'Нажмите на звёздочку ⭐ на карточке любого героя, чтобы сохранить его в избранное и запускать быстрый чат из главного меню!'
                    : 'Click the star ⭐ on any hero card to add them to your favorites for instant 1-click chat dispatch from the main menu!'}
                </p>
                <button
                  onClick={() => setOnlyFavorites(false)}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400 transition cursor-pointer"
                >
                  {language === 'ru' ? 'Показать всех персонажей' : 'Browse All Characters'}
                </button>
              </div>
            ) : (
              <div>
                <p className="text-zinc-400 text-sm">
                  {language === 'ru'
                    ? `Персонажи по вашему запросу «${searchQuery}» не найдены.`
                    : `No characters found matching "${searchQuery}".`}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedFaction('all');
                    setSelectedCategory('all');
                    setOnlyFavorites(false);
                  }}
                  className="mt-3 text-xs text-cyan-400 underline font-semibold cursor-pointer"
                >
                  {language === 'ru' ? 'Сбросить фильтры' : 'Reset filters'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dossier Modal */}
      {dossierCharacter && (
        <div
          id="dossier-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn"
          onClick={() => setDossierCharacter(null)}
        >
          <div
            id="dossier-modal-content"
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-950 p-5 sm:p-6 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              id="btn-close-dossier"
              onClick={() => setDossierCharacter(null)}
              className="absolute top-4 right-4 rounded-xl border border-zinc-700 bg-zinc-900 p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-700 text-3xl shadow-inner">
                {dossierCharacter.avatarIcon}
              </div>
              <div className="flex-1 min-w-0 pr-8">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-cyan-400 bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 rounded font-bold">
                    #{dossierCharacter.indexNumber}
                  </span>
                  <span className="font-mono text-xs text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded font-bold">
                    {getLocalizedFactionName(dossierCharacter.faction, language)}
                  </span>
                  {dossierCharacter.categoryName && (
                    <span className="font-mono text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                      {getLocalizedCategoryName(dossierCharacter.category, language)}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {getLocalizedCharacterName(dossierCharacter, language)}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 font-medium">
                  {getLocalizedRole(dossierCharacter, language)}
                </p>
              </div>
            </div>

            {/* Canonical Voice Line Interactive Player */}
            <div className="my-3 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/50 via-zinc-900/70 to-emerald-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-emerald-400 mb-1">
                  <Volume2 className="h-4 w-4 animate-pulse" />
                  <span>
                    {language === 'ru'
                      ? 'Каноничный Голос & Реплика'
                      : 'Canonical Voice & Quote'}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/60 border border-emerald-600/40 text-emerald-300">
                    {dossierCharacter.faction.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-zinc-200 font-semibold italic">
                  «{getCanonicalVoiceLine(dossierCharacter, language)}»
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggleVoicePreview(dossierCharacter)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow shrink-0 active:scale-95 ${
                  playingVoiceCharId === dossierCharacter.id
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.5)]'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                <span>
                  {playingVoiceCharId === dossierCharacter.id
                    ? language === 'ru'
                      ? 'Остановить голос'
                      : 'Stop Voice'
                    : language === 'ru'
                    ? 'Озвучить реплику'
                    : 'Play Canonical Voice'}
                </span>
              </button>
            </div>

            {/* Dossier Lore Paragraph */}
            <div className="my-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 mb-2 text-xs font-bold font-mono uppercase tracking-wider text-cyan-400">
                <BookOpen className="h-4 w-4" />
                <span>
                  {language === 'ru'
                    ? 'Каноническое Досье Skibidi Toilet Wiki'
                    : 'Canonical Skibidi Toilet Wiki Dossier'}
                </span>
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {getLocalizedLore(dossierCharacter, language)}
              </p>
            </div>

            {/* Combat Abilities List */}
            {dossierCharacter.abilities && dossierCharacter.abilities.length > 0 && (
              <div className="my-4">
                <div className="flex items-center gap-2 mb-2 text-xs font-bold font-mono uppercase tracking-wider text-amber-400">
                  <Zap className="h-4 w-4" />
                  <span>
                    {language === 'ru'
                      ? `Боевые Способности и Модули (${dossierCharacter.abilities.length})`
                      : `Combat Abilities & Modules (${dossierCharacter.abilities.length})`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getLocalizedAbilities(dossierCharacter.abilities, language).map((ability, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-200"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{ability}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status / Field Equipment */}
            <div className="my-3 text-xs text-zinc-400 bg-black/40 border border-zinc-800/80 rounded-xl p-3">
              <span className="font-bold text-zinc-300">
                {language === 'ru' ? 'Полевой статус и снаряжение: ' : 'Field Status & Equipment: '}
              </span>
              <span>{getLocalizedStatus(dossierCharacter, language)}</span>
            </div>

            {/* Fandom Wiki Categories Tags */}
            <div className="my-3 rounded-xl border border-amber-900/40 bg-amber-950/20 p-3">
              <div className="flex items-center gap-1.5 mb-2 text-xs font-bold font-mono text-amber-400">
                <Tag className="h-3.5 w-3.5" />
                <span>
                  {language === 'ru'
                    ? 'Категории Fandom Wiki (Нажмите для фильтра):'
                    : 'Fandom Wiki Categories (Click to filter):'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WIKI_CATEGORY_LIST.filter((w) => matchesWikiTag(dossierCharacter, w.id)).map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setSelectedWikiTag(w.id);
                      setDossierCharacter(null);
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-xs bg-amber-950/70 hover:bg-amber-600 text-amber-200 hover:text-black px-2.5 py-1 rounded-lg border border-amber-600/50 hover:border-amber-400 transition active:scale-95 cursor-pointer shadow-sm"
                    title={language === 'ru' ? w.descriptionRu : w.descriptionEn}
                  >
                    <span>{w.icon}</span>
                    <span className="font-semibold">{t.wikiTags[w.labelKey]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aliases / Psevdonimy */}
            {dossierCharacter.aliases && dossierCharacter.aliases.length > 0 && (
              <div className="my-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
                <div className="flex items-center gap-1.5 mb-1.5 text-xs font-bold font-mono text-cyan-400">
                  <Tag className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ru' ? 'Позывные и Псевдонимы (Aliases):' : 'Callsigns & Aliases:'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {dossierCharacter.aliases.map((alias, idx) => (
                    <span
                      key={idx}
                      className="inline-block font-mono text-[11px] bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded border border-zinc-700"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Weaknesses / Vulnerabilities */}
            {dossierCharacter.weaknesses && dossierCharacter.weaknesses.length > 0 && (
              <div className="my-3 rounded-xl border border-red-900/50 bg-red-950/20 p-3">
                <div className="flex items-center gap-1.5 mb-2 text-xs font-bold font-mono text-red-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ru' ? 'Уязвимости и Слабые Места (Weaknesses):' : 'Vulnerabilities & Weaknesses:'}
                  </span>
                </div>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {dossierCharacter.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-red-400 font-bold">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Appearances */}
            {dossierCharacter.appearances && dossierCharacter.appearances.length > 0 && (
              <div className="my-3 rounded-xl border border-violet-900/50 bg-violet-950/20 p-3">
                <div className="flex items-center gap-1.5 mb-2 text-xs font-bold font-mono text-violet-400">
                  <Film className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ru' ? 'Появления в каноне сериала (Appearances):' : 'Canonical Series Appearances:'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {dossierCharacter.appearances.map((app, idx) => (
                    <span
                      key={idx}
                      className="inline-block font-mono text-[11px] bg-violet-950/80 text-violet-200 px-2 py-0.5 rounded border border-violet-700/60 font-semibold"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Trivia */}
            {dossierCharacter.trivia && dossierCharacter.trivia.length > 0 && (
              <div className="my-3 rounded-xl border border-amber-900/40 bg-amber-950/15 p-3">
                <div className="flex items-center gap-1.5 mb-2 text-xs font-bold font-mono text-amber-400">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ru' ? 'Интересные Факты Fandom Wiki (Trivia):' : 'Fandom Wiki Trivia & Facts:'}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {dossierCharacter.trivia.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold">✓</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-800 mt-5 flex-wrap">
              <button
                type="button"
                onClick={() => setDossierCharacter(null)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-zinc-300 hover:bg-zinc-800 transition"
              >
                {t.characterCard.close}
              </button>
              {onCallCharacter && (
                <button
                  type="button"
                  onClick={() => {
                    const target = dossierCharacter;
                    setDossierCharacter(null);
                    onCallCharacter(target);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition"
                >
                  <Phone className="h-4 w-4" />
                  <span>{t.characterCard.call}</span>
                </button>
              )}
              <button
                type="button"
                id="btn-start-chat-from-dossier"
                onClick={() => {
                  const target = dossierCharacter;
                  setDossierCharacter(null);
                  onSelectCharacter(target);
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:from-red-500 hover:to-rose-500 active:scale-95 transition"
              >
                <MessageSquare className="h-4 w-4" />
                <span>
                  {language === 'ru'
                    ? `Начать диалог с ${dossierCharacter.name}`
                    : `Start Chat with ${getLocalizedCharacterName(dossierCharacter, language)}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
