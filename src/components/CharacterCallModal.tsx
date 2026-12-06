import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  Wifi,
  ShieldCheck,
  Send,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { CharacterInfo } from '../types';
import {
  startRingtone,
  stopRingtone,
  playCallConnectSound,
  playCallEndSound,
  speakCharacterVoice,
  stopSpeaking,
  setupSpeechRecognition,
  unlockAudioAndVoices,
  VoicePreset,
} from '../utils/callAudio';
import { AudioRecorder } from '../utils/audioTranscriber';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getLocalizedCharacterName, getLocalizedRole } from '../i18n/characterLocalization';

interface CharacterCallModalProps {
  character: CharacterInfo;
  onClose: () => void;
}

const TACTICAL_QUICK_PHRASES_RU = [
  'Доложи обстановку в секторе!',
  'Скибидисты наступают, нужна помощь!',
  'Запрашиваю координаты Титанов!',
  'Где сейчас флот Астро?',
  'Оружие готово, жду указаний!',
  'Отбой тревоги, сектор зачищен!',
];

const TACTICAL_QUICK_PHRASES_EN = [
  'Report situation in sector!',
  'Toilets advancing, need immediate backup!',
  'Requesting Titan coordinates!',
  'Where is the Astro fleet now?',
  'Weapons hot, awaiting tactical orders!',
  'All clear, sector secured!',
];

export const CharacterCallModal: React.FC<CharacterCallModalProps> = ({ character, onClose }) => {
  const { language } = useLanguage();
  const { incrementStat, user } = useAuth();
  const isEn = language === 'en';
  const characterName = getLocalizedCharacterName(character, language);
  const characterRole = getLocalizedRole(character, language);
  const quickPhrases = isEn ? TACTICAL_QUICK_PHRASES_EN : TACTICAL_QUICK_PHRASES_RU;
  const hasTrackedCallRef = useRef<boolean>(false);

  const [callState, setCallState] = useState<'ringing' | 'connected' | 'ended'>('ringing');
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isCharacterSpeaking, setIsCharacterSpeaking] = useState<boolean>(false);
  const [isMicListening, setIsMicListening] = useState<boolean>(false);
  const [micSupported, setMicSupported] = useState<boolean>(true);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [lastCharacterLine, setLastCharacterLine] = useState<string>('');
  const [lastUserLine, setLastUserLine] = useState<string>('');
  const [isProcessingReply, setIsProcessingReply] = useState<boolean>(false);
  const [customInputText, setCustomInputText] = useState<string>('');
  const [voicePreset, setVoicePreset] = useState<VoicePreset | null>(null);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);

  const timerRef = useRef<any>(null);
  const recognizerRef = useRef<any>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const isMountedRef = useRef<boolean>(true);

  // Faction styling
  const isCameraman = character.faction === 'cameramen';
  const isSpeakerman = character.faction === 'speakermen';
  const isTvMan = character.faction === 'tvmen';
  const isSkibidi = character.faction === 'skibidi';
  const isAstro = character.faction === 'astro';

  const themeGlow = isSkibidi
    ? 'rgba(234, 88, 12, 0.35)'
    : isAstro
    ? 'rgba(168, 85, 247, 0.35)'
    : isTvMan
    ? 'rgba(147, 51, 234, 0.35)'
    : isSpeakerman
    ? 'rgba(239, 68, 68, 0.35)'
    : 'rgba(59, 130, 246, 0.35)';

  const themeBorder = isSkibidi
    ? 'border-orange-500/50'
    : isAstro
    ? 'border-purple-500/50'
    : isTvMan
    ? 'border-violet-500/50'
    : isSpeakerman
    ? 'border-red-500/50'
    : 'border-blue-500/50';

  // Start call lifecycle
  useEffect(() => {
    isMountedRef.current = true;
    unlockAudioAndVoices();
    startRingtone(character.faction);

    // Initial connection after ringing delay (1.8s for realistic dial tone)
    const connectTimeout = setTimeout(async () => {
      if (!isMountedRef.current) return;
      stopRingtone();
      playCallConnectSound(character.faction);
      setCallState('connected');

      if (!hasTrackedCallRef.current) {
        hasTrackedCallRef.current = true;
        incrementStat('voiceCallsCount', 1);
      }

      // Fetch initial greeting
      try {
        const res = await fetch('/api/voice-call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterId: character.id,
            isInitial: true,
            lang: language,
            userDossier: {
              callsign: user.callsign,
              faction: user.faction,
              rankTitle: user.stats.rankTitle,
              bio: user.bio,
            },
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (isMountedRef.current) {
            setLastCharacterLine(data.text);
            if (data.voicePreset) {
              setVoicePreset(data.voicePreset);
            }
            if (!soundMuted) {
              speakCharacterVoice(
                data.text,
                data.voicePreset || {
                  voiceName: 'Puck',
                  pitch: 1.0,
                  rate: 1.0,
                  fxPreset: character.faction as any,
                },
                () => {
                  if (isMountedRef.current) setIsCharacterSpeaking(true);
                },
                () => {
                  if (isMountedRef.current) setIsCharacterSpeaking(false);
                },
                language
              );
            }
          }
        }
      } catch (err) {
        console.warn('Initial voice greeting fetch failed', err);
      }
    }, 1800);

    return () => {
      isMountedRef.current = false;
      stopRingtone();
      stopSpeaking();
      clearTimeout(connectTimeout);
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognizerRef.current) recognizerRef.current.stop();
    };
  }, [character.id, language]);

  // Call duration counter
  useEffect(() => {
    if (callState === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Setup microphone speech recognition as fallback
  useEffect(() => {
    const rec = setupSpeechRecognition(
      (transcript) => {
        setIsMicListening(false);
        if (transcript.trim()) {
          handleSendVoiceMessage(transcript.trim());
        }
      },
      (err) => {
        console.warn('Speech recognition error:', err);
        setIsMicListening(false);
      },
      () => {
        setIsMicListening(false);
      },
      language
    );

    recognizerRef.current = rec;
    setMicSupported(AudioRecorder.isSupported() || rec.isSupported);

    return () => {
      audioRecorderRef.current?.cancel();
    };
  }, [language]);

  const handleToggleMic = async () => {
    if (isMicListening) {
      setIsMicListening(false);
      if (audioRecorderRef.current) {
        setIsTranscribing(true);
        try {
          const transcript = await audioRecorderRef.current.stopAndTranscribe(language);
          setIsTranscribing(false);
          if (transcript && transcript.trim()) {
            handleSendVoiceMessage(transcript.trim());
          }
        } catch (e) {
          console.warn('Audio recorder transcription error:', e);
          setIsTranscribing(false);
        }
      } else {
        recognizerRef.current?.stop();
      }
    } else {
      stopSpeaking();
      setIsCharacterSpeaking(false);
      setMicVolume(0);

      if (AudioRecorder.isSupported()) {
        try {
          audioRecorderRef.current = new AudioRecorder();
          await audioRecorderRef.current.start((vol) => {
            if (isMountedRef.current) {
              setMicVolume(vol);
            }
          });
          setIsMicListening(true);
          return;
        } catch (e) {
          console.warn('AudioRecorder start failed, falling back to speech recognition:', e);
          audioRecorderRef.current = null;
        }
      }

      if (recognizerRef.current?.isSupported) {
        setIsMicListening(true);
        recognizerRef.current?.start();
      }
    }
  };

  const handleSendVoiceMessage = async (text: string) => {
    if (!text.trim() || isProcessingReply) return;
    stopSpeaking();
    setIsCharacterSpeaking(false);
    setLastUserLine(text);
    setCustomInputText('');
    setIsProcessingReply(true);

    try {
      const res = await fetch('/api/voice-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: character.id,
          message: text,
          isInitial: false,
          lang: language,
          userDossier: {
            callsign: user.callsign,
            faction: user.faction,
            rankTitle: user.stats.rankTitle,
            bio: user.bio,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (isMountedRef.current) {
          setLastCharacterLine(data.text);
          const preset = data.voicePreset || voicePreset || {
            voiceName: 'Puck',
            pitch: 1.0,
            rate: 1.0,
            fxPreset: character.faction as any,
          };
          if (!soundMuted) {
            speakCharacterVoice(
              data.text,
              preset,
              () => {
                if (isMountedRef.current) setIsCharacterSpeaking(true);
              },
              () => {
                if (isMountedRef.current) setIsCharacterSpeaking(false);
              },
              language
            );
          }
        }
      }
    } catch (err) {
      console.error('Failed to get voice reply:', err);
    } finally {
      if (isMountedRef.current) {
        setIsProcessingReply(false);
      }
    }
  };

  const handleReplayLastLine = () => {
    if (!lastCharacterLine) return;
    unlockAudioAndVoices();
    if (soundMuted) setSoundMuted(false);
    const preset = voicePreset || {
      voiceName: 'Puck',
      pitch: 1.0,
      rate: 1.0,
      fxPreset: character.faction as any,
    };
    speakCharacterVoice(
      lastCharacterLine,
      preset,
      () => {
        if (isMountedRef.current) setIsCharacterSpeaking(true);
      },
      () => {
        if (isMountedRef.current) setIsCharacterSpeaking(false);
      },
      language
    );
  };

  const handleEndCall = () => {
    stopRingtone();
    stopSpeaking();
    playCallEndSound();
    setCallState('ended');
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div
      id="tactical-call-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300"
    >
      <div
        className={`relative flex flex-col w-full max-w-lg h-[92vh] max-h-[720px] rounded-3xl border ${themeBorder} bg-zinc-950/95 shadow-2xl overflow-hidden`}
        style={{ boxShadow: `0 0 50px ${themeGlow}` }}
      >
        {/* Top Tactical Status Bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider text-zinc-300 uppercase">
              {character.hudType.toUpperCase()} // {isEn ? 'TACTICAL COMMS' : 'ТАКТИЧЕСКИЙ КАНАЛ'}
            </span>
            <span className="hidden sm:inline-flex rounded bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.2 text-[8px] font-mono text-cyan-300 font-bold">
              ⚡ 3.8 LIVE & 3.5 STT
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs font-mono text-zinc-400">
              <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isEn ? 'ENCRYPTED' : 'ШИФРОВАН'}</span>
            </div>
            <button
              onClick={() => {
                setSoundMuted(!soundMuted);
                if (!soundMuted) stopSpeaking();
              }}
              title={soundMuted ? (isEn ? 'Unmute speaker' : 'Включить динамик') : (isEn ? 'Mute speaker' : 'Заглушить динамик')}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              {soundMuted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-zinc-300" />
              )}
            </button>
          </div>
        </div>

        {/* Main Calling Stage */}
        <div className="flex-1 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto">
          {/* Status & Call Timer */}
          <div className="text-center pt-2">
            {callState === 'ringing' ? (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono animate-pulse">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                <span>{isEn ? 'CALLING AGENT... LOCKING FREQUENCY' : 'ВЫЗОВ АГЕНТА... ПОДКЛЮЧЕНИЕ К ЧАСТОТЕ'}</span>
              </div>
            ) : callState === 'connected' ? (
              <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isEn ? 'LIVE' : 'НА СВЯЗИ'} • {formatTime(callDuration)}</span>
              </div>
            ) : (
              <div className="text-xs font-mono text-zinc-500">{isEn ? 'CALL TERMINATED' : 'СВЯЗЬ ЗАВЕРШЕНА'}</div>
            )}
          </div>

          {/* Character Visual Avatar & Radar / Audio Wave */}
          <div className="relative my-4 flex flex-col items-center justify-center">
            {/* Animated Radar pulse in ringing mode */}
            {callState === 'ringing' && (
              <div className="absolute inset-0 -m-6 rounded-full border border-zinc-700/50 animate-ping opacity-30" />
            )}

            {/* Speaking Glow Aura */}
            <div
              className={`relative flex items-center justify-center h-32 w-32 sm:h-36 sm:w-36 rounded-full border-2 ${themeBorder} bg-zinc-900/90 shadow-2xl transition-all duration-300 overflow-hidden ${
                isCharacterSpeaking ? 'scale-105 ring-4 ring-emerald-500/40' : ''
              }`}
            >
              <span className="text-6xl sm:text-7xl select-none filter drop-shadow">
                {character.avatarIcon}
              </span>

              {/* Scanline overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent pointer-events-none opacity-40 animate-pulse" />
            </div>

            {/* Name and Role */}
            <div className="mt-3 text-center">
              <h3 className="text-lg sm:text-xl font-black text-white tracking-wide">
                [{character.indexNumber}] {characterName}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-medium">{characterRole}</p>
            </div>

            {/* Dynamic Sound Waveform Visualizer */}
            <div className="flex items-center justify-center gap-1.5 h-10 mt-3 px-4 py-1.5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
              {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50, 80, 65].map((height, i) => {
                const active = isCharacterSpeaking || isMicListening;
                const dynamicHeight =
                  isMicListening && micVolume > 0
                    ? `${Math.max(18, Math.min(100, Math.round(micVolume * 100 * (0.6 + (i % 3) * 0.25))))}%`
                    : active
                    ? `${Math.max(15, height * (i % 2 === 0 ? 1 : 0.7))}%`
                    : '18%';
                return (
                  <span
                    key={i}
                    style={{ height: dynamicHeight }}
                    className={`w-1 sm:w-1.5 rounded-full transition-all duration-150 ${
                      isCharacterSpeaking
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                        : isMicListening
                        ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                        : 'bg-zinc-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Subtitles / Radio Broadcast Display */}
          <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3.5 backdrop-blur-md min-h-[90px] flex flex-col justify-center text-center">
            {isProcessingReply ? (
              <div className="flex items-center justify-center gap-2 text-xs font-mono text-emerald-400 animate-pulse">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>{isEn ? 'RECEIVING RADIO TRANSMISSION FROM AGENT...' : 'ПРИЁМ РАДИОСИГНАЛА ОТ АГЕНТА...'}</span>
              </div>
            ) : lastCharacterLine ? (
              <div>
                <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>{isEn ? 'RADIO BROADCAST' : 'РАДИОТРАНСЛЯЦИЯ'} {characterName.toUpperCase()}</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100 italic leading-relaxed">
                  «{lastCharacterLine}»
                </p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleReplayLastLine}
                    className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800/80 hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 border border-zinc-700/60 transition active:scale-95"
                    title={isEn ? 'Replay Voice' : 'Повторить голос'}
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{isEn ? 'Replay Voice' : 'Озвучить снова'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic">
                {isEn ? 'Waiting for voice audio link with operative...' : 'Ожидание голосового соединения с бойцом...'}
              </p>
            )}

            {lastUserLine && (
              <div className="mt-2 pt-2 border-t border-zinc-800 text-left text-[11px] text-zinc-400">
                <span className="font-mono text-blue-400">{isEn ? 'YOU:' : 'ВЫ:'}</span> {lastUserLine}
              </div>
            )}
          </div>

          {/* Quick Tactical Radio Phrases */}
          {callState === 'connected' && (
            <div className="w-full mt-3">
              <div className="text-[11px] font-mono text-zinc-400 mb-1.5 flex items-center justify-between">
                <span>{isEn ? 'TACTICAL RADIO COMMANDS:' : 'БЫСТРЫЕ КОМАНДЫ РАЦИИ:'}</span>
                <span className="text-zinc-500">{isEn ? 'click to transmit' : 'нажмите для отправки'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {quickPhrases.map((phrase, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendVoiceMessage(phrase)}
                    disabled={isProcessingReply}
                    className="text-xs px-2.5 py-1 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/60 transition active:scale-95 disabled:opacity-40"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Text Input Option for Quiet Environments */}
          {callState === 'connected' && (
            <div className="w-full mt-2 flex items-center gap-1.5">
              <input
                type="text"
                value={customInputText}
                onChange={(e) => setCustomInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendVoiceMessage(customInputText);
                }}
                placeholder={isEn ? 'Or type a combat transmission message...' : 'Или введите сообщение для рации...'}
                disabled={isProcessingReply}
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
              />
              <button
                onClick={() => handleSendVoiceMessage(customInputText)}
                disabled={!customInputText.trim() || isProcessingReply}
                className="p-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 transition"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Call Action Controls */}
        <div className="flex items-center justify-around px-6 py-4 border-t border-zinc-800/80 bg-zinc-900/80 backdrop-blur-md">
          {/* Mic Button (Voice Talking with Gemini 3.5 Transcribe) */}
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={handleToggleMic}
              disabled={callState !== 'connected' || !micSupported || isTranscribing}
              className={`flex h-14 w-14 items-center justify-center rounded-full transition-all shadow-lg active:scale-95 ${
                isTranscribing
                  ? 'bg-amber-600 text-white ring-4 ring-amber-500/50 animate-pulse'
                  : isMicListening
                  ? 'bg-red-600 text-white ring-4 ring-red-500/50 animate-pulse'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
              title={
                micSupported
                  ? isEn
                    ? 'Talk via microphone (Gemini 3.5 Transcribe)'
                    : 'Говорить в микрофон (Gemini 3.5 Transcribe)'
                  : isEn
                  ? 'Microphone not supported by browser'
                  : 'Микрофон не поддерживается браузером'
              }
            >
              {isTranscribing ? (
                <RefreshCw className="h-6 w-6 animate-spin" />
              ) : isMicListening ? (
                <Mic className="h-6 w-6" />
              ) : (
                <MicOff className="h-6 w-6" />
              )}
            </button>
            <span className="text-[10px] font-mono text-zinc-400">
              {isTranscribing
                ? isEn
                  ? 'TRANSCRIBING...'
                  : 'ТРАНСКРИПЦИЯ...'
                : isMicListening
                ? isEn
                  ? 'RECORDING...'
                  : 'ЗАПИСЬ...'
                : isEn
                ? 'MIC (GEMINI 3.5)'
                : 'МИКРОФОН (3.5)'}
            </span>
          </div>

          {/* End Call Button */}
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={handleEndCall}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-xl shadow-rose-900/30 active:scale-95"
              title={isEn ? 'End transmission' : 'Завершить вызов'}
            >
              <PhoneOff className="h-7 w-7" />
            </button>
            <span className="text-[10px] font-mono text-rose-400 font-bold">{isEn ? 'END' : 'СБРОС'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
