import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Settings,
  Play,
  Pause,
  SkipForward,
  Send,
  Plus,
  X,
  RotateCcw,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Radio,
  Users,
  Search,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo, GroupChatMessage, FactionId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { getLocalizedCharacterName } from '../i18n/characterLocalization';

interface SquadChatViewProps {
  onBack: () => void;
}

// Preset squad scenarios
const PRESET_TOPICS_RU = [
  '🤝 Переговоры о временном союзе против флота Астро',
  '⚔️ Спор: Чей Титан внес решающий вклад в освобождение города?',
  '💥 Разбор штурма секретной лаборатории Скибиди-учёного',
  '⚡ Кто съел батареи для плазменного ядра и сломал радар?',
  '🎵 Чей боевой саундтрек качает круче: басы Спикеров или Skibidi dop dop?',
];

const PRESET_TOPICS_EN = [
  '🤝 Truce negotiations: Temporary alliance against the Astro Incursion',
  '⚔️ Clash of Egos: Which Titan is the true vanguard of victory?',
  '💥 Mission Debrief: Infiltration of the Scientist Toilet Bunker',
  '⚡ Emergency: Who damaged the plasma reactor and stolen the spare batteries?',
  '🎵 Soundtrack Battle: Speaker bass drop vs. Skibidi dop dop anthem',
];

// Curated squads for one-click presets
const PRESET_SQUADS: Record<string, string[]> = {
  titans: ['titancameraman', 'titanspeakerman', 'titantvman', 'gman'],
  alliance: ['plungerman', 'tvwoman', 'darkspeakerman', 'camerawoman'],
  astro: ['gman', 'titantvman', 'astrodetainer', 'astrojuggernaut'],
  memes: ['cameraman', 'skibidi', 'speakerman', 'tvwoman'],
};

export const SquadChatView: React.FC<SquadChatViewProps> = ({ onBack }) => {
  const { language } = useLanguage();
  const { settings, openSettings } = useSettings();
  const { user, recordMessageSent } = useAuth();
  const isEn = language === 'en';

  // Initial Squad: Titan Cameraman, G-Man Toilet, Titan TV Man, Plungerman
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([
    'titancameraman',
    'gman',
    'titantvman',
    'plungerman',
  ]);

  const [topic, setTopic] = useState<string>(
    isEn ? PRESET_TOPICS_EN[0] : PRESET_TOPICS_RU[0]
  );

  const [messages, setMessages] = useState<GroupChatMessage[]>([]);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [typingSpeaker, setTypingSpeaker] = useState<{ id: string; name: string; avatar: string } | null>(null);
  const [userDraft, setUserDraft] = useState<string>('');
  const [targetNextSpeakerId, setTargetNextSpeakerId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [characterSearch, setCharacterSearch] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(settings.soundEnabled);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const autoPlayTimerRef = useRef<any>(null);

  // Audio effect generator using Web Audio API
  const playCommsSound = (type: 'beep' | 'laser' | 'speaker' | 'shutter' = 'beep') => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      if (type === 'laser') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'speaker') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(90, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.setValueAtTime(1600, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch {
      // Audio context might be restricted before first click
    }
  };

  // Scroll to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingSpeaker]);

  // Handle active squad characters data
  const squadCharacters: CharacterInfo[] = selectedCharacterIds
    .map((id) => CHARACTERS.find((c) => c.id === id))
    .filter(Boolean) as CharacterInfo[];

  // Request next message in squad chat
  const generateNextTurn = async (forcedSpeakerId?: string, overrideUserMsg?: string) => {
    if (isGenerating || squadCharacters.length < 2) return;

    setIsGenerating(true);

    // Pick predicted speaker for typing indicator
    const speakerToUse = forcedSpeakerId || targetNextSpeakerId;
    let predictedSpeaker = squadCharacters.find((c) => c.id === speakerToUse);
    if (!predictedSpeaker) {
      const lastMsg = messages[messages.length - 1];
      const pool = squadCharacters.filter((c) => c.id !== lastMsg?.senderId);
      predictedSpeaker = pool[Math.floor(Math.random() * pool.length)] || squadCharacters[0];
    }

    const predictedName = isEn
      ? (predictedSpeaker as any)?.nameEn || predictedSpeaker?.name
      : predictedSpeaker?.name;

    setTypingSpeaker({
      id: predictedSpeaker?.id || 'unknown',
      name: predictedName || 'Warrior',
      avatar: predictedSpeaker?.avatarIcon || '🤖',
    });

    try {
      const payload = {
        characterIds: selectedCharacterIds,
        topic,
        history: messages.slice(-8).map((m) => ({
          senderId: m.senderId,
          senderName: m.senderName,
          text: m.text,
        })),
        userMessage: overrideUserMsg || '',
        targetSpeakerId: speakerToUse || undefined,
        lang: language,
        responseLength: settings.responseLength,
        personality: settings.personality,
        userDossier: {
          callsign: user.callsign,
          faction: user.faction,
          rankTitle: user.stats.rankTitle,
          bio: user.bio,
        },
      };

      const response = await fetch('/api/group-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const newMsg: GroupChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        senderId: data.speakerId,
        senderName: data.speakerName,
        role: 'character',
        avatarIcon: data.avatarIcon || '🤖',
        faction: data.faction as FactionId,
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, newMsg]);

      // Trigger SFX according to character faction
      if (data.faction === 'speakermen') {
        playCommsSound('speaker');
      } else if (data.faction === 'astro' || data.faction === 'tvmen') {
        playCommsSound('laser');
      } else {
        playCommsSound('beep');
      }

      // Reset targeted speaker
      setTargetNextSpeakerId(null);
    } catch (err) {
      console.error('Squad chat generation error:', err);
    } finally {
      setIsGenerating(false);
      setTypingSpeaker(null);
    }
  };

  // Auto-play loop
  useEffect(() => {
    if (!isAutoPlay) {
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
      return;
    }

    if (!isGenerating) {
      autoPlayTimerRef.current = setTimeout(() => {
        generateNextTurn();
      }, 3500);
    }

    return () => {
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current);
      }
    };
  }, [isAutoPlay, isGenerating, messages]);

  // Start chat if empty
  const handleStartChat = () => {
    setIsAutoPlay(true);
    if (messages.length === 0) {
      generateNextTurn();
    }
  };

  const handleToggleAutoPlay = () => {
    if (!isAutoPlay && messages.length === 0) {
      handleStartChat();
    } else {
      setIsAutoPlay((prev) => !prev);
    }
  };

  // User manual intervention
  const handleSendUserMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = userDraft.trim();
    if (!trimmed || isGenerating) return;

    const userMsg: GroupChatMessage = {
      id: `user-${Date.now()}`,
      senderId: user.uid,
      senderName: user.callsign || (isEn ? 'HQ COMMANDER' : 'ШТАБ КОМАНДОВАНИЯ'),
      role: 'user',
      avatarIcon: user.avatarIcon || '⭐',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserDraft('');
    playCommsSound('shutter');

    // Increment user stats: messages and group messages
    recordMessageSent(false);

    // Trigger immediate response to user
    generateNextTurn(undefined, trimmed);
  };

  // Presets handling
  const applySquadPreset = (presetKey: keyof typeof PRESET_SQUADS) => {
    const ids = PRESET_SQUADS[presetKey];
    if (ids) {
      setSelectedCharacterIds(ids);
      setMessages([]);
      setIsAutoPlay(false);
    }
  };

  // Add / Remove characters
  const handleAddCharacter = (charId: string) => {
    if (!selectedCharacterIds.includes(charId) && selectedCharacterIds.length < 8) {
      setSelectedCharacterIds((prev) => [...prev, charId]);
    }
    setIsAddModalOpen(false);
  };

  const handleRemoveCharacter = (charId: string) => {
    if (selectedCharacterIds.length <= 2) return; // Keep minimum 2
    setSelectedCharacterIds((prev) => prev.filter((id) => id !== charId));
  };

  // Copy transcript
  const handleCopyTranscript = () => {
    if (messages.length === 0) return;
    const text = messages
      .map((m) => `[${m.timestamp}] ${m.senderName}:\n${m.text}\n`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper styling by faction
  const getFactionGlow = (faction?: FactionId) => {
    switch (faction) {
      case 'cameramen':
        return 'border-cyan-500/40 bg-cyan-950/20 text-cyan-400';
      case 'speakermen':
        return 'border-red-500/40 bg-red-950/20 text-red-400';
      case 'tvmen':
        return 'border-purple-500/40 bg-purple-950/20 text-purple-300';
      case 'skibidi':
        return 'border-amber-500/40 bg-amber-950/20 text-amber-400';
      case 'astro':
        return 'border-rose-600/50 bg-rose-950/25 text-rose-300';
      default:
        return 'border-zinc-700 bg-zinc-900/60 text-zinc-300';
    }
  };

  const getMessageBubbleStyle = (msg: GroupChatMessage) => {
    if (msg.role === 'user') {
      return 'border-yellow-500/50 bg-gradient-to-r from-yellow-950/40 to-amber-950/30 text-amber-100 shadow-[0_0_20px_rgba(234,179,8,0.2)] ml-auto max-w-[88%] sm:max-w-[78%]';
    }
    switch (msg.faction) {
      case 'cameramen':
        return 'border-cyan-500/35 bg-zinc-950/80 text-zinc-100 shadow-[0_0_15px_rgba(6,182,212,0.15)]';
      case 'speakermen':
        return 'border-red-500/35 bg-zinc-950/80 text-zinc-100 shadow-[0_0_15px_rgba(239,68,68,0.15)]';
      case 'tvmen':
        return 'border-purple-500/35 bg-zinc-950/80 text-zinc-100 shadow-[0_0_15px_rgba(168,85,247,0.15)]';
      case 'skibidi':
        return 'border-amber-500/35 bg-zinc-950/80 text-zinc-100 shadow-[0_0_15px_rgba(245,158,11,0.15)]';
      case 'astro':
        return 'border-rose-500/45 bg-zinc-950/85 text-zinc-100 shadow-[0_0_20px_rgba(244,63,94,0.2)]';
      default:
        return 'border-zinc-700/60 bg-zinc-950/80 text-zinc-100';
    }
  };

  // Format text: style actions in asterisks
  const renderFormattedText = (rawText: string) => {
    // Strip raw markdown headings (###) and accidental @ mentions or technical hashtag codes like #DTCP
    const cleaned = rawText
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/@([А-Яа-яA-Za-z0-9_-]+)/g, '$1')
      .replace(/\s*#[A-Za-z0-9_-]+\b/g, '');

    const parts = cleaned.split(/(\*[^*]+\*|\[[^\]]+\]:?)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <span key={idx} className="italic text-cyan-300/90 font-medium">
            {part}{' '}
          </span>
        );
      }
      if (part.startsWith('[') && (part.endsWith(']') || part.endsWith(']:'))) {
        return (
          <span key={idx} className="font-mono text-xs font-bold text-red-400 mr-1.5 block sm:inline">
            {part}{' '}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  // Filter for character add modal
  const filteredCharsToAdd = CHARACTERS.filter((c) => {
    if (selectedCharacterIds.includes(c.id)) return false;
    if (!characterSearch.trim()) return true;
    const q = characterSearch.toLowerCase();
    const name = (c.name || '').toLowerCase();
    const nameEn = (c.nameEn || '').toLowerCase();
    const role = (c.role || '').toLowerCase();
    return name.includes(q) || nameEn.includes(q) || role.includes(q);
  });

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-zinc-950/90 text-zinc-100 backdrop-blur-md">
      {/* TOP HEADER */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3.5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          {/* Back & Title */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="btn-squad-back"
              onClick={onBack}
              className="group flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:border-red-500 hover:bg-zinc-800 active:scale-95"
              title={isEn ? 'Back to menu' : 'Назад в меню'}
            >
              <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <h1 className="text-sm sm:text-lg font-black uppercase tracking-wider text-white">
                  {isEn ? 'SQUAD & GROUP CHAT' : 'ОБЩИЙ ЧАТ ПЕРСОНАЖЕЙ'}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                  <span>{user.avatarIcon}</span>
                  <span className="truncate max-w-[100px]">{user.callsign}</span>
                  <span className="text-zinc-400">({user.stats.messagesCount} 💬)</span>
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 hidden sm:block">
                {isEn
                  ? 'Add characters and watch them debate & battle live'
                  : 'Добавь бойцов в группу и наблюдай за их спорами и диалогом'}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Sound toggle */}
            <button
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:border-cyan-500"
              title={soundEnabled ? 'Звук включен' : 'Звук выключен'}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-cyan-400" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-500" />}
            </button>

            {/* Copy Transcript */}
            <button
              onClick={handleCopyTranscript}
              disabled={messages.length === 0}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-xs text-zinc-300 transition hover:border-zinc-500 disabled:opacity-40"
              title="Скопировать переписку"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">{copied ? (isEn ? 'Copied' : 'Скопировано') : (isEn ? 'Copy' : 'Копия')}</span>
            </button>

            {/* Clear Chat */}
            <button
              onClick={() => {
                setMessages([]);
                setIsAutoPlay(false);
              }}
              disabled={messages.length === 0}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-xs text-zinc-300 transition hover:border-red-500 hover:text-red-300 disabled:opacity-40"
              title="Очистить чат"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isEn ? 'Clear' : 'Сброс'}</span>
            </button>

            {/* Settings button */}
            <button
              id="btn-squad-settings"
              onClick={openSettings}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800"
            >
              <Settings className="h-3.5 w-3.5 text-red-400" />
              <span className="hidden sm:inline">НАСТРОЙКИ</span>
            </button>
          </div>
        </div>
      </header>

      {/* ROSTER BAR: SQUAD MEMBERS & PRESETS */}
      <section className="border-b border-zinc-800/60 bg-zinc-900/40 px-3 py-2.5 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-2.5">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[11px] font-mono text-zinc-400 uppercase mr-1">
              {isEn ? 'Presets:' : 'Отряды:'}
            </span>
            <button
              onClick={() => applySquadPreset('titans')}
              className="rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-2.5 py-1 text-xs font-bold text-cyan-300 transition hover:bg-cyan-900/50"
            >
              ⚔️ {isEn ? 'Clash of Titans' : 'Битва Титанов'}
            </button>
            <button
              onClick={() => applySquadPreset('alliance')}
              className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-xs font-bold text-amber-300 transition hover:bg-amber-900/50"
            >
              🤝 {isEn ? 'Alliance Council' : 'Совет Альянса'}
            </button>
            <button
              onClick={() => applySquadPreset('astro')}
              className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-xs font-bold text-rose-300 transition hover:bg-rose-900/50"
            >
              🛸 {isEn ? 'Astro Incursion' : 'Кризис Астро'}
            </button>
            <button
              onClick={() => applySquadPreset('memes')}
              className="rounded-lg border border-purple-500/40 bg-purple-950/30 px-2.5 py-1 text-xs font-bold text-purple-300 transition hover:bg-purple-900/50"
            >
              😂 {isEn ? 'Meme Chaos' : 'Мемный Хаос'}
            </button>
          </div>

          {/* Active squad cards & Add button */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <div className="flex items-center gap-1.5 shrink-0 text-xs font-mono text-zinc-400">
              <Users className="h-3.5 w-3.5 text-zinc-500" />
              <span>{squadCharacters.length}/8</span>
            </div>

            {squadCharacters.map((char) => {
              const charName = getLocalizedCharacterName(char, language);
              const isTargeted = targetNextSpeakerId === char.id;
              const isSpeakingNow = typingSpeaker?.id === char.id;

              return (
                <div
                  key={char.id}
                  className={`group relative flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-all shrink-0 ${getFactionGlow(
                    char.faction
                  )} ${
                    isSpeakingNow
                      ? 'ring-2 ring-emerald-400 bg-emerald-950/30'
                      : isTargeted
                      ? 'ring-2 ring-yellow-400 bg-yellow-950/30'
                      : 'hover:border-zinc-400'
                  }`}
                >
                  <button
                    onClick={() => {
                      if (targetNextSpeakerId === char.id) {
                        setTargetNextSpeakerId(null);
                      } else {
                        setTargetNextSpeakerId(char.id);
                        if (!isGenerating && !isAutoPlay) {
                          generateNextTurn(char.id);
                        }
                      }
                    }}
                    className="flex items-center gap-2 text-left"
                    title={
                      isEn
                        ? `Click to make ${charName} speak next`
                        : `Нажмите, чтобы ${charName} ответил следующим`
                    }
                  >
                    <span className="text-base">{char.avatarIcon}</span>
                    <div className="max-w-[110px] sm:max-w-[140px] truncate">
                      <div className="text-xs font-black truncate">{charName}</div>
                      <div className="text-[10px] text-zinc-400 truncate font-mono">
                        {isSpeakingNow
                          ? (isEn ? '⚡ TYPING...' : '⚡ ГОВОРИТ...')
                          : isTargeted
                          ? (isEn ? '🎯 NEXT TO SPEAK' : '🎯 СЛЕДУЮЩИЙ')
                          : (char.badge || char.factionName)}
                      </div>
                    </div>
                  </button>

                  {/* Remove button (if > 2 characters) */}
                  {squadCharacters.length > 2 && (
                    <button
                      onClick={() => handleRemoveCharacter(char.id)}
                      className="ml-1 rounded-md p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-red-400 transition"
                      title={isEn ? 'Remove from squad' : 'Удалить из отряда'}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* Add character button */}
            {selectedCharacterIds.length < 8 && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/60 px-3 py-1.5 text-xs font-bold text-zinc-300 transition hover:border-red-500 hover:bg-zinc-800 hover:text-white"
              >
                <Plus className="h-4 w-4 text-red-400" />
                <span>{isEn ? '+ Add Warrior' : '+ Добавить бойца'}</span>
              </button>
            )}
          </div>

          {/* TOPIC / SCENARIO SELECTOR */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 pt-1 border-t border-zinc-800/40">
            <span className="text-[11px] font-mono uppercase text-zinc-400 shrink-0">
              {isEn ? 'Discussion Topic:' : 'Тема эфира:'}
            </span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                isEn
                  ? 'Enter topic or click a scenario...'
                  : 'Введите тему или выберите ситуацию...'
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:border-red-500 focus:outline-none"
            />
            {/* Topic Suggestions dropdown/chips */}
            <div className="flex items-center gap-1 shrink-0 overflow-x-auto max-w-full">
              {(isEn ? PRESET_TOPICS_EN : PRESET_TOPICS_RU).slice(0, 2).map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setTopic(preset)}
                  className="truncate max-w-[160px] rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                  title={preset}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHAT MESSAGES THREAD */}
      <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          {/* Empty State */}
          {messages.length === 0 && (
            <div className="my-10 flex flex-col items-center justify-center text-center p-6 sm:p-10 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 backdrop-blur-md">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600/20 text-red-400 border border-red-500/30 mb-4 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                <Radio className="h-8 w-8 animate-pulse text-red-400" />
              </div>
              <h2 className="text-xl font-black uppercase text-white mb-2">
                {isEn ? 'SQUAD READY ON RADIO COMMS' : 'ОТРЯД НА СВЯЗИ В ЭФИРЕ'}
              </h2>
              <p className="text-xs text-zinc-400 max-w-md mb-6 leading-relaxed">
                {isEn
                  ? 'All selected warriors have their communicators primed. Click "Start Conversation" below to let them discuss the current mission and banter automatically!'
                  : 'Все выбранные персонажи подключены к закрытой частоте. Нажмите кнопку «Начать общение», чтобы они начали живой диалог, споры и обмен репликами!'}
              </p>
              <button
                id="btn-squad-start"
                onClick={handleStartChat}
                className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_25px_rgba(239,68,68,0.4)] transition hover:scale-105 active:scale-95"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>{isEn ? 'START CONVERSATION' : 'НАЧАТЬ ОБЩЕНИЕ'}</span>
              </button>
            </div>
          )}

          {/* Messages List */}
          {messages.map((msg) => {
            const isUser = msg.role === 'user';

            return (
              <div
                key={msg.id}
                className={`flex gap-3 items-start animate-fade-in ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {/* Character Avatar (Left) */}
                {!isUser && (
                  <button
                    onClick={() => {
                      setTargetNextSpeakerId(msg.senderId);
                      if (!isGenerating && !isAutoPlay) {
                        generateNextTurn(msg.senderId);
                      }
                    }}
                    className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl border text-xl sm:text-2xl shadow-md transition hover:scale-110 active:scale-95 ${getFactionGlow(
                      msg.faction
                    )}`}
                    title={
                      isEn
                        ? `Click to force ${msg.senderName} to reply next`
                        : `Нажмите, чтобы ${msg.senderName} ответил следующим`
                    }
                  >
                    <span>{msg.avatarIcon}</span>
                  </button>
                )}

                {/* Message Bubble */}
                <div
                  className={`rounded-2xl border p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed max-w-[88%] sm:max-w-[75%] ${getMessageBubbleStyle(
                    msg
                  )}`}
                >
                  {/* Sender Header */}
                  <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="font-black tracking-wide text-white uppercase text-[11px] sm:text-xs">
                        {msg.senderName}
                      </span>
                      {msg.faction && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                          {msg.faction}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Message Content with asterisk formatting */}
                  <div className="break-words space-y-1">
                    {renderFormattedText(msg.text)}
                  </div>
                </div>

                {/* User Avatar (Right) */}
                {isUser && (
                  <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl border border-yellow-500/60 bg-yellow-950/40 text-xl sm:text-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)]">
                    <span>{msg.avatarIcon}</span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {typingSpeaker && (
            <div className="flex items-center gap-3 animate-pulse">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/50 bg-emerald-950/30 text-xl">
                <span>{typingSpeaker.avatar}</span>
              </div>
              <div className="rounded-2xl border border-emerald-500/40 bg-zinc-950/80 px-4 py-2 text-xs text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <span className="font-bold mr-1">{typingSpeaker.name}</span>
                <span className="text-zinc-400">
                  {isEn ? 'is preparing a tactical reply...' : 'обдумывает ответ...'}
                </span>
                <span className="inline-flex ml-2 space-x-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce delay-100" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce delay-200" />
                </span>
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>
      </main>

      {/* BOTTOM CONTROLS & USER INTERVENTION BAR */}
      <footer className="sticky bottom-0 z-30 border-t border-zinc-800/80 bg-zinc-950/95 px-3 py-2.5 pb-20 sm:pb-3.5 backdrop-blur-md sm:px-6 sm:py-3.5">
        <div className="mx-auto max-w-4xl space-y-2.5">
          {/* Control Bar: Play / Pause Auto, Next Turn, Direct Speaker trigger */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {/* Play / Pause Auto-Dialogue */}
              <button
                id="btn-squad-autoplay"
                onClick={handleToggleAutoPlay}
                disabled={squadCharacters.length < 2}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition shadow-md ${
                  isAutoPlay
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                }`}
              >
                {isAutoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Pause Auto' : 'Пауза'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-white" />
                    <span>{isEn ? 'Auto Dialogue' : 'Авто-диалог'}</span>
                  </>
                )}
              </button>

              {/* Next turn button */}
              <button
                id="btn-squad-next"
                onClick={() => generateNextTurn()}
                disabled={isGenerating || squadCharacters.length < 2}
                className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-bold text-zinc-200 transition hover:border-cyan-500 hover:bg-zinc-800 disabled:opacity-40"
                title={isEn ? 'Generate next speaker reply' : 'Сгенерировать следующую реплику'}
              >
                <SkipForward className="h-3.5 w-3.5 text-cyan-400" />
                <span>{isEn ? 'Next Turn' : 'След. реплика'}</span>
              </button>
            </div>

            {/* Hint / Status */}
            <div className="text-[11px] font-mono text-zinc-400 hidden sm:block">
              {targetNextSpeakerId ? (
                <span className="text-yellow-400 font-bold">
                  🎯 {isEn ? 'Targeted:' : 'Целевой боец:'}{' '}
                  {squadCharacters.find((c) => c.id === targetNextSpeakerId)?.name}
                </span>
              ) : isAutoPlay ? (
                <span className="text-emerald-400">⚡ {isEn ? 'Live Auto-comms Active' : 'Авто-эфир активен'}</span>
              ) : (
                <span>{isEn ? 'Click any avatar to force their reply' : 'Нажмите на аватар, чтобы он ответил'}</span>
              )}
            </div>
          </div>

          {/* User Message Input (Intervene in conversation) */}
          <form onSubmit={handleSendUserMessage} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={userDraft}
                onChange={(e) => setUserDraft(e.target.value)}
                placeholder={
                  isEn
                    ? 'Intervene in comms (type an order from HQ Commander)...'
                    : 'Вмешаться в разговор (напишите приказ бойцам от лица Штаба)...'
                }
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-3.5 pr-10 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <button
              type="submit"
              disabled={!userDraft.trim() || isGenerating}
              className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 text-xs sm:text-sm font-bold text-white shadow transition hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{isEn ? 'Transmit' : 'В эфир'}</span>
            </button>
          </form>
        </div>
      </footer>

      {/* MODAL: ADD CHARACTER TO SQUAD */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fade-in">
          <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-red-500" />
                <h3 className="text-base font-black uppercase text-white">
                  {isEn ? 'Add Warrior to Squad' : 'Выбор бойца в отряд'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-zinc-800 bg-zinc-900/40">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={characterSearch}
                  onChange={(e) => setCharacterSearch(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Search heroes, titans, villains...'
                      : 'Поиск титанов, агентов, скибидистов...'
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-4 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:border-red-500 focus:outline-none"
                  autoFocus
                />
              </div>
            </div>

            {/* Character Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredCharsToAdd.slice(0, 40).map((char) => {
                const charName = getLocalizedCharacterName(char, language);
                return (
                  <button
                    key={char.id}
                    onClick={() => handleAddCharacter(char.id)}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition hover:scale-[1.02] active:scale-[0.98] ${getFactionGlow(
                      char.faction
                    )}`}
                  >
                    <span className="text-2xl">{char.avatarIcon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        {charName}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {char.role}
                      </div>
                    </div>
                    <Plus className="h-4 w-4 text-zinc-400 hover:text-white shrink-0" />
                  </button>
                );
              })}
              {filteredCharsToAdd.length === 0 && (
                <div className="col-span-2 py-8 text-center text-xs text-zinc-500">
                  {isEn ? 'No characters match your search' : 'Персонажи не найдены'}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-zinc-800 p-3 bg-zinc-900/50 flex justify-end">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700"
              >
                {isEn ? 'Close' : 'Закрыть'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
