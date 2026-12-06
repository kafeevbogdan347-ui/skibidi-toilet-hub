import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Send,
  Camera,
  Crosshair,
  Volume2,
  Sparkles,
  RefreshCw,
  Eye,
  ShieldAlert,
  Zap,
  Radio,
  RadioTower,
  Skull,
  Compass,
  BookOpen,
  X,
  Phone,
  Settings,
  Mic,
  MicOff,
  VolumeX,
  MapPin,
} from 'lucide-react';
import { CharacterInfo, ChatMessage } from '../types';
import {
  CHAT_LOCATIONS,
  ChatLocationId,
  getDefaultLocationForCharacter,
  getLocationById,
} from '../data/chatLocations';
import { DynamicChatBackground } from './DynamicChatBackground';
import { ChatLocationPickerModal } from './ChatLocationPickerModal';
import { startLocationAmbience, stopLocationAmbience } from '../utils/locationAmbience';
import { playShutterSound, playZoomSound, playLaserChargeSound } from '../utils/cameramanAudio';
import {
  speakCharacterVoice,
  stopSpeaking,
  getVoicePresetForCharacter,
  unlockAudioAndVoices,
} from '../utils/callAudio';
import { AudioRecorder } from '../utils/audioTranscriber';
import { useCharacterChat } from '../hooks/useChat';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import {
  getLocalizedCharacterName,
  getLocalizedFactionName,
  getLocalizedCategoryName,
  getLocalizedRole,
  getLocalizedAbilities,
  getLocalizedLore,
  getLocalizedStatus,
} from '../i18n/characterLocalization';

interface CharacterChatViewProps {
  character: CharacterInfo;
  onBack: () => void;
  onCallCharacter?: () => void;
}

export const CharacterChatView: React.FC<CharacterChatViewProps> = ({ character, onBack, onCallCharacter }) => {
  const { language, t } = useLanguage();
  const { settings, openSettings } = useSettings();
  const isEn = language === 'en';
  const characterName = getLocalizedCharacterName(character, language);
  const characterRole = getLocalizedRole(character, language);
  const characterFactionName = getLocalizedFactionName(character.faction, language);

  const { messages, isThinking, sendMessage, clearHistory } = useCharacterChat(character, language);
  const [inputText, setInputText] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [autoVoiceEnabled, setAutoVoiceEnabled] = useState<boolean>(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(0);

  // Dynamic Location State
  const [currentLocationId, setCurrentLocationId] = useState<ChatLocationId>(() =>
    getDefaultLocationForCharacter(character)
  );
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState<boolean>(false);
  const [isBackgroundAnimated, setIsBackgroundAnimated] = useState<boolean>(true);
  const [isAmbiencePlaying, setIsAmbiencePlaying] = useState<boolean>(false);

  const currentLocation = getLocationById(currentLocationId);

  // Sync default location whenever character changes
  useEffect(() => {
    const defaultLoc = getDefaultLocationForCharacter(character);
    setCurrentLocationId(defaultLoc);
    if (isAmbiencePlaying) {
      startLocationAmbience(defaultLoc);
    }
  }, [character.id]);

  const handleSelectLocation = (locId: ChatLocationId) => {
    setCurrentLocationId(locId);
    if (isAmbiencePlaying) {
      startLocationAmbience(locId);
    }
  };

  const handleToggleAmbience = () => {
    if (isAmbiencePlaying) {
      stopLocationAmbience();
      setIsAmbiencePlaying(false);
    } else {
      startLocationAmbience(currentLocationId);
      setIsAmbiencePlaying(true);
    }
  };

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const prevThinkingRef = useRef<boolean>(isThinking);

  const isCameraman = character.faction === 'cameramen';
  const isSpeakerman = character.faction === 'speakermen';
  const isTvMan = character.faction === 'tvmen';
  const isSkibidi = character.faction === 'skibidi';
  const isAstro = character.faction === 'astro';

  const handleClearHistory = () => {
    stopSpeaking();
    setSpeakingMessageId(null);
    clearHistory();
  };

  // Auto-voice playback when new response completes
  useEffect(() => {
    if (prevThinkingRef.current && !isThinking && autoVoiceEnabled && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'model' && lastMsg.text) {
        handlePlayMessageVoice(lastMsg.id, lastMsg.text);
      }
    }
    prevThinkingRef.current = isThinking;
  }, [isThinking, autoVoiceEnabled, messages]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopLocationAmbience();
      audioRecorderRef.current?.cancel();
    };
  }, []);

  const handlePlayMessageVoice = (id: string, text: string) => {
    if (speakingMessageId === id) {
      stopSpeaking();
      setSpeakingMessageId(null);
      return;
    }
    stopSpeaking();
    unlockAudioAndVoices();
    setSpeakingMessageId(id);
    const preset = getVoicePresetForCharacter(character);
    speakCharacterVoice(
      text,
      preset,
      () => setSpeakingMessageId(id),
      () => setSpeakingMessageId(null),
      language
    );
  };

  const handleToggleVoiceRecord = async () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      if (audioRecorderRef.current) {
        setIsTranscribingVoice(true);
        try {
          const transcribed = await audioRecorderRef.current.stopAndTranscribe(language);
          setIsTranscribingVoice(false);
          if (transcribed && transcribed.trim()) {
            setInputText((prev) => (prev ? `${prev} ${transcribed.trim()}` : transcribed.trim()));
          }
        } catch (e) {
          console.warn('Voice transcription error:', e);
          setIsTranscribingVoice(false);
        }
      }
    } else {
      if (!AudioRecorder.isSupported()) {
        alert(isEn ? 'Microphone is not supported in this browser' : 'Микрофон не поддерживается в этом браузере');
        return;
      }
      stopSpeaking();
      setSpeakingMessageId(null);
      setMicVolume(0);
      try {
        audioRecorderRef.current = new AudioRecorder();
        await audioRecorderRef.current.start((vol) => setMicVolume(vol));
        setIsRecordingVoice(true);
      } catch (err) {
        console.warn('Could not start microphone recording:', err);
        setIsRecordingVoice(false);
      }
    }
  };

  // Scroll to bottom smoothly
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isThinking) return;

    // Check if user requested "Назад" (case-insensitive)
    if (text.toLowerCase() === 'назад' || text.toLowerCase() === 'back') {
      onBack();
      return;
    }

    setInputText('');

    if (isCameraman && soundEnabled) {
      if (text.toLowerCase().includes('скибиди') || text.toLowerCase().includes('атак')) {
        playLaserChargeSound();
      } else {
        playZoomSound();
      }
    }

    // This background request continues even if the user leaves the chat!
    await sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Dynamic quick prompt chips depending on faction and language
  const getQuickActions = () => {
    if (isEn) {
      if (character.id === 'cameraman') {
        return [
          '👍 Salute operative!',
          '🎯 Toilet spotted! Ready the flush!',
          '📡 Report patrol status and laser charge',
          '⚡ Where are the Titans right now?',
        ];
      }
      if (character.id === 'plungerman') {
        return [
          '🪠 Ram them! Charge with plungers!',
          '💥 Toilets surrounded our base!',
          '⚡ Plungerman, you are a legend!',
          '🛡️ What is our counter-attack plan?',
        ];
      }
      if (character.id === 'speakerwoman') {
        return [
          '🔊 Blast synth-pop!',
          '🗡️ Ready daggers, Toilets nearby!',
          '💃 Victory dance?',
          '🔥 Give tactical backup to Speakermen!',
        ];
      }
      if (character.faction === 'cameramen') {
        return [
          '👍 Salute Alliance warriors!',
          '🎯 Lock onto targets!',
          '📡 Titan readiness report',
          '🛡️ What is our defense strategy?',
        ];
      }
      if (character.faction === 'speakermen') {
        return [
          '🔊 Boost the bass!',
          '🚀 Launch sonic blast!',
          '✌️ For Alliance victory!',
          '🎶 Drop the heavy combat beat!',
        ];
      }
      if (character.faction === 'tvmen') {
        return [
          '🔮 Activate blinding ray!',
          '📺 Teleport to enemy flank!',
          '🕶️ Protective lenses on, max brightness!',
          '🌌 Open void portal for reinforcement!',
        ];
      }
      if (character.faction === 'skibidi') {
        return [
          '🚽 Skibidi dop dop dop yes yes!',
          '💥 Alliance is storming the bunker!',
          '⚡ Where is the Astro fleet?!',
          '🚀 Fire acid cannon barrage!',
        ];
      }
      if (character.faction === 'astro') {
        return [
          '🛸 Activate gravity claw!',
          '🌌 Where did your armada arrive from?',
          '⚡ Warp strike coordinates confirmed!',
          '👑 Submit to the Astro Empress!',
        ];
      }
      return ['👍 Hello commander!', '📡 Sector status report?', '⚔️ To battle, warriors!', '🛡️ Tactical defense plan?'];
    }

    if (character.id === 'cameraman') {
      return [
        '👍 Салют бойцу!',
        '🎯 Замечен Скибидист! Приготовь смыв!',
        '📡 Доложи статус патруля и заряд лазера',
        '⚡ Где сейчас Титаны?',
      ];
    }
    if (character.id === 'plungerman') {
      return [
        '🪠 На таран! Вперед с вантузами!',
        '💥 Скибидисты окружили базу!',
        '⚡ Планджермен, ты легенда!',
        '🛡️ Какой наш план контратаки?',
      ];
    }
    if (character.id === 'speakerwoman') {
      return [
        '🔊 Врубай синти-поп!',
        '🗡️ Готовь кинжалы, Скибидисты близко!',
        '💃 Станцуем победный танец?',
        '🔥 Поддержи Спикерменов басом!',
      ];
    }
    if (character.faction === 'cameramen') {
      return [
        '👍 Салют бойцам Альянса!',
        '🎯 Навести прицелы на цель!',
        '📡 Отчет о готовности титанов',
        '🛡️ Тактика защиты периметра?',
      ];
    }
    if (character.faction === 'speakermen') {
      return [
        '🔊 Добавь басов!',
        '🚀 Начать звуковую атаку!',
        '✌️ За победу Альянса!',
        '🎶 Врубай боевой ритм 80-х!',
      ];
    }
    if (character.faction === 'tvmen') {
      return [
        '🔮 Активируй ослепляющий луч!',
        '📺 Телепортируйся во фланг врага!',
        '🕶️ Линзы надеты, свети на максимум!',
        '🌌 Открой квантовый портал подкрепления!',
      ];
    }
    if (character.faction === 'skibidi') {
      return [
        '🚽 Skibidi dop dop dop yes yes!',
        '💥 Альянс идет на штурм!',
        '⚡ Где армия Астро?!',
        '🚀 Залп кислотными ракетами!',
      ];
    }
    if (character.faction === 'astro') {
      return [
        '🛸 Активировать гравитационный захват!',
        '🌌 Откуда прибыл ваш флот?',
        '⚡ Начать варп-атаку на флагман!',
        '👑 Подчинитесь воле Империи Астро!',
      ];
    }
    return ['👍 Здравия желаю!', '📡 Доложи обстановку в секторе!', '⚔️ В атаку!', '🛡️ Какой дальнейший план?'];
  };

  // Dynamic typing message
  const getTypingText = () => {
    if (isEn) {
      if (isCameraman) return '*adjusting lens, camera shutter clicking...*';
      if (isSpeakerman) return '*speakers pulsating with heavy bass rhythm...*';
      if (isTvMan) return '*static on CRT screens, radiation hum...*';
      if (isSkibidi) return '*engine turbine roars, vicious "skibidi dop yes"...*';
      if (isAstro) return '*gravity claws buzzing, warp signatures active...*';
      return '*decrypting tactical radio channel...*';
    }

    if (isCameraman) return '*настройка объектива, щелчок затвора камеры...*';
    if (isSpeakerman) return '*динамик пульсирует басами в такт ритма...*';
    if (isTvMan) return '*помехи на экранах, треск статики...*';
    if (isSkibidi) return '*гул турбин, злобное «skibidi dop yes»...*';
    if (isAstro) return '*гравитационные клешни гудят, варп-сигнал...*';
    return '*обработка радиоканала...*';
  };

  // Helper to format messages nicely with action italics and terminal logs
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2" />;

      // Strip raw markdown heading hashes (###, ##, #) so user never sees "три хештеги"
      const isHeading = /^#{1,6}\s+/.test(trimmed);
      if (isHeading) {
        trimmed = trimmed.replace(/^#{1,6}\s+/, '');
      }

      // Clean away accidental "@" mentions or raw database hashtags like #DTCP
      trimmed = trimmed
        .replace(/@([А-Яа-яA-Za-z0-9_-]+)/g, '$1')
        .replace(/\s*#[A-Za-z0-9_-]+\b/g, '');

      if (!trimmed.trim()) return null;

      // Render headings cleanly
      if (isHeading) {
        return (
          <h4
            key={idx}
            className={`font-bold my-1 text-sm tracking-wide ${
              isCameraman
                ? 'text-emerald-300'
                : isSpeakerman
                ? 'text-rose-300'
                : isTvMan
                ? 'text-purple-300'
                : isSkibidi
                ? 'text-amber-300'
                : 'text-red-300'
            }`}
          >
            {trimmed}
          </h4>
        );
      }

      // Actions in asterisks
      if (trimmed.startsWith('*') && trimmed.endsWith('*')) {
        return (
          <p
            key={idx}
            className={`italic my-1 text-xs sm:text-sm font-medium ${
              isCameraman
                ? 'text-emerald-300/90'
                : isSpeakerman
                ? 'text-rose-300/90'
                : isTvMan
                ? 'text-purple-300/90'
                : isSkibidi
                ? 'text-amber-300/90'
                : 'text-red-300/90'
            }`}
          >
            {trimmed}
          </p>
        );
      }

      // Terminal or Status Log block
      if (trimmed.startsWith('[') && trimmed.includes(']:')) {
        const header = trimmed.substring(0, trimmed.indexOf(']:') + 2);
        const body = trimmed.substring(trimmed.indexOf(']:') + 2);
        return (
          <div
            key={idx}
            className={`my-2 rounded-lg bg-black/75 border p-2.5 font-mono text-xs shadow-inner ${
              isCameraman
                ? 'border-emerald-500/40 text-emerald-300'
                : isSpeakerman
                ? 'border-rose-500/40 text-rose-300'
                : isTvMan
                ? 'border-purple-500/40 text-purple-300'
                : isSkibidi
                ? 'border-amber-500/40 text-amber-300'
                : 'border-red-500/40 text-red-300'
            }`}
          >
            <span className="font-bold mr-2">{header}</span>
            <span className="text-zinc-100">{body}</span>
          </div>
        );
      }

      return (
        <p key={idx} className="my-1 text-sm leading-relaxed text-zinc-200">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div
      id="character-chat-container"
      className="relative flex flex-1 flex-col h-[calc(100vh-2rem)] max-h-[920px] max-w-4xl mx-auto w-full px-2 sm:px-4 py-4 overflow-hidden rounded-3xl border border-zinc-800/80 shadow-2xl"
    >
      {/* Dynamic Animated Combat Sector Background */}
      <DynamicChatBackground
        locationId={currentLocationId}
        isAnimated={isBackgroundAnimated}
      />

      {/* Top Header Card */}
      <div className="relative z-10 flex items-center justify-between rounded-2xl border border-zinc-700/80 bg-zinc-950/85 p-3 sm:p-4 backdrop-blur-md shadow-2xl mb-3">
        {/* Left: Back button & Character info */}
        <div className="flex items-center gap-3">
          <button
            id="btn-chat-back"
            onClick={onBack}
            className="group flex items-center gap-1.5 rounded-xl border border-white/20 bg-zinc-900/90 px-3 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-zinc-800 active:scale-95 shadow"
            title={isEn ? 'Back to characters list (or type "back")' : 'Вернуться к списку персонажей (или напиши «Назад»)'}
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span className="hidden sm:inline">{isEn ? 'Back' : 'Назад'}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-700 text-xl shadow">
              {character.avatarIcon}
              {isCameraman && (
                <div className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white">{characterName}</h2>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-zinc-300 border border-zinc-700">
                  [{character.indexNumber}]
                </span>
                <span className="hidden sm:inline rounded bg-zinc-800/80 px-1.5 py-0.5 text-[10px] font-bold text-zinc-400 border border-zinc-700">
                  {characterFactionName}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 line-clamp-1 max-w-xs sm:max-w-md">
                {characterRole}
              </p>
            </div>
          </div>
        </div>

        {/* Right: HUD status & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Dynamic Location Combat Sector Selector Button */}
          <button
            id="btn-chat-location-selector"
            type="button"
            onClick={() => setIsLocationPickerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-zinc-700/80 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 hover:border-zinc-500 transition text-xs font-bold shadow active:scale-95 cursor-pointer"
            title={isEn ? 'Change combat location background' : 'Сменить локацию / анимированный фон'}
          >
            <span className="text-base leading-none">{currentLocation.icon}</span>
            <span className="hidden sm:inline max-w-[120px] truncate text-white">
              {isEn ? currentLocation.shortNameEn : currentLocation.shortName}
            </span>
            <span className="sm:hidden text-[10px] text-zinc-300">
              {isEn ? 'Map' : 'Локация'}
            </span>
            <MapPin className="h-3.5 w-3.5 text-red-400 shrink-0" />
          </button>

          {character.hudType === 'cctv' && (
            <div className="hidden md:flex items-center gap-2.5 text-[11px] font-mono bg-zinc-900/80 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                [REC]
              </span>
              <span>ZOOM 2.5x</span>
              <span>LASER 100%</span>
            </div>
          )}

          {character.hudType === 'speaker' && (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono bg-zinc-900/80 border border-rose-500/30 px-3 py-1.5 rounded-xl text-rose-400">
              <span>♫ SYNTH-POP 80s</span>
              <span>BASS 120BPM</span>
            </div>
          )}

          {character.hudType === 'thx' && (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono bg-zinc-900/80 border border-purple-500/30 px-3 py-1.5 rounded-xl text-purple-400">
              <span>📺 THX FREQ</span>
              <span>SMOKE: READY</span>
            </div>
          )}

          {character.hudType === 'skibidi' && (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono bg-zinc-900/80 border border-yellow-500/30 px-3 py-1.5 rounded-xl text-yellow-400">
              <span>☣️ TOILET RADAR</span>
              <span>DOP YES</span>
            </div>
          )}

          {character.hudType === 'astro' && (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono bg-zinc-900/80 border border-red-500/30 px-3 py-1.5 rounded-xl text-red-400">
              <span>🛸 WARP SPEED</span>
              <span>CLAWS ACTIVE</span>
            </div>
          )}

          {onCallCharacter && (
            <button
              onClick={onCallCharacter}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/80 to-emerald-900/60 text-emerald-300 hover:from-emerald-900 hover:to-emerald-800 hover:border-emerald-400 transition text-xs font-bold shadow-lg active:scale-95"
              title={isEn ? 'Voice call operative via radio' : 'Позвонить персонажу по голосовой рации'}
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              <span>{isEn ? 'Call' : 'Звонок'}</span>
            </button>
          )}

          {/* Auto-Voice Toggle Button */}
          <button
            onClick={() => setAutoVoiceEnabled(!autoVoiceEnabled)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-bold transition shadow active:scale-95 ${
              autoVoiceEnabled
                ? 'border-cyan-500/60 bg-cyan-950/70 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.35)]'
                : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
            title={
              autoVoiceEnabled
                ? isEn
                  ? 'Auto-voice enabled (Operatives speak replies out loud)'
                  : 'Авто-озвучка включена (Персонажи озвучивают ответы вслух)'
                : isEn
                ? 'Enable auto-voice for character replies'
                : 'Включить авто-озвучку ответов'
            }
          >
            <Volume2 className={`h-3.5 w-3.5 ${autoVoiceEnabled ? 'text-cyan-400 animate-pulse' : ''}`} />
            <span className="hidden sm:inline">{isEn ? 'Auto-Voice' : 'Авто-голос'}</span>
          </button>

          <button
            onClick={() => setIsDossierOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/50 hover:border-cyan-400 transition text-xs font-bold shadow"
            title={isEn ? 'Open canonical character dossier from Wiki' : 'Открыть каноническое досье персонажа из Wiki'}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Wiki Dossier' : 'Досье Wiki'}</span>
          </button>

          <button
            onClick={handleClearHistory}
            className="p-2 rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-500 transition shadow"
            title={isEn ? 'Clear history and restart chat' : 'Очистить диалог и начать заново'}
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border transition ${
              soundEnabled
                ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-400'
                : 'border-zinc-700 bg-zinc-900 text-zinc-500'
            }`}
            title={soundEnabled ? (isEn ? 'Sound effects enabled' : 'Звуковые эффекты включены') : (isEn ? 'Sound muted' : 'Звук выключен')}
          >
            <Volume2 className="h-4 w-4" />
          </button>

          <button
            id="btn-chat-open-settings"
            onClick={openSettings}
            className="p-2 rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white hover:border-red-500 hover:bg-zinc-800 transition shadow"
            title="Настройки / Settings"
          >
            <Settings className="h-4 w-4 text-red-400" />
          </button>
        </div>
      </div>

      {/* Gemini AI Status Ribbon */}
      <div className="relative z-10 flex items-center justify-between px-3 py-1.5 rounded-xl border border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md text-[11px] font-mono shadow-sm">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Gemini 3.5 Flash</span>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="text-zinc-300">
            {isThinking
              ? (language === 'ru' ? 'Нейросеть генерирует потоковый ответ...' : 'Streaming response live...')
              : (language === 'ru' ? 'Онлайн • Потоковый режим SSE' : 'Online • Live SSE Stream')}
          </span>
        </div>

        <button
          onClick={openSettings}
          className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-emerald-400 transition"
          title={isEn ? 'Change response length in settings' : 'Длина ответа в настройках'}
        >
          <span className="hidden sm:inline">{isEn ? 'Mode:' : 'Режим:'}</span>
          <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-semibold uppercase">
            {settings.responseLength}
          </span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div
        id="chat-messages-box"
        className="relative z-10 flex-1 overflow-y-auto space-y-3 rounded-2xl border border-zinc-800/80 bg-black/60 p-3 sm:p-4 backdrop-blur-md shadow-2xl"
      >
        {messages.map((msg, index) => {
          // If this is an in-flight model message that hasn't received tokens yet, skip bubble (typing indicator shows below)
          if (msg.role === 'model' && !msg.text) {
            return null;
          }

          const isUser = msg.role === 'user';
          const isLatestStreaming = isThinking && !isUser && index === messages.length - 1;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1 px-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {isUser ? (isEn ? 'You (Soldier)' : 'Ты (Боец)') : characterName}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[92%] sm:max-w-[80%] rounded-2xl p-3.5 sm:p-4 shadow-lg ${
                  isUser
                    ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white rounded-tr-none'
                    : `bg-zinc-950/90 border ${character.borderAccent} text-zinc-100 rounded-tl-none`
                }`}
              >
                {renderFormattedText(msg.text)}
                {isLatestStreaming && (
                  <span className="inline-block w-1.5 h-3.5 ml-1 bg-emerald-400 animate-pulse align-middle" />
                )}

                {/* Voice line playback for character messages */}
                {!isUser && msg.text && (
                  <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handlePlayMessageVoice(msg.id, msg.text)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium transition active:scale-95 ${
                        speakingMessageId === msg.id
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_8px_rgba(6,182,212,0.35)]'
                          : 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 hover:text-white'
                      }`}
                      title={isEn ? 'Listen to character voice' : 'Прослушать озвучку реплики'}
                    >
                      {speakingMessageId === msg.id ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-cyan-400" />
                          <span>{isEn ? 'Stop' : 'Стоп'}</span>
                          <span className="flex items-center gap-0.5 ml-1">
                            <span className="h-2 w-0.5 bg-cyan-400 animate-pulse" />
                            <span className="h-3 w-0.5 bg-cyan-400 animate-pulse delay-75" />
                            <span className="h-1.5 w-0.5 bg-cyan-400 animate-pulse delay-150" />
                          </span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{isEn ? 'Voice' : 'Озвучить'}</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500">
                      <span className="text-emerald-400/90 font-semibold flex items-center gap-1">
                        ⚡ Gemini 3.5 Flash
                      </span>
                      <span>•</span>
                      <span>{character.faction.toUpperCase()} // FX</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing / Processing indicator before first tokens arrive */}
        {isThinking && (!messages[messages.length - 1]?.text || messages[messages.length - 1]?.role === 'user') && (
          <div className="flex items-start gap-2">
            <div className="rounded-2xl rounded-tl-none border border-zinc-700 bg-zinc-950/90 p-3 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>{getTypingText()}</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Chips */}
      <div className="relative z-10 flex items-center gap-2 overflow-x-auto py-2 px-1 text-xs no-scrollbar">
        {getQuickActions().map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            className="shrink-0 rounded-full border border-zinc-700 bg-zinc-900/90 px-3 py-1 text-zinc-300 hover:border-emerald-500 hover:text-white transition active:scale-95"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Voice recording live indicator */}
      {(isRecordingVoice || isTranscribingVoice) && (
        <div className="relative z-10 mb-2 flex items-center justify-between px-3 py-2 rounded-xl bg-red-950/70 border border-red-500/50 backdrop-blur-md animate-pulse">
          <div className="flex items-center gap-2 text-xs font-mono text-red-300">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
            <span>
              {isTranscribingVoice
                ? isEn
                  ? 'Transcribing with Gemini 3.5...'
                  : 'Транскрипция через Gemini 3.5...'
                : isEn
                ? 'Recording... Tap mic again to finish'
                : 'Говорите... Нажмите микрофон для завершения'}
            </span>
          </div>
          {isRecordingVoice && (
            <div className="flex items-center gap-1 h-4">
              {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4].map((bar, i) => (
                <span
                  key={i}
                  style={{
                    height: `${Math.max(20, Math.min(100, Math.round(micVolume * 100 * bar)))}%`,
                  }}
                  className="w-1 bg-red-400 rounded-full transition-all duration-100"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Input Form */}
      <div className="relative z-10 mt-1 flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-950/90 p-2 backdrop-blur-md shadow-xl focus-within:border-emerald-500 transition">
        <input
          id="input-chat-message"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isEn
              ? `Message for [${character.indexNumber}] ${characterName} (or tap mic)...`
              : `Сообщение для [${character.indexNumber}] ${characterName} (или жми микрофон)...`
          }
          disabled={isThinking || isTranscribingVoice}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none disabled:opacity-50"
        />

        {/* Microphone Button with Gemini 3.5 Transcribe */}
        <button
          id="btn-chat-mic-record"
          type="button"
          onClick={handleToggleVoiceRecord}
          disabled={isThinking || isTranscribingVoice}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition active:scale-95 shrink-0 ${
            isTranscribingVoice
              ? 'bg-amber-600/30 border-amber-500/60 text-amber-300 animate-pulse'
              : isRecordingVoice
              ? 'bg-red-600 border-red-400 text-white ring-4 ring-red-500/40 animate-pulse'
              : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white hover:border-red-500'
          }`}
          title={
            isEn
              ? 'Voice Input (Powered by Gemini 3.5 Transcribe)'
              : 'Голосовой ввод (Нейросеть Gemini 3.5 Transcribe)'
          }
        >
          {isTranscribingVoice ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : isRecordingVoice ? (
            <Mic className="h-4 w-4" />
          ) : (
            <MicOff className="h-4 w-4" />
          )}
        </button>

        <button
          id="btn-send-chat-message"
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isThinking || isTranscribingVoice}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 shadow-md shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

      {/* Character Dossier Modal */}
      {isDossierOpen && (
        <div
          id="chat-dossier-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn"
          onClick={() => setIsDossierOpen(false)}
        >
          <div
            id="chat-dossier-modal-content"
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-950 p-5 sm:p-6 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              id="btn-close-chat-dossier"
              onClick={() => setIsDossierOpen(false)}
              className="absolute top-4 right-4 rounded-xl border border-zinc-700 bg-zinc-900 p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-700 text-3xl shadow-inner">
                {character.avatarIcon}
              </div>
              <div className="flex-1 min-w-0 pr-8">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-cyan-400 bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 rounded font-bold">
                    #{character.indexNumber}
                  </span>
                  <span className="font-mono text-xs text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded font-bold">
                    {characterFactionName}
                  </span>
                  {character.categoryName && (
                    <span className="font-mono text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                      {getLocalizedCategoryName(character.category, language)}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {characterName}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 font-medium">
                  {characterRole}
                </p>
              </div>
            </div>

            {/* Dossier Lore Paragraph */}
            <div className="my-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 mb-2 text-xs font-bold font-mono uppercase tracking-wider text-cyan-400">
                <BookOpen className="h-4 w-4" />
                <span>{isEn ? 'Canonical Skibidi Toilet Wiki Dossier' : 'Каноническое Досье Skibidi Toilet Wiki'}</span>
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {getLocalizedLore(character, language)}
              </p>
            </div>

            {/* Combat Abilities List */}
            {character.abilities && character.abilities.length > 0 && (
              <div className="my-4">
                <div className="flex items-center gap-2 mb-2 text-xs font-bold font-mono uppercase tracking-wider text-amber-400">
                  <Zap className="h-4 w-4" />
                  <span>{isEn ? `Combat Abilities & Equipment (${character.abilities.length})` : `Боевые Способности и Модули (${character.abilities.length})`}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getLocalizedAbilities(character.abilities, language).map((ability, idx) => (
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
              <span className="font-bold text-zinc-300">{isEn ? 'Field status & loadout: ' : 'Полевой статус и снаряжение: '}</span>
              <span>{getLocalizedStatus(character, language)}</span>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end pt-4 border-t border-zinc-800 mt-5">
              <button
                type="button"
                onClick={() => setIsDossierOpen(false)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 transition"
              >
                {isEn ? 'Back to comms' : 'Вернуться к диалогу'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Location Combat Sector Selector Modal */}
      <ChatLocationPickerModal
        isOpen={isLocationPickerOpen}
        onClose={() => setIsLocationPickerOpen(false)}
        currentLocationId={currentLocationId}
        onSelectLocation={handleSelectLocation}
        character={character}
        isAnimated={isBackgroundAnimated}
        onToggleAnimated={() => setIsBackgroundAnimated(!isBackgroundAnimated)}
        isAmbiencePlaying={isAmbiencePlaying}
        onToggleAmbience={handleToggleAmbience}
      />
    </div>
  );
};
