import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  ArrowLeft,
  MessageSquare,
  Zap,
  Award,
  Video,
  Sparkles,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  AlertTriangle,
  Radio,
  Users,
  Target,
  Flame,
  Skull,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  InterrogationCase,
  Suspect,
  generateInterrogationCase,
  PRESET_QUESTIONS,
  QuestionPreset,
  generateSuspectAnswer,
  GroupChatMessage,
} from '../data/interrogationCases';
import {
  playParasiteGlitchSound,
  playDisinfectionZapSound,
  playVictorySound,
  playAlarmBuzzerSound,
} from '../utils/interrogationAudio';

interface InterrogationViewProps {
  onBackToMenu: () => void;
}

const MAX_MESSAGES = 20;

export const InterrogationView: React.FC<InterrogationViewProps> = ({ onBackToMenu }) => {
  const { t, language } = useLanguage();
  const isRu = language === 'ru';

  // Game stats
  const [score, setScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('skibidi_detective_score') || '0', 10);
    } catch {
      return 0;
    }
  });
  const [streak, setStreak] = useState<number>(0);
  const [caseRound, setCaseRound] = useState<number>(1);
  const [creatorMode, setCreatorMode] = useState<boolean>(true); // Default ON for TikTok/Shorts recording

  // Current case state
  const [currentCase, setCurrentCase] = useState<InterrogationCase>(() =>
    generateInterrogationCase(1)
  );

  // 20-message hard budget limit
  const [messagesLeft, setMessagesLeft] = useState<number>(MAX_MESSAGES);

  // Unified Group Chat State
  const [selectedTarget, setSelectedTarget] = useState<'all' | 1 | 2 | 3>('all');
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [isTypingAnswer, setIsTypingAnswer] = useState<boolean>(false);
  const [typingSuspectName, setTypingSuspectName] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<GroupChatMessage[]>(() => {
    const c = generateInterrogationCase(1);
    return createInitialGroupMessages(c, isRu);
  });

  // Verdict state
  const [verdictModalSuspect, setVerdictModalSuspect] = useState<Suspect | null>(null);
  const [verdictResult, setVerdictResult] = useState<{
    status: 'victory' | 'defeat';
    selectedSuspect: Suspect;
    realInfectedSuspect: Suspect;
  } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Helper to generate initial group chat messages
  function createInitialGroupMessages(c: InterrogationCase, russian: boolean): GroupChatMessage[] {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return [
      {
        id: `sys_start_${Date.now()}`,
        senderType: 'system',
        senderName: russian ? 'СИСТЕМА БЕЗОПАСНОСТИ АЛЬЯНСА' : 'ALLIANCE SECURITY MAINFRAME',
        senderAvatar: '',
        text: russian
          ? `🚨 РЕЖИМ ХАРДКОР: ПАРАЗИТ ЗАСЕЛ ВНУТРЬ КОРПУСА. Внешних показателей и датчиков стресса нет! Подозреваемые изолированы в общем чате. У вас ровно 20 сообщений. Задавайте вопросы, ищите нестыковки в хронологии и нажмите «УБИТЬ АГЕНТА С ПАРАЗИТОМ»!`
          : `🚨 HARDCORE DETECTIVE: PARASITE IS BURROWED DEEP INSIDE. Zero external sensors or stress meters! All suspects are detained in the shared chat. You have exactly 20 messages. Cross-examine alibis and click "KILL AGENT WITH PARASITE"!`,
        timestamp: time,
        systemType: 'warning',
      },
      {
        id: `suspect_greet_1_${Date.now()}`,
        senderType: 'suspect',
        suspectNumber: 1,
        suspectId: c.suspects[0].id,
        senderName: c.suspects[0].character.name,
        senderAvatar: c.suspects[0].character.avatarIcon,
        senderColor: 'text-cyan-400',
        text: russian
          ? `*Вытягивается по стойке смирно* «Инспектор! Я готов ответить на любые вопросы штаба. Мой процессор чист!»`
          : `*Snaps to military attention* "Inspector! Ready for command verification. My cyber-core is clean!"`,
        timestamp: time,
      },
      {
        id: `suspect_greet_2_${Date.now()}`,
        senderType: 'suspect',
        suspectNumber: 2,
        suspectId: c.suspects[1].id,
        senderName: c.suspects[1].character.name,
        senderAvatar: c.suspects[1].character.avatarIcon,
        senderColor: 'text-amber-400',
        text: russian
          ? `*Оглядывается по сторонам* «Почему нас изолировали в общем канале?! Кто-то из нас троих притащил скрытого паразита с передовой?!»`
          : `*Glances around* "Why are we locked together in this comms bay?! Did one of us harbor a covert parasite from the front?!"`,
        timestamp: time,
      },
      {
        id: `suspect_greet_3_${Date.now()}`,
        senderType: 'suspect',
        suspectNumber: 3,
        suspectId: c.suspects[2].id,
        senderName: c.suspects[2].character.name,
        senderAvatar: c.suspects[2].character.avatarIcon,
        senderColor: 'text-emerald-400',
        text: russian
          ? `*Сжимает кулаки* «Задавайте вопросы быстрее, инспектор. Моему взводу нужно возвращаться на оборону восточного сектора!»`
          : `*Tightens mechanical fists* "Ask your questions swiftly, Inspector. My squad needs to resume sector defense!"`,
        timestamp: time,
      },
    ];
  }

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTypingAnswer]);

  // Save score to local storage
  useEffect(() => {
    try {
      localStorage.setItem('skibidi_detective_score', score.toString());
    } catch {
      // ignore
    }
  }, [score]);

  // Inspector rank based on score
  const getInspectorRank = (currentScore: number) => {
    if (currentScore >= 800) {
      return {
        titleRu: 'ЛЕГЕНДАРНЫЙ ОХОТНИК НА ПАРАЗИТОВ 🏆',
        titleEn: 'LEGENDARY PARASITE HUNTER 🏆',
        color: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
      };
    }
    if (currentScore >= 400) {
      return {
        titleRu: 'ГЛАВНЫЙ ИНКВИЗИТОР АЛЬЯНСА ⚡',
        titleEn: 'CHIEF ALLIANCE INQUISITOR ⚡',
        color: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
      };
    }
    if (currentScore >= 150) {
      return {
        titleRu: 'СТАРШИЙ ДЕТЕКТИВ-ИНСПЕКТОР 🛡️',
        titleEn: 'SENIOR DETECTIVE INSPECTOR 🛡️',
        color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
      };
    }
    return {
      titleRu: 'СТАЖЕР-ДОЗНАВАТЕЛЬ 🔍',
      titleEn: 'ROOKIE INQUISITOR 🔍',
      color: 'text-zinc-300 border-zinc-700 bg-zinc-800/80',
    };
  };

  const rank = getInspectorRank(score);

  // Handle starting a new case
  const handleStartNewCase = () => {
    const nextRound = caseRound + 1;
    const newCase = generateInterrogationCase(nextRound);
    setCaseRound(nextRound);
    setCurrentCase(newCase);
    setMessagesLeft(MAX_MESSAGES);
    setSelectedTarget('all');
    setVerdictResult(null);
    setVerdictModalSuspect(null);
    setIsTypingAnswer(false);
    setTypingSuspectName(null);
    setChatMessages(createInitialGroupMessages(newCase, isRu));
  };

  // Run sequential replies from all 3 suspects in the unified chat
  const runSequentialGroupAnswers = (
    question: QuestionPreset | { id: string; promptRu: string; promptEn: string; type: string }
  ) => {
    setIsTypingAnswer(true);
    const suspects = currentCase.suspects;

    // Suspect 1 answers
    setTypingSuspectName(suspects[0].character.name);
    setTimeout(() => {
      const ans1 = generateSuspectAnswer(suspects[0], question, isRu ? 'ru' : 'en', suspects);

      setChatMessages((prev) => [
        ...prev,
        {
          id: `ans_1_${Date.now()}`,
          senderType: 'suspect',
          suspectId: suspects[0].id,
          suspectNumber: 1,
          senderName: suspects[0].character.name,
          senderAvatar: suspects[0].character.avatarIcon,
          senderColor: 'text-cyan-400',
          text: ans1.text,
          isGlitched: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Suspect 2 answers
      setTypingSuspectName(suspects[1].character.name);
      setTimeout(() => {
        const ans2 = generateSuspectAnswer(suspects[1], question, isRu ? 'ru' : 'en', suspects);

        setChatMessages((prev) => [
          ...prev,
          {
            id: `ans_2_${Date.now()}`,
            senderType: 'suspect',
            suspectId: suspects[1].id,
            suspectNumber: 2,
            senderName: suspects[1].character.name,
            senderAvatar: suspects[1].character.avatarIcon,
            senderColor: 'text-amber-400',
            text: ans2.text,
            isGlitched: false,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);

        // Suspect 3 answers
        setTypingSuspectName(suspects[2].character.name);
        setTimeout(() => {
          const ans3 = generateSuspectAnswer(suspects[2], question, isRu ? 'ru' : 'en', suspects);

          setChatMessages((prev) => [
            ...prev,
            {
              id: `ans_3_${Date.now()}`,
              senderType: 'suspect',
              suspectId: suspects[2].id,
              suspectNumber: 3,
              senderName: suspects[2].character.name,
              senderAvatar: suspects[2].character.avatarIcon,
              senderColor: 'text-emerald-400',
              text: ans3.text,
              isGlitched: false,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);

          setIsTypingAnswer(false);
          setTypingSuspectName(null);
        }, 650);
      }, 650);
    }, 450);
  };

  // Run answer from a specific targeted suspect in the unified chat
  const runTargetedSuspectAnswer = (
    targetNum: 1 | 2 | 3,
    question: QuestionPreset | { id: string; promptRu: string; promptEn: string; type: string }
  ) => {
    setIsTypingAnswer(true);
    const targetIdx = targetNum - 1;
    const targetSuspect = currentCase.suspects[targetIdx];
    const colors = ['text-cyan-400', 'text-amber-400', 'text-emerald-400'];
    setTypingSuspectName(targetSuspect.character.name);

    setTimeout(() => {
      const ans = generateSuspectAnswer(
        targetSuspect,
        question,
        isRu ? 'ru' : 'en',
        currentCase.suspects
      );

      setChatMessages((prev) => [
        ...prev,
        {
          id: `ans_${targetNum}_${Date.now()}`,
          senderType: 'suspect',
          suspectId: targetSuspect.id,
          suspectNumber: targetNum,
          senderName: targetSuspect.character.name,
          senderAvatar: targetSuspect.character.avatarIcon,
          senderColor: colors[targetIdx],
          text: ans.text,
          isGlitched: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Unprompted reaction from another suspect (35% chance)
      if (Math.random() < 0.35) {
        const otherIdx = (targetIdx + 1 + Math.floor(Math.random() * 2)) % 3;
        const otherSuspect = currentCase.suspects[otherIdx];
        const otherNum = (otherIdx + 1) as 1 | 2 | 3;

        setTimeout(() => {
          const interjectionText = isRu
            ? `*Оглядывается на Номера #${targetNum}* «Инспектор, обратите внимание на его показания. Сверьте время в журнале дежурств!»`
            : `*Glances at Suspect #${targetNum}* "Inspector, take note of his statement. Cross-check the timestamp in the duty log!"`;

          setChatMessages((prev) => [
            ...prev,
            {
              id: `interject_${otherNum}_${Date.now()}`,
              senderType: 'suspect',
              suspectId: otherSuspect.id,
              suspectNumber: otherNum,
              senderName: otherSuspect.character.name,
              senderAvatar: otherSuspect.character.avatarIcon,
              senderColor: colors[otherIdx],
              text: interjectionText,
              isGlitched: false,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setIsTypingAnswer(false);
          setTypingSuspectName(null);
        }, 550);
      } else {
        setIsTypingAnswer(false);
        setTypingSuspectName(null);
      }
    }, 500);
  };

  // Handle asking a preset question
  const handleAskPresetQuestion = (question: QuestionPreset) => {
    if (messagesLeft <= 0 || isTypingAnswer) return;

    // Deduct 1 message
    setMessagesLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next <= 3 && next > 0) {
        playAlarmBuzzerSound();
      }
      return next;
    });

    const qText = isRu ? question.promptRu : question.promptEn;

    // Add inspector message to group chat
    const inspMsg: GroupChatMessage = {
      id: `insp_${Date.now()}`,
      senderType: 'inspector',
      senderName: isRu ? 'ИНСПЕКТОР (ВЫ)' : 'INSPECTOR (YOU)',
      senderAvatar: '',
      target: selectedTarget,
      text: qText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, inspMsg]);

    if (selectedTarget === 'all') {
      runSequentialGroupAnswers(question);
    } else {
      runTargetedSuspectAnswer(selectedTarget, question);
    }
  };

  // Handle asking a custom question
  const handleAskCustomQuestion = () => {
    if (!customQuestion.trim() || messagesLeft <= 0 || isTypingAnswer) return;

    const userText = customQuestion.trim();
    setCustomQuestion('');

    // Deduct 1 message
    setMessagesLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next <= 3 && next > 0) {
        playAlarmBuzzerSound();
      }
      return next;
    });

    // Add inspector message to group chat
    const inspMsg: GroupChatMessage = {
      id: `insp_${Date.now()}`,
      senderType: 'inspector',
      senderName: isRu ? 'ИНСПЕКТОР (ВЫ)' : 'INSPECTOR (YOU)',
      senderAvatar: '',
      target: selectedTarget,
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, inspMsg]);

    // Analyze custom question to choose appropriate dialogue response
    const lower = userText.toLowerCase();
    let pseudoType: any = 'default';
    if (
      lower.includes('кто') ||
      lower.includes('предател') ||
      lower.includes('шпион') ||
      lower.includes('who') ||
      lower.includes('traitor') ||
      lower.includes('suspect')
    ) {
      pseudoType = 'accuse';
    } else if (
      lower.includes('ше') ||
      lower.includes('neck') ||
      lower.includes('спин') ||
      lower.includes('затыл') ||
      lower.includes('поверни')
    ) {
      pseudoType = 'neck';
    } else if (
      lower.includes('что дел') ||
      lower.includes('10 мин') ||
      lower.includes('где был') ||
      lower.includes('action')
    ) {
      pseudoType = 'action';
    } else if (
      lower.includes('бункер') ||
      lower.includes('70') ||
      lower.includes('лаборатор') ||
      lower.includes('bunker')
    ) {
      pseudoType = 'bunker70';
    } else if (
      lower.includes('гимн') ||
      lower.includes('песн') ||
      lower.includes('пой') ||
      lower.includes('sing') ||
      lower.includes('song')
    ) {
      pseudoType = 'anthem';
    } else if (
      lower.includes('лозунг') ||
      lower.includes('девиз') ||
      lower.includes('код') ||
      lower.includes('motto')
    ) {
      pseudoType = 'motto';
    } else if (lower.includes('отряд') || lower.includes('команд') || lower.includes('squad')) {
      pseudoType = 'squad';
    }

    const pseudoQuestion = {
      id: `custom_${Date.now()}`,
      promptRu: userText,
      promptEn: userText,
      type: pseudoType,
    };

    if (selectedTarget === 'all') {
      runSequentialGroupAnswers(pseudoQuestion);
    } else {
      runTargetedSuspectAnswer(selectedTarget, pseudoQuestion);
    }
  };

  // Handle submitting the final verdict ("Убить агента с паразитом")
  const handleConfirmVerdict = (suspect: Suspect) => {
    setVerdictModalSuspect(null);

    const realInfected = currentCase.suspects[currentCase.infectedSuspectIndex];

    if (suspect.isInfected) {
      // VICTORY!
      playDisinfectionZapSound();
      setTimeout(() => {
        playVictorySound();
      }, 400);

      setScore((prev) => prev + 100);
      setStreak((prev) => prev + 1);
      setVerdictResult({
        status: 'victory',
        selectedSuspect: suspect,
        realInfectedSuspect: realInfected,
      });
    } else {
      // DEFEAT!
      playAlarmBuzzerSound();
      setTimeout(() => {
        playParasiteGlitchSound();
      }, 400);

      setStreak(0);
      setVerdictResult({
        status: 'defeat',
        selectedSuspect: suspect,
        realInfectedSuspect: realInfected,
      });
    }
  };

  const suspectColors = ['text-cyan-400', 'text-amber-400', 'text-emerald-400'];

  return (
    <div
      id="interrogation-view-container"
      className="relative flex min-h-screen w-full flex-col bg-zinc-950 text-white overflow-x-hidden font-sans"
    >
      {/* Background High-Tech Grid & Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-20 bg-[radial-gradient(#a855f7_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-purple-950/20 via-transparent to-black/95" />

      {/* TIKTOK / SHORTS CREATOR MODE BANNER */}
      {creatorMode && (
        <div
          id="tiktok-viral-header-banner"
          className="relative z-30 w-full bg-gradient-to-r from-red-600 via-amber-500 to-purple-600 p-2 text-center shadow-lg border-b border-white/20 animate-pulse"
        >
          <div className="flex items-center justify-center gap-2 flex-wrap text-black font-black text-xs sm:text-sm tracking-wider uppercase drop-shadow">
            <span className="bg-black text-white px-2 py-0.5 rounded-full text-xs font-mono">
              🔴 LIVE CHAT
            </span>
            <span>{t.interrogation.whoIsInfectedBanner}</span>
            <span className="bg-black text-yellow-300 px-2 py-0.5 rounded font-black text-xs">
              [ 1 ] [ 2 ] [ 3 ]
            </span>
          </div>
        </div>
      )}

      {/* TOP TACTICAL NAVIGATION BAR */}
      <header className="relative z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 flex-wrap">
          {/* Back & Title */}
          <div className="flex items-center gap-3">
            <button
              id="btn-back-to-menu"
              onClick={onBackToMenu}
              className="flex items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/90 px-3.5 py-2 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800 active:scale-95 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4 text-red-400" />
              <span>{t.backToMenu}</span>
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <ShieldAlert className="h-5 w-5 text-purple-400 animate-pulse" />
                <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                  {t.interrogation.title}
                </h1>
                <span className="rounded bg-red-500/20 border border-red-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-red-300 flex items-center gap-1">
                  <Flame className="h-3 w-3 text-red-400" />
                  {t.interrogation.hardModeBadge}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono">
                {isRu ? currentCase.caseTitleRu : currentCase.caseTitleEn} •{' '}
                {isRu ? currentCase.locationRu : currentCase.locationEn}
              </p>
            </div>
          </div>

          {/* Quick HUD Counters: Rank, Score, Streak, Creator Mode Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {/* Rank badge */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${rank.color}`}
              title={t.interrogation.inspectorRank}
            >
              <Award className="h-3.5 w-3.5" />
              <span>{isRu ? rank.titleRu : rank.titleEn}</span>
            </div>

            {/* Score & Streak */}
            <div className="flex items-center gap-2 rounded-xl bg-zinc-900/90 border border-zinc-800 px-3 py-1 font-mono text-xs">
              <span className="text-zinc-400">{t.interrogation.score}:</span>
              <span className="font-bold text-amber-400">{score}</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-400">{t.interrogation.streak}:</span>
              <span className="font-bold text-emerald-400">🔥 {streak}</span>
            </div>

            {/* Creator Mode Toggle */}
            <button
              id="btn-toggle-creator-mode"
              onClick={() => setCreatorMode(!creatorMode)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                creatorMode
                  ? 'border-red-500 bg-red-500/20 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                  : 'border-zinc-700 bg-zinc-900/80 text-zinc-400 hover:text-white'
              }`}
              title={t.interrogation.creatorModeDesc}
            >
              <Video className="h-3.5 w-3.5 text-red-400" />
              <span className="hidden md:inline">{t.interrogation.creatorMode}</span>
            </button>

            {/* New Investigation */}
            <button
              id="btn-new-investigation"
              onClick={handleStartNewCase}
              className="flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-600/20 px-3 py-1.5 text-xs font-bold text-purple-300 transition hover:bg-purple-600/30 hover:border-purple-400 active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5 text-purple-400" />
              <span>{t.interrogation.newInvestigation}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="relative z-10 flex-1 px-2.5 py-3 sm:px-6 pb-24 sm:pb-8 max-w-7xl mx-auto w-full flex flex-col gap-3 sm:gap-4">
        {/* TOP SUSPECT DOCK: 3 SUSPECTS IN THE ROOM (RESPONSIVE DOCK FOR MOBILE) */}
        <section className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {currentCase.suspects.map((suspect) => {
            const isTargeted = selectedTarget === suspect.suspectNumber;

            return (
              <div
                key={suspect.id}
                id={`suspect-dock-card-${suspect.suspectNumber}`}
                className={`relative flex flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border sm:border-2 p-2 sm:p-4 backdrop-blur-md transition-all duration-200 ${
                  isTargeted
                    ? 'border-purple-500 bg-purple-950/30 shadow-[0_0_20px_rgba(168,85,247,0.3)] ring-1 ring-purple-400'
                    : 'border-zinc-800 bg-zinc-950/85 hover:border-zinc-700'
                }`}
              >
                {/* Header row: Number Tag + Target Selector */}
                <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <span className="rounded-md sm:rounded-lg bg-red-600 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 font-black text-[10px] sm:text-xs tracking-wider text-white shadow">
                      #{suspect.suspectNumber}
                    </span>
                    {isTargeted && (
                      <span className="text-[10px] text-purple-300 font-bold hidden sm:inline">
                        🎯 ЦЕЛЬ
                      </span>
                    )}
                  </div>

                  <span className="hidden sm:inline-block rounded-full bg-zinc-900/90 px-2 py-0.5 text-[9px] font-mono text-zinc-400 border border-zinc-800">
                    {isRu ? 'ПАРАЗИТ ВНУТРИ' : 'INTERNAL PARASITE'}
                  </span>
                </div>

                {/* Avatar & Character Identity */}
                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-3 mb-1.5 sm:mb-3 text-center sm:text-left">
                  <div className="relative h-10 w-10 sm:h-13 sm:w-13 shrink-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow flex items-center justify-center">
                    <img
                      src={suspect.character.avatarIcon}
                      alt={suspect.character.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-sm sm:text-lg font-black text-zinc-600 -z-10">
                      {suspect.character.name.charAt(0)}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 w-full">
                    <h4 className="font-black text-xs sm:text-sm text-white truncate">
                      {suspect.character.name}
                    </h4>
                    <p className="hidden sm:block text-[11px] text-zinc-400 truncate">{suspect.character.role}</p>
                    <span className="hidden sm:inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800/90 text-zinc-300 mt-0.5">
                      {suspect.character.factionName}
                    </span>
                  </div>
                </div>

                {/* Target Toggle Button */}
                <button
                  id={`btn-target-suspect-dock-${suspect.suspectNumber}`}
                  onClick={() =>
                    setSelectedTarget(selectedTarget === suspect.suspectNumber ? 'all' : suspect.suspectNumber)
                  }
                  className={`w-full text-[10px] sm:text-xs font-bold py-1 px-1 rounded-lg border transition mb-1 sm:mb-2 active:scale-95 ${
                    isTargeted
                      ? 'bg-purple-600 border-purple-400 text-white shadow'
                      : 'bg-zinc-800/90 border-zinc-700 text-zinc-300 hover:text-white'
                  }`}
                >
                  {isTargeted ? (isRu ? '🎯 ВЫБРАН' : '🎯 TARGET') : (isRu ? 'Спросить' : 'Ask')}
                </button>

                {/* Note (Desktop only to keep mobile super clean) */}
                <div className="hidden sm:block mb-3 rounded-xl bg-black/40 border border-zinc-800/80 p-2 text-[11px] text-zinc-400 leading-relaxed font-mono">
                  {isRu
                    ? '🔍 Внешние показатели чисты. Паразит скрыт внутри процессора.'
                    : '🔍 External diagnostics clean. Parasite hidden inside core.'}
                </div>

                {/* Single Verdict Button: УБИТЬ АГЕНТА С ПАРАЗИТОМ */}
                <div className="mt-auto">
                  <button
                    id={`btn-verdict-${suspect.suspectNumber}`}
                    onClick={() => setVerdictModalSuspect(suspect)}
                    className={`w-full flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl border border-red-500 bg-gradient-to-r from-red-700 via-red-600 to-red-700 py-1.5 sm:py-2.5 px-1 text-[10px] sm:text-xs font-black uppercase tracking-wider text-white shadow transition hover:brightness-110 active:scale-95 ${
                      messagesLeft === 0 ? 'animate-bounce shadow-[0_0_20px_rgba(239,68,68,0.8)]' : ''
                    }`}
                  >
                    <Skull className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-300 shrink-0" />
                    <span className="truncate">{isRu ? 'УБИТЬ' : 'KILL'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* UNIFIED SHARED INTERROGATION CHAT (ОДИН ОБЩИЙ ЧАТ, 20 СООБЩЕНИЙ) */}
        <section
          id="shared-interrogation-chat-container"
          className="flex-1 flex flex-col rounded-2xl border-2 border-purple-500/40 bg-zinc-950/90 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.15)] overflow-hidden min-h-[380px]"
        >
          {/* Chat Header HUD: Title & 20-Message Limit Quota */}
          <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-3 sm:px-4 py-2.5 sm:py-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-purple-600/30 border border-purple-500/50 text-purple-300">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-black text-xs sm:text-base text-white uppercase tracking-wider">
                    {t.interrogation.sharedChatTitle}
                  </h3>
                  <span className="rounded bg-purple-500/20 text-purple-300 text-[9px] font-mono px-1.5 py-0.2 border border-purple-500/30">
                    LIVE
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-zinc-400">
                  {t.interrogation.sharedChatSubtitle}
                </p>
              </div>
            </div>

            {/* 20 MESSAGE LIMIT HUD COUNTER */}
            <div
              id="message-limit-hud"
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-1 font-mono ${
                messagesLeft <= 3
                  ? 'border-red-500 bg-red-950/60 text-red-200 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                  : messagesLeft <= 8
                  ? 'border-amber-500/60 bg-amber-950/40 text-amber-200'
                  : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              }`}
            >
              <div className="flex flex-col items-end">
                <div className="flex items-center gap-1 text-[11px] font-bold">
                  <MessageSquare className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.interrogation.messagesRemaining}:</span>
                  <span className="font-black text-white">
                    {messagesLeft} / {MAX_MESSAGES}
                  </span>
                </div>
                {/* Visual Progress Meter */}
                <div className="w-16 sm:w-24 h-1 bg-zinc-800 rounded-full overflow-hidden mt-0.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      messagesLeft <= 3
                        ? 'bg-red-500'
                        : messagesLeft <= 8
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${(messagesLeft / MAX_MESSAGES) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CRITICAL WARNING IF OUT OF MESSAGES */}
          {messagesLeft === 0 && (
            <div className="bg-red-600/90 px-4 py-2 text-center text-xs font-black uppercase tracking-wider text-white flex items-center justify-center gap-2 animate-pulse">
              <AlertTriangle className="h-4 w-4 text-yellow-300" />
              <span>{t.interrogation.messagesOutWarning}</span>
            </div>
          )}

          {/* CHAT LOG STREAM */}
          <div
            id="shared-chat-stream"
            className="flex-1 min-h-[340px] max-h-[460px] overflow-y-auto p-4 space-y-3 font-mono text-xs bg-black/50"
          >
            {chatMessages.map((msg) => {
              if (msg.senderType === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-purple-500/40 bg-purple-950/30 p-3 text-xs leading-relaxed text-purple-200"
                  >
                    <div className="flex items-center justify-between mb-1 text-[11px] font-bold opacity-80">
                      <span className="flex items-center gap-1.5">
                        <Radio className="h-3.5 w-3.5" />
                        <span>{msg.senderName}</span>
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                );
              }

              if (msg.senderType === 'inspector') {
                const targetText =
                  msg.target === 'all'
                    ? t.interrogation.targetAll
                    : `${t.interrogation.targetSuspect} #${msg.target}`;

                return (
                  <div key={msg.id} className="flex flex-col items-end space-y-1">
                    <div className="flex items-center gap-2 text-[10px] text-purple-300 font-bold">
                      <span className="bg-purple-600/30 border border-purple-500/40 px-2 py-0.5 rounded-md">
                        {isRu ? 'ВЫ' : 'YOU'} ➔ {targetText}
                      </span>
                      <span className="text-zinc-500">{msg.timestamp}</span>
                    </div>
                    <div className="max-w-[85%] rounded-2xl rounded-tr-none border border-purple-500/50 bg-purple-900/40 px-4 py-2.5 text-white shadow-md leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              // Normal clean Suspect reply (No giveaway red boxes)
              const suspectNumber = msg.suspectNumber || 1;

              return (
                <div key={msg.id} className="flex items-start gap-2.5 max-w-[88%]">
                  {/* Suspect Avatar */}
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow mt-0.5 flex items-center justify-center">
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-zinc-600 -z-10">
                      #{suspectNumber}
                    </span>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="rounded bg-zinc-800 text-zinc-300 px-1.5 py-0.2 font-black text-[9px]">
                        #{suspectNumber}
                      </span>
                      <span className={`font-bold ${msg.senderColor || 'text-zinc-200'}`}>
                        {msg.senderName}
                      </span>
                      <span className="text-zinc-500 text-[10px]">{msg.timestamp}</span>
                    </div>

                    <div className="rounded-2xl rounded-tl-none px-4 py-2.5 text-xs leading-relaxed border border-zinc-800 bg-zinc-900/80 text-zinc-200">
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing status indicator */}
            {isTypingAnswer && (
              <div className="flex items-center gap-2 text-zinc-400 text-xs italic pl-1 animate-pulse">
                <div className="h-2 w-2 rounded-full bg-purple-500 animate-bounce" />
                <div className="h-2 w-2 rounded-full bg-purple-500 animate-bounce [animation-delay:0.2s]" />
                <div className="h-2 w-2 rounded-full bg-purple-500 animate-bounce [animation-delay:0.4s]" />
                <span>
                  {typingSuspectName || 'Подозреваемые'} {isRu ? 'отвечает...' : 'is typing...'}
                </span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* CHAT CONTROLS: TARGET SELECTION, PRESET PROMPTS & INPUT FIELD */}
          <div className="border-t border-zinc-800 bg-zinc-900/90 p-3 sm:p-4 space-y-3">
            {/* Target Selector Buttons */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Target className="h-3.5 w-3.5 text-purple-400" />
                <span>Кому адресовать:</span>
              </span>

              {/* All 3 */}
              <button
                id="btn-target-all"
                onClick={() => setSelectedTarget('all')}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                  selectedTarget === 'all'
                    ? 'border-purple-400 bg-purple-600 text-white shadow'
                    : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>{t.interrogation.targetAll}</span>
              </button>

              {/* Individual suspect pills */}
              {currentCase.suspects.map((s) => {
                const isSelected = selectedTarget === s.suspectNumber;
                return (
                  <button
                    key={s.id}
                    id={`btn-target-${s.suspectNumber}`}
                    onClick={() => setSelectedTarget(s.suspectNumber)}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                      isSelected
                        ? 'border-purple-400 bg-purple-600 text-white shadow'
                        : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:text-white'
                    }`}
                  >
                    <span className="rounded bg-black/40 px-1 text-[10px]">#{s.suspectNumber}</span>
                    <span className="truncate max-w-[100px]">{s.character.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Tactical Question Preset Prompts (Horizontal swipe strip on mobile) */}
            <div className="space-y-1 sm:space-y-1.5">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-purple-400" />
                  <span>{t.interrogation.premadeQuestionsTitle}:</span>
                </span>
                <span className="text-[9px] text-zinc-500 sm:hidden">Свайп →</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap">
                {PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    id={`btn-preset-q-${q.id}`}
                    onClick={() => handleAskPresetQuestion(q)}
                    disabled={messagesLeft <= 0 || isTypingAnswer}
                    className="flex items-center gap-1 rounded-xl border border-zinc-700/80 bg-zinc-950/90 px-2.5 py-1.5 text-[11px] sm:text-xs text-zinc-200 hover:border-purple-400 hover:bg-zinc-800 transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    <span>{isRu ? q.labelRu : q.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input Field: Send message button ONLY */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="input-custom-interrogation-question"
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAskCustomQuestion();
                  }}
                  disabled={messagesLeft <= 0 || isTypingAnswer}
                  placeholder={
                    messagesLeft <= 0
                      ? isRu
                        ? '⛔ Лимит исчерпан! Выберите «Убить агента»!'
                        : '⛔ Limit reached! Choose "Kill Agent"!'
                      : t.interrogation.customQuestionPlaceholder
                  }
                  className="w-full rounded-xl border border-zinc-700 bg-black/70 px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none disabled:opacity-50 font-sans min-h-[42px]"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[9px] sm:text-[10px] text-zinc-500">
                  [{messagesLeft}]
                </span>
              </div>

              {/* Кнопка "Отправить сообщение" */}
              <button
                id="btn-send-custom-question"
                onClick={handleAskCustomQuestion}
                disabled={!customQuestion.trim() || messagesLeft <= 0 || isTypingAnswer}
                className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-purple-500 bg-purple-600 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-bold text-white transition hover:bg-purple-500 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 min-h-[42px]"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.interrogation.customQuestionSend}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* CONFIRM VERDICT MODAL */}
      {verdictModalSuspect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl border-2 border-red-500 bg-zinc-950 p-6 shadow-[0_0_50px_rgba(239,68,68,0.4)]">
            <div className="flex items-center gap-3 mb-3 text-red-400">
              <Skull className="h-6 w-6 animate-pulse" />
              <h3 className="text-lg font-black tracking-wider uppercase">
                {t.interrogation.verdictConfirmTitle}
              </h3>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed mb-4 font-mono">
              {isRu
                ? `Вы уверены, что хотите ликвидировать агента [#${verdictModalSuspect.suspectNumber}] ${verdictModalSuspect.character.name}? Паразит скрыт глубоко внутри корпуса. Если боец окажется невинным, настоящий диверсант сбежит!`
                : `Are you certain you want to eliminate operative [#${verdictModalSuspect.suspectNumber}] ${verdictModalSuspect.character.name}? The parasite is burrowed deep inside. If this agent is innocent, the real traitor will escape!`}
            </p>

            <div className="flex items-center justify-end gap-3 font-mono">
              <button
                onClick={() => setVerdictModalSuspect(null)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 hover:text-white"
              >
                Отмена
              </button>
              <button
                id="btn-confirm-kill-agent"
                onClick={() => handleConfirmVerdict(verdictModalSuspect)}
                className="rounded-xl border border-red-500 bg-red-600 px-5 py-2 text-xs font-black uppercase text-white shadow-lg hover:bg-red-500 active:scale-95 flex items-center gap-2"
              >
                <Skull className="h-4 w-4" />
                <span>{t.interrogation.verdictButton}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERDICT RESULT MODAL (VICTORY OR DEFEAT) */}
      {verdictResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
          <div
            className={`w-full max-w-lg rounded-3xl border-2 p-6 sm:p-8 text-center shadow-2xl ${
              verdictResult.status === 'victory'
                ? 'border-emerald-500 bg-zinc-950 shadow-[0_0_60px_rgba(160,185,129,0.35)]'
                : 'border-red-500 bg-zinc-950 shadow-[0_0_60px_rgba(239,68,68,0.4)]'
            }`}
          >
            {verdictResult.status === 'victory' ? (
              <>
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 animate-bounce">
                  <CheckCircle2 className="h-10 w-10" />
                </div>

                <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-300 border border-emerald-500/40 uppercase">
                  +100 ОЧКОВ • СЕРИЯ: {streak} 🔥
                </span>

                <h3 className="mt-3 text-2xl sm:text-3xl font-black uppercase tracking-wider text-white">
                  {t.interrogation.victoryTitle}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md mx-auto">
                  {t.interrogation.victoryDesc}
                </p>

                {/* Neutralized Parasite Card */}
                {verdictResult.selectedSuspect.parasite && (
                  <div className="mt-4 rounded-xl bg-black/60 border border-emerald-500/40 p-3 text-left font-mono text-xs">
                    <span className="text-emerald-400 font-bold block mb-1">
                      🧬 НЕЙТРАЛИЗОВАННЫЙ ВНУТРЕННИЙ ПАРАЗИТ:
                    </span>
                    <div className="text-zinc-200">
                      {isRu
                        ? verdictResult.selectedSuspect.parasite.nameRu
                        : verdictResult.selectedSuspect.parasite.nameEn}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-1">
                      {isRu
                        ? verdictResult.selectedSuspect.parasite.loreRu
                        : verdictResult.selectedSuspect.parasite.loreEn}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    onClick={handleStartNewCase}
                    className="flex items-center gap-2 rounded-xl border border-emerald-500 bg-emerald-600 px-6 py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg hover:bg-emerald-500 active:scale-95"
                  >
                    <span>{t.interrogation.nextCase}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20 border-2 border-red-500 text-red-400 animate-pulse">
                  <XCircle className="h-10 w-10" />
                </div>

                <span className="rounded-full bg-red-500/20 px-3 py-1 font-mono text-xs font-bold text-red-300 border border-red-500/40 uppercase">
                  СЕРИЯ СБРОШЕНА • ОШИБКА ДЕТЕКТИВА
                </span>

                <h3 className="mt-3 text-2xl sm:text-3xl font-black uppercase tracking-wider text-white">
                  {t.interrogation.defeatTitle}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md mx-auto">
                  {t.interrogation.defeatDesc}
                </p>

                {/* Reveal Real Imposter */}
                <div className="mt-4 rounded-xl bg-red-950/30 border border-red-500/50 p-3 text-left font-mono text-xs">
                  <span className="text-red-400 font-bold block mb-1">
                    🚨 НАСТОЯЩИЙ ЗАРАЖЕННЫЙ БОЕЦ БЫЛ:
                  </span>
                  <div className="text-white font-bold">
                    [#{verdictResult.realInfectedSuspect.suspectNumber}]{' '}
                    {verdictResult.realInfectedSuspect.character.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1 italic">
                    «ВЫ ОШИБЛИСЬ! Мой внутренний паразит был скрыт слишком надежно... Теперь база падет!»
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    onClick={handleStartNewCase}
                    className="flex items-center gap-2 rounded-xl border border-red-500 bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg hover:bg-red-500 active:scale-95"
                  >
                    <span>{t.interrogation.retryCase}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

