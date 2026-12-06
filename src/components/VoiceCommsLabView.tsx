import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowLeft,
  Users,
  Shield,
  Zap,
  PhoneCall,
  Flame,
  Search,
  Upload,
  RefreshCw,
  Sliders,
  CheckCircle2,
  Activity,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo, FactionId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useDailyRewards } from '../hooks/useDailyRewards';
import { getLocalizedCharacterName, getLocalizedRole } from '../i18n/characterLocalization';
import {
  playPttPressBeep,
  playPttReleaseRogerBeep,
  playRadioStaticBurst,
  playFrequencyTuneSound,
  drawLiveAudioCanvas,
} from '../utils/radioAudioFX';
import { AudioRecorder, transcribeAudioBlobDetailed } from '../utils/audioTranscriber';
import { speakCharacterVoice, stopSpeaking, unlockAudioAndVoices, VoicePreset } from '../utils/callAudio';

interface VoiceCommsLabViewProps {
  onBackToMenu: () => void;
  onCallCharacter: (character: CharacterInfo) => void;
  onSelectCharacterChat: (character: CharacterInfo) => void;
}

interface RadioLogEntry {
  id: string;
  timestamp: string;
  frequency: string;
  speaker: string;
  isUser: boolean;
  text: string;
  modelBadge: string;
  detectedCommand?: string | null;
  loreKeywords?: string[];
  voicePreset?: VoicePreset;
}

interface RadioFrequency {
  id: string;
  freq: string;
  nameRu: string;
  nameEn: string;
  faction: FactionId;
  color: string;
  glow: string;
  defaultCharId: string;
  descriptionRu: string;
  descriptionEn: string;
}

const FREQUENCIES: RadioFrequency[] = [
  {
    id: 'alliance',
    freq: '144.8 MHz',
    nameRu: 'Альянс VHF',
    nameEn: 'Alliance VHF',
    faction: 'cameramen',
    color: 'border-blue-500/60 bg-blue-950/40 text-blue-300',
    glow: 'rgba(59, 130, 246, 0.4)',
    defaultCharId: 'plungerman',
    descriptionRu: 'Штабная частота Камераменов и Спикерменов',
    descriptionEn: 'Tactical HQ for Cameramen and Speakermen',
  },
  {
    id: 'tvman',
    freq: '433.9 MHz',
    nameRu: 'TV-Void Канал',
    nameEn: 'TV-Void Band',
    faction: 'tvmen',
    color: 'border-purple-500/60 bg-purple-950/40 text-purple-300',
    glow: 'rgba(168, 85, 247, 0.4)',
    defaultCharId: 'titan_tvman_upgraded',
    descriptionRu: 'Шифрованный квантовый эфир телепортистов TV-Men',
    descriptionEn: 'Encrypted void teleportation channel of TV-Men',
  },
  {
    id: 'astro',
    freq: '915.0 MHz',
    nameRu: 'Астро Варп-Связь',
    nameEn: 'Astro Warp Comms',
    faction: 'astro',
    color: 'border-amber-500/60 bg-amber-950/40 text-amber-300',
    glow: 'rgba(245, 158, 11, 0.4)',
    defaultCharId: 'detainer_astro_toilet',
    descriptionRu: 'Флот космических захватчиков Астро и Детейнера',
    descriptionEn: 'Astro space invasion fleet & Detainer frequencies',
  },
  {
    id: 'skibidi',
    freq: '88.5 FM',
    nameRu: 'Скибиди Радио',
    nameEn: 'Skibidi Radio',
    faction: 'skibidi',
    color: 'border-orange-500/60 bg-orange-950/40 text-orange-300',
    glow: 'rgba(234, 88, 12, 0.4)',
    defaultCharId: 'gman_toilet_4',
    descriptionRu: 'Главная волна армии Джи-Мена и мутантов',
    descriptionEn: 'Main transmission wave of G-Man Toilet army',
  },
  {
    id: 'secret',
    freq: '000.0 SOS',
    nameRu: 'Секретный Агент SOS',
    nameEn: 'Secret Agent SOS',
    faction: 'neutral',
    color: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300',
    glow: 'rgba(16, 185, 129, 0.4)',
    defaultCharId: 'secret_agent',
    descriptionRu: 'Скрытый канал DaFuq!?Boom! и Таинственного Агента',
    descriptionEn: 'Hidden channel of DaFuq!?Boom! and the Secret Agent',
  },
];

const TACTICAL_VOICE_COMMANDS_RU = [
  { text: 'Вызови Титана Камерамена!', label: '⚡ Вызов Титана', cmd: 'call_titan' },
  { text: 'Запрашиваю срочный смыв врага!', label: '🚽 Запрос смыва', cmd: 'request_flush' },
  { text: 'Доложи обстановку в секторе!', label: '📡 Доклад базы', cmd: 'status_report' },
  { text: 'Красная тревога: флот Астро близко!', label: '🚨 Красная тревога', cmd: 'red_alert' },
  { text: 'Сменить скин на боевой костюм!', label: '👕 Сменить скин', cmd: 'switch_skin' },
];

const TACTICAL_VOICE_COMMANDS_EN = [
  { text: 'Deploy Titan Cameraman immediately!', label: '⚡ Call Titan', cmd: 'call_titan' },
  { text: 'Request emergency flush on enemy squad!', label: '🚽 Flush Request', cmd: 'request_flush' },
  { text: 'Report tactical status in this sector!', label: '📡 Status Report', cmd: 'status_report' },
  { text: 'Red alert: Astro warp signatures detected!', label: '🚨 Red Alert', cmd: 'red_alert' },
  { text: 'Switch to upgraded armor skin!', label: '👕 Switch Skin', cmd: 'switch_skin' },
];

export const VoiceCommsLabView: React.FC<VoiceCommsLabViewProps> = ({
  onBackToMenu,
  onCallCharacter,
  onSelectCharacterChat,
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const isEn = language === 'en';
  const { getEquippedSkinForCharacter } = useDailyRewards();

  // Active Frequency & Contact
  const [activeFreq, setActiveFreq] = useState<RadioFrequency>(FREQUENCIES[0]);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterInfo>(() => {
    return CHARACTERS.find((c) => c.id === FREQUENCIES[0].defaultCharId) || CHARACTERS[0];
  });
  const [characterSearch, setCharacterSearch] = useState('');
  const [isCharPickerOpen, setIsCharPickerOpen] = useState(false);

  // Audio State & Recording
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isLiveGenerating, setIsLiveGenerating] = useState(false);
  const [isCharacterSpeaking, setIsCharacterSpeaking] = useState(false);
  const [liveVolume, setLiveVolume] = useState(0);
  const [audioMuted, setAudioMuted] = useState(false);

  // Voice Modulator Mode
  const [modulatorMode, setModulatorMode] = useState<'radio' | 'bass' | 'tvglitch' | 'warp'>('radio');

  // Logs and telemetry
  const [radioLogs, setRadioLogs] = useState<RadioLogEntry[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      frequency: FREQUENCIES[0].freq,
      speaker: 'Gemini 3.8 Live Radio Core',
      isUser: false,
      text: isEn
        ? 'Tactical audio channel initialized. Gemini 3.8 Live & 3.5 Transcribe models online.'
        : 'Тактический аудиоканал инициализирован. Модели Gemini 3.8 Live и 3.5 Transcribe онлайн.',
      modelBadge: 'gemini-3.8-live',
      loreKeywords: ['Альянс', 'Радиосвязь', '3.8 Live'],
    },
  ]);
  const [lastCommandNotice, setLastCommandNotice] = useState<string | null>(null);

  // Canvas visualizer refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const tacticalCommands = isEn ? TACTICAL_VOICE_COMMANDS_EN : TACTICAL_VOICE_COMMANDS_RU;
  const equippedSkin = getEquippedSkinForCharacter(selectedCharacter.id);

  // Switch frequency
  const handleSelectFrequency = (freq: RadioFrequency) => {
    setActiveFreq(freq);
    playFrequencyTuneSound();
    playRadioStaticBurst(70);

    const defaultChar = CHARACTERS.find((c) => c.id === freq.defaultCharId);
    if (defaultChar) {
      setSelectedCharacter(defaultChar);
    }
  };

  // Canvas visualizer loop
  useEffect(() => {
    isMountedRef.current = true;
    unlockAudioAndVoices();

    const canvas = canvasRef.current;
    if (!canvas) return;

    let phase = 0;
    const dummyData = new Uint8Array(64);

    const renderLoop = () => {
      if (!isMountedRef.current || !canvas) return;

      const analyser = audioRecorderRef.current?.getAnalyser();
      if (analyser) {
        analyser.getByteFrequencyData(dummyData);
      } else {
        // Procedural ambient radar wave
        phase += 0.05;
        for (let i = 0; i < dummyData.length; i++) {
          if (isCharacterSpeaking) {
            dummyData[i] = Math.min(255, Math.floor(130 + Math.sin(phase * 2 + i * 0.3) * 110 + Math.random() * 30));
          } else if (isTransmitting) {
            dummyData[i] = Math.min(255, Math.floor(liveVolume * 220 + Math.sin(phase + i * 0.2) * 40));
          } else {
            // Idle subtle whisper
            dummyData[i] = Math.floor(10 + Math.sin(phase + i * 0.15) * 8);
          }
        }
      }

      drawLiveAudioCanvas(canvas, dummyData, {
        primaryColor: activeFreq.color.includes('purple')
          ? '#c084fc'
          : activeFreq.color.includes('amber')
          ? '#fbbf24'
          : activeFreq.color.includes('orange')
          ? '#fb923c'
          : activeFreq.color.includes('emerald')
          ? '#34d399'
          : '#38bdf8',
        glowColor: activeFreq.glow,
        barCount: 36,
      });

      animFrameRef.current = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      isMountedRef.current = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      stopSpeaking();
      audioRecorderRef.current?.cancel();
    };
  }, [activeFreq, isCharacterSpeaking, isTransmitting, liveVolume]);

  // Start Push-to-Talk Transmission
  const startPttTransmission = async () => {
    stopSpeaking();
    setIsCharacterSpeaking(false);
    playPttPressBeep();
    playRadioStaticBurst(50);
    setIsTransmitting(true);
    setLiveVolume(0);

    try {
      audioRecorderRef.current = new AudioRecorder();
      await audioRecorderRef.current.start((vol) => {
        if (isMountedRef.current) setLiveVolume(vol);
      });
    } catch (err) {
      console.warn('Microphone start warning:', err);
    }
  };

  // Release Push-to-Talk Transmission
  const stopPttTransmission = async () => {
    if (!isTransmitting) return;
    setIsTransmitting(false);
    playPttReleaseRogerBeep();

    if (audioRecorderRef.current) {
      setIsTranscribing(true);
      try {
        const detailedResult = await audioRecorderRef.current.stopAndTranscribe(language);
        setIsTranscribing(false);

        const spokenText = detailedResult?.trim() || '';
        if (spokenText) {
          handleTransmitMessage(spokenText);
        }
      } catch (err) {
        console.warn('Audio transcription failed:', err);
        setIsTranscribing(false);
      }
    }
  };

  // Transmit text message to Gemini 3.8 Live backend
  const handleTransmitMessage = async (text: string) => {
    if (!text.trim()) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const userLog: RadioLogEntry = {
      id: `user-${Date.now()}`,
      timestamp: userTime,
      frequency: activeFreq.freq,
      speaker: isEn ? 'Tactical Operator (You)' : 'Тактический оператор (Вы)',
      isUser: true,
      text: text.trim(),
      modelBadge: 'gemini-3.5-transcribe',
    };

    setRadioLogs((prev) => [userLog, ...prev]);
    setIsLiveGenerating(true);

    try {
      const response = await fetch('/api/live-comms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: selectedCharacter.id,
          frequency: activeFreq.freq,
          message: text.trim(),
          lang: language,
          userDossier: {
            callsign: user.callsign,
            faction: user.faction,
            rankTitle: user.stats.rankTitle,
            bio: user.bio,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsLiveGenerating(false);

        if (data.detectedCommand) {
          handleExecuteVoiceCommand(data.detectedCommand);
        }

        const replyLog: RadioLogEntry = {
          id: `reply-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          frequency: activeFreq.freq,
          speaker: getLocalizedCharacterName(selectedCharacter, language),
          isUser: false,
          text: data.replyText,
          modelBadge: 'gemini-3.8-live',
          loreKeywords: data.loreKeywords || [],
          voicePreset: data.voicePreset,
          detectedCommand: data.detectedCommand,
        };

        setRadioLogs((prev) => [replyLog, ...prev]);

        // Speak response out loud
        if (!audioMuted) {
          playRadioStaticBurst(60);
          speakCharacterVoice(
            data.replyText,
            data.voicePreset || {
              voiceName: 'Puck',
              pitch: 1.0,
              rate: 1.0,
              fxPreset: selectedCharacter.faction as any,
            },
            () => {
              if (isMountedRef.current) setIsCharacterSpeaking(true);
            },
            () => {
              if (isMountedRef.current) {
                setIsCharacterSpeaking(false);
                playPttReleaseRogerBeep();
              }
            },
            language
          );
        }
      } else {
        setIsLiveGenerating(false);
      }
    } catch (err) {
      console.warn('Live comms fetch error:', err);
      setIsLiveGenerating(false);
    }
  };

  // Handle detected voice command
  const handleExecuteVoiceCommand = (cmd: string) => {
    let notice = '';
    if (cmd === 'call_titan') {
      notice = isEn ? '⚡ Voice command: TITAN SQUAD DEPLOYED!' : '⚡ Голосовая команда: ТИТАНЫ ВЫДВИНУЛИСЬ В БОЙ!';
    } else if (cmd === 'request_flush') {
      notice = isEn ? '🚽 Voice command: EMERGENCY FLUSH PROTOCOL ACTIVE!' : '🚽 Голосовая команда: ПРОТОКОЛ СМЫВА АКТИВИРОВАН!';
    } else if (cmd === 'status_report') {
      notice = isEn ? '📡 Voice command: ALLIANCE SECTOR REPORT COMPILED!' : '📡 Голосовая команда: ДОКЛАД СЕКТОРА ПОЛУЧЕН!';
    } else if (cmd === 'red_alert') {
      notice = isEn ? '🚨 Voice command: RED ALERT INITIALIZED!' : '🚨 Голосовая команда: КРАСНАЯ ТРЕВОГА ОБЪЯВЛЕНА!';
    } else if (cmd === 'switch_skin') {
      notice = isEn ? '👕 Voice command: ARMOR SKIN SYNCHRONIZED!' : '👕 Голосовая команда: СКИН БРОНИ СИНХРОНИЗИРОВАН!';
    }
    setLastCommandNotice(notice);
    setTimeout(() => setLastCommandNotice(null), 5000);
  };

  // File upload test bench for Gemini 3.5 Transcribe
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsTranscribing(true);
    try {
      const detailed = await transcribeAudioBlobDetailed(file, language);
      setIsTranscribing(false);

      if (detailed.text) {
        handleTransmitMessage(detailed.text);
      }
    } catch (err: any) {
      console.warn('File transcription error:', err);
      setIsTranscribing(false);
      alert(isEn ? 'Failed to transcribe audio file.' : 'Не удалось расшифровать аудиофайл.');
    }
  };

  const filteredCharacters = CHARACTERS.filter((c) => {
    const name = (isEn ? (c as any).nameEn || c.name : c.name).toLowerCase();
    const query = characterSearch.toLowerCase();
    return name.includes(query) || c.faction.includes(query);
  });

  return (
    <div
      id="voice-comms-lab-screen"
      className="relative flex min-h-screen w-full flex-col bg-zinc-950/95 text-white pb-24"
    >
      {/* HEADER WITH FREQUENCY AND ENGINE HUD */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-3 sm:px-6 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="btn-voice-lab-back"
              onClick={onBackToMenu}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-900/90 text-zinc-300 hover:border-zinc-500 hover:text-white transition active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Radio className="h-4 w-4 text-cyan-400 animate-pulse" />
                  <span>{isEn ? 'TACTICAL VOICE COMMS' : 'ТАКТИЧЕСКАЯ РАЦИЯ'}</span>
                </h1>
                <span className="rounded bg-gradient-to-r from-cyan-600 to-blue-600 border border-cyan-400/50 px-1.5 py-0.2 text-[8px] sm:text-[9px] font-mono font-bold text-white shadow-sm">
                  GEMINI 3.8 LIVE & 3.5 TRANSCRIBE
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">
                {isEn
                  ? 'Real-time conversational audio radio station & neural speech transcription'
                  : 'Живая голосовая рация реального времени и нейросетевая транскрипция речи'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Mute Toggle */}
            <button
              id="btn-voice-lab-mute"
              onClick={() => {
                setAudioMuted(!audioMuted);
                if (!audioMuted) stopSpeaking();
              }}
              className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
                audioMuted
                  ? 'border-red-500/50 bg-red-950/60 text-red-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
              title={audioMuted ? (isEn ? 'Unmute voice' : 'Включить звук') : isEn ? 'Mute voice' : 'Заглушить'}
            >
              {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {/* Quick Call Button */}
            <button
              id="btn-voice-lab-start-call"
              onClick={() => onCallCharacter(selectedCharacter)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/60 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 px-3 py-1.5 text-xs font-bold transition active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>{isEn ? 'Direct Call' : 'Боевой Звонок'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* DETECTED COMMAND BANNER */}
      {lastCommandNotice && (
        <div className="bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 px-4 py-2 text-center text-xs font-black uppercase tracking-wider text-black animate-pulse shadow-md">
          {lastCommandNotice}
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-3 sm:p-5">
        {/* TOP FREQUENCY TUNER BAR */}
        <section
          id="frequency-tuner-bar"
          className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3 backdrop-blur-md shadow-lg"
        >
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-zinc-800/70">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                {isEn ? 'TACTICAL RADIO FREQUENCIES' : 'БОЕВЫЕ РАДИОЧАСТОТЫ'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                3.8 LIVE ONLINE
              </span>
              <span>•</span>
              <span className="text-cyan-300 font-bold">3.5 TRANSCRIBE READY</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {FREQUENCIES.map((freq) => {
              const isSelected = activeFreq.id === freq.id;
              return (
                <button
                  key={freq.id}
                  id={`btn-freq-${freq.id}`}
                  onClick={() => handleSelectFrequency(freq)}
                  className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all active:scale-95 cursor-pointer ${
                    isSelected
                      ? `${freq.color} shadow-[0_0_15px_${freq.glow}] scale-[1.02]`
                      : 'border-zinc-800/80 bg-zinc-900/60 hover:bg-zinc-850 text-zinc-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-mono font-black">{freq.freq}</span>
                    {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />}
                  </div>
                  <span className="text-[11px] font-bold truncate w-full mt-0.5">
                    {isEn ? freq.nameEn : freq.nameRu}
                  </span>
                  <span className="text-[9px] text-zinc-500 truncate w-full">
                    {isEn ? freq.descriptionEn : freq.descriptionRu}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ACTIVE HERO CONTACT & WAVEFORM VISUALIZER */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {/* CONTACT INFO CARD */}
          <div
            id="active-contact-card"
            className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3.5 sm:p-4 backdrop-blur-md shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {isEn ? 'ACTIVE CALLSIGN' : 'ПОЗЫВНОЙ НА СВЯЗИ'}
                </span>
                <span className="rounded bg-zinc-800/90 border border-zinc-700 px-1.5 py-0.2 text-[9px] font-mono text-cyan-300">
                  {activeFreq.freq}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border-2 border-zinc-700 text-3xl shadow-inner group-hover:scale-105 transition">
                  {equippedSkin ? equippedSkin.avatarIcon : selectedCharacter.avatarIcon}
                  {isCharacterSpeaking && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-base font-black text-white truncate">
                      {equippedSkin
                        ? isEn
                          ? equippedSkin.nameEn
                          : equippedSkin.name
                        : getLocalizedCharacterName(selectedCharacter, language)}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 block truncate">
                    {getLocalizedRole(selectedCharacter, language)} • {selectedCharacter.factionName}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="rounded bg-zinc-800/80 px-1.5 py-0.2 text-[9px] font-mono text-zinc-400">
                      [{selectedCharacter.indexNumber}]
                    </span>
                    {equippedSkin && (
                      <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.2 text-[8px] font-mono text-amber-300 font-bold">
                        ⭐ {isEn ? 'SKIN' : 'СКИН'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-4 flex gap-2">
              <button
                id="btn-switch-contact"
                onClick={() => setIsCharPickerOpen(true)}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900/90 hover:bg-zinc-800 px-2.5 py-2 text-xs font-bold text-zinc-200 transition active:scale-95 cursor-pointer text-center"
              >
                {isEn ? 'Change Hero' : 'Сменить бойца'}
              </button>
              <button
                id="btn-open-hero-chat"
                onClick={() => onSelectCharacterChat(selectedCharacter)}
                className="rounded-xl border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 px-3 py-2 text-xs font-bold text-cyan-300 transition active:scale-95 cursor-pointer"
                title={isEn ? 'Open full chat' : 'Открыть чат'}
              >
                {isEn ? 'Chat' : 'Чат'}
              </button>
            </div>
          </div>

          {/* REAL-TIME AUDIO OSCILLOSCOPE / SPECTRUM CANVAS */}
          <div
            id="oscilloscope-container"
            className="md:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3.5 backdrop-blur-md shadow-lg flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  {isEn ? 'NEURAL AUDIO WAVEFORM VISUALIZER' : 'НЕЙРО-ОСЦИЛЛОГРАФ И СПЕКТР ЗВУКА'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
                <span>SIGNAL:</span>
                <span className="text-emerald-400 font-bold">-64 dBm</span>
              </div>
            </div>

            {/* CANVAS */}
            <div className="relative w-full h-28 sm:h-32 rounded-xl overflow-hidden border border-zinc-800/80 bg-black/60 shadow-inner">
              <canvas
                ref={canvasRef}
                width={500}
                height={128}
                className="w-full h-full block"
              />
              <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-zinc-950/70 backdrop-blur-sm rounded px-1.5 py-0.5 border border-zinc-800 text-[9px] font-mono text-zinc-300">
                {isTransmitting ? (
                  <span className="text-red-400 font-bold flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
                    MIC RECORDING (3.5 TRANSCRIBE)
                  </span>
                ) : isCharacterSpeaking ? (
                  <span className="text-cyan-300 font-bold flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                    LIVE VOCAL RESPONSE (3.8 LIVE)
                  </span>
                ) : isLiveGenerating ? (
                  <span className="text-amber-300 font-bold">GEMINI 3.8 LIVE PROCESSING...</span>
                ) : (
                  <span className="text-zinc-500">RADIO FREQUENCY MONITORING</span>
                )}
              </div>
            </div>

            {/* MODULATOR MODE SELECTOR */}
            <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-400 flex items-center gap-1">
                <Sliders className="h-3 w-3 text-cyan-400" />
                {isEn ? 'VOICE FILTER:' : 'ФИЛЬТР ГОЛОСА:'}
              </span>
              <div className="flex gap-1">
                {(['radio', 'bass', 'tvglitch', 'warp'] as const).map((mode) => (
                  <button
                    key={mode}
                    id={`btn-filter-${mode}`}
                    onClick={() => {
                      setModulatorMode(mode);
                      playRadioStaticBurst(40);
                    }}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase transition cursor-pointer ${
                      modulatorMode === mode
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                        : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300 border border-zinc-800'
                    }`}
                  >
                    {mode === 'radio'
                      ? 'Radio'
                      : mode === 'bass'
                      ? 'Bass'
                      : mode === 'tvglitch'
                      ? 'TV-Glitch'
                      : 'Astro-Warp'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PUSH-TO-TALK & TRANSMISSION CONTROLS */}
        <section
          id="ptt-walkie-talkie-controls"
          className="rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 p-4 sm:p-5 backdrop-blur-md shadow-[0_0_25px_rgba(6,182,212,0.15)] flex flex-col items-center justify-center text-center"
        >
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white flex items-center justify-center gap-2">
              <Radio className="h-4 w-4 text-cyan-400" />
              <span>{isEn ? 'PUSH-TO-TALK WALKIE-TALKIE' : 'ТАКТИЧЕСКАЯ РАЦИЯ PUSH-TO-TALK'}</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isEn
                ? 'Hold button to speak into mic • Automatically transcribed by Gemini 3.5 Transcribe and answered by Gemini 3.8 Live'
                : 'Зажмите кнопку и говорите в микрофон • Речь дословно расшифрует Gemini 3.5 Transcribe, а боец ответит через Gemini 3.8 Live'}
            </p>
          </div>

          {/* GIANT TACTILE PTT BUTTON */}
          <div className="my-2 relative flex items-center justify-center">
            <button
              id="btn-ptt-main-trigger"
              onMouseDown={startPttTransmission}
              onMouseUp={stopPttTransmission}
              onTouchStart={(e) => {
                e.preventDefault();
                startPttTransmission();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                stopPttTransmission();
              }}
              className={`relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-4 transition-all duration-200 active:scale-90 cursor-pointer shadow-2xl ${
                isTransmitting
                  ? 'border-red-500 bg-red-600 text-white shadow-[0_0_40px_rgba(239,68,68,0.7)] scale-105 animate-pulse'
                  : isTranscribing || isLiveGenerating
                  ? 'border-amber-500 bg-amber-600/30 text-amber-300 animate-pulse'
                  : 'border-cyan-500/70 bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 text-white hover:border-cyan-300 hover:shadow-[0_0_35px_rgba(6,182,212,0.5)]'
              }`}
            >
              {isTransmitting ? (
                <div className="flex flex-col items-center">
                  <Mic className="h-9 w-9 text-white animate-bounce" />
                  <span className="text-[10px] font-mono font-black uppercase mt-1">REC</span>
                </div>
              ) : isTranscribing ? (
                <div className="flex flex-col items-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-amber-300" />
                  <span className="text-[9px] font-mono font-bold mt-1">3.5 STT</span>
                </div>
              ) : isLiveGenerating ? (
                <div className="flex flex-col items-center">
                  <Sparkles className="h-8 w-8 animate-spin text-cyan-300" />
                  <span className="text-[9px] font-mono font-bold mt-1">3.8 LIVE</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Mic className="h-9 w-9 text-white" />
                  <span className="text-[10px] font-mono font-black uppercase mt-1">
                    {isEn ? 'HOLD PTT' : 'РАЦИЯ'}
                  </span>
                </div>
              )}
            </button>
          </div>

          <p className="text-[11px] font-mono text-zinc-400 mt-2">
            {isTransmitting
              ? isEn
                ? '🔴 Transmitting... Release to dispatch transmission!'
                : '🔴 Запись голоса... Отпустите для отправки бойцу!'
              : isTranscribing
              ? isEn
                ? '🎙️ Gemini 3.5 Transcribe recognizing spoken lore...'
                : '🎙️ Gemini 3.5 Transcribe расшифровывает боевой лор...'
              : isLiveGenerating
              ? isEn
                ? '⚡ Gemini 3.8 Live synthesizing tactical voice reply...'
                : '⚡ Gemini 3.8 Live формирует ответ...'
              : isEn
              ? 'Press & hold to speak over the radio'
              : 'Зажмите кнопку и говорите в рацию'}
          </p>

          {/* ONE-TAP TACTICAL VOICE COMMAND SHORTCUTS */}
          <div className="mt-4 w-full border-t border-zinc-800/80 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                {isEn ? 'ONE-TAP VOICE COMMANDS' : 'БЫСТРЫЕ ГОЛОСОВЫЕ КОМАНДЫ'}
              </span>
              <label
                htmlFor="audio-file-upload-input"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer underline"
              >
                <Upload className="h-3 w-3" />
                <span>{isEn ? 'Upload Audio' : 'Загрузить аудиофайл'}</span>
              </label>
              <input
                id="audio-file-upload-input"
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {tacticalCommands.map((cmd, idx) => (
                <button
                  key={idx}
                  id={`btn-cmd-quick-${idx}`}
                  onClick={() => handleTransmitMessage(cmd.text)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/90 hover:border-cyan-500/50 hover:bg-zinc-850 px-2.5 py-1.5 text-[11px] font-bold text-zinc-200 hover:text-cyan-300 transition active:scale-95 cursor-pointer shadow"
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RADIO TRANSMISSION CHATTER LOG */}
        <section
          id="radio-transmission-log"
          className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3.5 sm:p-4 backdrop-blur-md shadow-lg"
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800/80">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-cyan-400" />
              <h4 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-white">
                {isEn ? 'RADIO CHATTER LOG' : 'ЖУРНАЛ РАДИОПЕРЕГОВОРОВ'}
              </h4>
              <span className="rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.2 text-[9px] font-mono text-zinc-400">
                {radioLogs.length}
              </span>
            </div>

            <button
              onClick={() => {
                setRadioLogs([]);
                playRadioStaticBurst(30);
              }}
              className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{isEn ? 'Clear' : 'Очистить'}</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {radioLogs.map((log) => (
              <div
                key={log.id}
                className={`rounded-xl border p-3 transition ${
                  log.isUser
                    ? 'border-blue-500/30 bg-blue-950/20 ml-4 sm:ml-8'
                    : 'border-zinc-800 bg-zinc-900/60 mr-4 sm:mr-8'
                }`}
              >
                <div className="flex items-center justify-between mb-1 text-[10px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-zinc-300">{log.speaker}</span>
                    <span className="text-zinc-500">[{log.frequency}]</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-zinc-800/90 border border-zinc-700 px-1 py-0.2 text-[8px] text-cyan-300 font-bold">
                      {log.modelBadge}
                    </span>
                    <span className="text-zinc-500">{log.timestamp}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-zinc-200 font-sans leading-relaxed">
                  {log.text}
                </p>

                {/* Lore Keywords & Command Badges */}
                {log.loreKeywords && log.loreKeywords.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-mono text-zinc-500">LORE:</span>
                    {log.loreKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="rounded bg-cyan-950/70 border border-cyan-500/30 px-1.5 py-0.2 text-[8px] font-mono text-cyan-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                {/* Replay voice button for character replies */}
                {!log.isUser && (
                  <div className="mt-2 flex items-center justify-end">
                    <button
                      onClick={() => {
                        stopSpeaking();
                        playRadioStaticBurst(40);
                        speakCharacterVoice(
                          log.text,
                          log.voicePreset || {
                            voiceName: 'Puck',
                            pitch: 1.0,
                            rate: 1.0,
                            fxPreset: selectedCharacter.faction as any,
                          },
                          () => setIsCharacterSpeaking(true),
                          () => setIsCharacterSpeaking(false),
                          language
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2 py-0.5 text-[9px] font-mono font-bold transition cursor-pointer"
                    >
                      <Play className="h-2.5 w-2.5" />
                      <span>{isEn ? 'Replay Voice' : 'Повторить голос'}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* MODAL: CHARACTER CONTACT SELECTOR (PICK FROM 217+ HEROES) */}
      {isCharPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
          <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-800 p-3.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {isEn ? 'Select Radio Contact' : 'Выбор бойца на связи'}
                </h3>
              </div>
              <button
                onClick={() => setIsCharPickerOpen(false)}
                className="rounded-lg bg-zinc-800 p-1 text-zinc-400 hover:text-white transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* SEARCH */}
            <div className="p-3 border-b border-zinc-800 bg-zinc-950/50">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={characterSearch}
                  onChange={(e) => setCharacterSearch(e.target.value)}
                  placeholder={isEn ? 'Search heroes, titans...' : 'Поиск персонажей, титанов...'}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900/90 pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* LIST */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filteredCharacters.slice(0, 40).map((char) => (
                <div
                  key={char.id}
                  onClick={() => {
                    setSelectedCharacter(char);
                    setIsCharPickerOpen(false);
                    playFrequencyTuneSound();
                  }}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 p-2 hover:border-cyan-500/50 hover:bg-zinc-800/80 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{char.avatarIcon}</span>
                    <div>
                      <div className="text-xs font-bold text-white">
                        {getLocalizedCharacterName(char, language)}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400">
                        {char.factionName} • [{char.indexNumber}]
                      </div>
                    </div>
                  </div>
                  <span className="rounded bg-zinc-800 px-2 py-1 text-[10px] font-mono text-cyan-300 font-bold">
                    {isEn ? 'Connect' : 'Связаться'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
