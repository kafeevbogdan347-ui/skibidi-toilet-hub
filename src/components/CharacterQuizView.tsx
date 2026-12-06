import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Sparkles,
  RotateCcw,
  Share2,
  CheckCircle2,
  Volume2,
  VolumeX,
  MessageSquare,
  Shield,
  Zap,
  Swords,
  Heart,
  Trophy,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  QUIZ_QUESTIONS,
  QUIZ_ARCHETYPES,
  calculateQuizResult,
  QuizQuestion,
} from '../data/characterQuizData';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo } from '../types';

interface CharacterQuizViewProps {
  onBackToMenu: () => void;
  onSelectCharacter?: (char: CharacterInfo) => void;
}

export const CharacterQuizView: React.FC<CharacterQuizViewProps> = ({
  onBackToMenu,
  onSelectCharacter,
}) => {
  const { language } = useLanguage();
  const { incrementStat } = useAuth();
  const isRu = language === 'ru';

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  // Sound effects helper using Web Audio API
  const playSound = (type: 'select' | 'next' | 'victory') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      if (type === 'select') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.13);
      } else if (type === 'next') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'victory') {
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
          gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.12);
          osc.stop(ctx.currentTime + i * 0.12 + 0.45);
        });
      }
    } catch {
      // Audio context might be restricted
    }
  };

  const totalQuestions = QUIZ_QUESTIONS.length;
  const currentQuestion: QuizQuestion | undefined = QUIZ_QUESTIONS[currentStep];

  const handleSelectOption = (optionId: string) => {
    playSound('select');
    const newAnswers = { ...selectedAnswers, [currentQuestion.id]: optionId };
    setSelectedAnswers(newAnswers);

    // Auto advance after slight delay for visual feedback
    setTimeout(() => {
      if (currentStep + 1 < totalQuestions) {
        playSound('next');
        setCurrentStep(currentStep + 1);
      } else {
        // All answered! Start analysis animation
        setIsAnalyzing(true);
        setTimeout(() => {
          setIsAnalyzing(false);
          setShowResult(true);
          playSound('victory');
          incrementStat('quizzesTakenCount', 1);
        }, 1200);
      }
    }, 280);
  };

  const handleRestart = () => {
    playSound('next');
    setSelectedAnswers({});
    setCurrentStep(0);
    setShowResult(false);
    setIsAnalyzing(false);
  };

  const quizResult = useMemo(() => {
    if (!showResult) return null;
    return calculateQuizResult(selectedAnswers);
  }, [showResult, selectedAnswers]);

  // Find characters in the master roster
  const winnerCharacter = useMemo(() => {
    if (!quizResult) return null;
    return CHARACTERS.find((c) => c.id === quizResult.winnerId) || null;
  }, [quizResult]);

  const bestAllyCharacter = useMemo(() => {
    if (!quizResult) return null;
    return CHARACTERS.find((c) => c.id === quizResult.profile.bestAllyId) || null;
  }, [quizResult]);

  const nemesisCharacter = useMemo(() => {
    if (!quizResult) return null;
    return CHARACTERS.find((c) => c.id === quizResult.profile.nemesisId) || null;
  }, [quizResult]);

  const handleCopyResult = () => {
    if (!quizResult) return;
    const charName = winnerCharacter?.name || quizResult.profile.characterId;
    const shareText = isRu
      ? `🎮 Я прошёл тест «Кто ты из Skibidi Toilet»!\n⚡ Мой результат: ${charName}\n🔥 Статус: ${quizResult.profile.titleRu}\n💬 «${quizResult.profile.mottoRu}»\nПройди тест в Skibidi Toilet Hub!`
      : `🎮 I took the "Which Skibidi Toilet Character Are You" Quiz!\n⚡ My match: ${charName}\n🔥 Rank: ${quizResult.profile.titleEn}\n💬 "${quizResult.profile.mottoEn}"\nTry it now in Skibidi Toilet Hub!`;

    navigator.clipboard?.writeText(shareText);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  return (
    <div
      id="quiz-container"
      className="flex min-h-screen flex-col bg-zinc-950 text-white selection:bg-red-500 selection:text-white"
    >
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <button
            id="btn-quiz-back"
            onClick={onBackToMenu}
            className="group flex items-center gap-2 rounded-xl border border-zinc-700/60 bg-zinc-900/80 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800 hover:text-white active:scale-95"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 text-red-400" />
            <span>{isRu ? 'В главное меню' : 'Back to Menu'}</span>
          </button>

          {/* Title & Badge */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-amber-500 shadow-md">
              <Sparkles className="h-4 w-4 text-white animate-pulse" />
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-black uppercase tracking-wider text-red-400 font-mono">
                {isRu ? 'ТЕСТ НА ЛИЧНОСТЬ' : 'PERSONALITY QUIZ'}
              </div>
              <div className="text-[11px] text-zinc-400">
                {isRu ? 'Кто ты из Skibidi Toilet?' : 'Who Are You From Skibidi Toilet?'}
              </div>
            </div>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="rounded-lg border border-zinc-700/60 bg-zinc-900/80 p-2 text-zinc-400 transition hover:border-zinc-500 hover:text-white active:scale-95"
              title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-green-400" /> : <VolumeX className="h-4 w-4 text-zinc-500" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl">

          {/* STATE 1: ANALYZING LOADING SCREEN */}
          {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
              <div className="relative mb-6">
                <div className="h-24 w-24 rounded-full border-4 border-red-500/20 border-t-red-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="h-10 w-10 text-red-400 animate-pulse" />
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white">
                {isRu ? 'СИНХРОНИЗАЦИЯ С БАЗОЙ АЛЬЯНСА...' : 'SYNCHRONIZING WITH ALLIANCE DATABASE...'}
              </h2>
              <p className="mt-2 text-sm text-zinc-400 font-mono max-w-md">
                {isRu
                  ? 'Сканирование тактических решений, частоты излучения ядра и уровня преданности...'
                  : 'Scanning tactical preferences, core radiation signature, and faction allegiance...'}
              </p>
            </div>
          )}

          {/* STATE 2: ACTIVE QUESTION SCREEN */}
          {!isAnalyzing && !showResult && currentQuestion && (
            <div className="space-y-6">
              {/* Progress Bar & Counter */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-zinc-400 mb-2">
                  <span className="flex items-center gap-1.5 text-red-400">
                    <Trophy className="h-3.5 w-3.5" />
                    {isRu ? `ВОПРОС ${currentStep + 1} ИЗ ${totalQuestions}` : `QUESTION ${currentStep + 1} OF ${totalQuestions}`}
                  </span>
                  <span>{Math.round(((currentStep + 1) / totalQuestions) * 100)}%</span>
                </div>
                {/* Visual bar */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 transition-all duration-300 rounded-full"
                    style={{ width: `${((currentStep + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <div className="rounded-2xl border-2 border-red-500/30 bg-gradient-to-b from-zinc-900/90 to-zinc-950 p-6 sm:p-8 backdrop-blur-md shadow-2xl shadow-red-950/20">
                <div className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest mb-1">
                  {isRu ? currentQuestion.subtitleRu : currentQuestion.subtitleEn}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {isRu ? currentQuestion.titleRu : currentQuestion.titleEn}
                </h2>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedAnswers[currentQuestion.id] === opt.id;
                  const letter = String.fromCharCode(65 + idx);

                  return (
                    <button
                      key={opt.id}
                      id={`quiz-option-${opt.id}`}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`group relative flex items-center justify-between rounded-2xl border-2 p-4 sm:p-5 text-left transition-all duration-200 active:scale-[0.99] ${
                        isSelected
                          ? 'border-red-500 bg-red-950/40 shadow-[0_0_25px_rgba(239,68,68,0.4)] scale-[1.01]'
                          : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 hover:bg-zinc-800/80 hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Letter & Icon Badge */}
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-black text-sm transition-transform duration-200 group-hover:scale-105 ${
                            isSelected
                              ? 'bg-red-600 text-white shadow-md'
                              : 'bg-zinc-800 border border-zinc-700 text-zinc-300 group-hover:border-red-500/50 group-hover:text-red-400'
                          }`}
                        >
                          <span className="text-lg">{opt.icon}</span>
                        </div>

                        {/* Text */}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                              [{letter}]
                            </span>
                            {opt.subtextRu && (
                              <span className="text-[11px] font-mono text-zinc-400">
                                {isRu ? opt.subtextRu : opt.subtextEn}
                              </span>
                            )}
                          </div>
                          <p className="text-sm sm:text-base font-semibold text-zinc-100 group-hover:text-white transition">
                            {isRu ? opt.textRu : opt.textEn}
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="ml-3 shrink-0">
                          <CheckCircle2 className="h-6 w-6 text-red-400 animate-pulse" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Navigation Back / Skip */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={currentStep === 0}
                  onClick={() => {
                    if (currentStep > 0) {
                      playSound('next');
                      setCurrentStep(currentStep - 1);
                    }
                  }}
                  className="text-xs font-mono text-zinc-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
                >
                  {isRu ? '← Предыдущий вопрос' : '← Previous Question'}
                </button>

                <button
                  onClick={handleRestart}
                  className="flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-red-400 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isRu ? 'Сбросить' : 'Reset'}</span>
                </button>
              </div>
            </div>
          )}

          {/* STATE 3: RESULT SCREEN */}
          {showResult && quizResult && (
            <div className="space-y-6 animate-fade-in">
              {/* Top Banner */}
              <div className="text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/50 px-4 py-1.5 text-xs font-black uppercase font-mono tracking-wider text-red-300 shadow-md mb-3">
                  <Sparkles className="h-4 w-4 text-amber-400 animate-spin" />
                  <span>{isRu ? 'РЕЗУЛЬТАТ ТЕСТА • 100% СОВПАДЕНИЕ' : 'QUIZ RESULT • 100% MATCH'}</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white drop-shadow-md">
                  {isRu ? 'ТЫ И ЕСТЬ:' : 'YOUR SOUL CHARACTER IS:'}
                </h1>
              </div>

              {/* Main Character Hero Card */}
              <div
                className={`relative overflow-hidden rounded-3xl border-2 border-red-500/50 bg-gradient-to-b ${quizResult.profile.bgGradient} p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(239,68,68,0.25)]`}
              >
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  {/* Avatar / Portrait */}
                  <div className="relative shrink-0">
                    <div className="flex h-36 w-36 sm:h-44 sm:w-44 items-center justify-center rounded-2xl border-2 border-red-500/60 bg-zinc-900/90 shadow-2xl text-6xl sm:text-7xl group-hover:scale-105 transition">
                      <span className="animate-pulse">{winnerCharacter?.avatarIcon || '🤖'}</span>
                    </div>
                    <div className="absolute -bottom-2 -right-2 rounded-lg bg-red-600 border border-white/20 px-2.5 py-1 text-xs font-black text-white shadow-lg">
                      {winnerCharacter?.badge || 'LEADER'}
                    </div>
                  </div>

                  {/* Character Info */}
                  <div className="text-center sm:text-left flex-1">
                    <div className="inline-block rounded-md bg-zinc-900/80 border border-zinc-700/80 px-2.5 py-1 text-[11px] font-mono font-bold text-amber-400 mb-2">
                      {isRu ? quizResult.profile.titleRu : quizResult.profile.titleEn}
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide leading-tight">
                      {winnerCharacter?.name || quizResult.profile.characterId}
                    </h2>

                    <p className="mt-1 text-xs sm:text-sm font-mono text-zinc-300">
                      {isRu ? quizResult.profile.combatRoleRu : quizResult.profile.combatRoleEn}
                    </p>

                    {/* Motto */}
                    <div className="mt-4 rounded-xl border border-zinc-700/60 bg-zinc-900/60 p-3 text-xs italic text-amber-200">
                      {isRu ? quizResult.profile.mottoRu : quizResult.profile.mottoEn}
                    </div>
                  </div>
                </div>

                {/* Personality & Lore Breakdown */}
                <div className="mt-6 border-t border-zinc-800/80 pt-6">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 mb-2">
                    {isRu ? 'ПСИХОЛОГИЧЕСКИЙ ПОРТРЕТ И ХАРАКТЕР' : 'PSYCHOLOGICAL & TACTICAL DOSSIER'}
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                    {isRu ? quizResult.profile.personalityRu : quizResult.profile.personalityEn}
                  </p>
                </div>

                {/* Signature Strengths */}
                <div className="mt-6">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                    <Zap className="h-4 w-4" />
                    {isRu ? 'ТВОИ КЛЮЧЕВЫЕ СИЛЬНЫЕ СТОРОНЫ' : 'YOUR SIGNATURE STRENGTHS'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(isRu ? quizResult.profile.strengthsRu : quizResult.profile.strengthsEn).map((st, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-medium text-zinc-100"
                      >
                        <span className="text-red-400 font-bold">⚡</span>
                        <span>{st}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Allies & Nemesis */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-zinc-800/80 pt-6">
                  {/* Best Ally */}
                  <div className="rounded-2xl border border-green-500/30 bg-green-950/20 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-green-400 mb-1.5">
                      <Heart className="h-4 w-4" />
                      <span>{isRu ? 'ИДЕАЛЬНЫЙ НАПАРНИК' : 'BEST BATTLE ALLY'}</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {bestAllyCharacter?.name || quizResult.profile.bestAllyId}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {isRu ? 'Идеальная синергия способностей в бою!' : 'Flawless tactical synergy on the battlefield!'}
                    </p>
                  </div>

                  {/* Nemesis */}
                  <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400 mb-1.5">
                      <Swords className="h-4 w-4" />
                      <span>{isRu ? 'ЗАКЛЯТЫЙ ВРАГ' : 'NEMESIS RIVAL'}</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {nemesisCharacter?.name || quizResult.profile.nemesisId}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {isRu ? 'Непримиримое противостояние до победного конца!' : 'Relentless duel until one falls!'}
                    </p>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Chat with Character */}
                {winnerCharacter && onSelectCharacter && (
                  <button
                    id="btn-quiz-chat-character"
                    onClick={() => onSelectCharacter(winnerCharacter)}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-cyan-500/50 bg-cyan-950/40 p-4 text-sm font-bold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-900/60 hover:text-white hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] active:scale-95"
                  >
                    <MessageSquare className="h-5 w-5 text-cyan-400" />
                    <span>{isRu ? 'Поговорить с собой 💬' : 'Chat with Character 💬'}</span>
                  </button>
                )}

                {/* Share / Copy Text */}
                <button
                  id="btn-quiz-share"
                  onClick={handleCopyResult}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-500/50 bg-amber-950/40 p-4 text-sm font-bold text-amber-200 transition hover:border-amber-400 hover:bg-amber-900/60 hover:text-white hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] active:scale-95"
                >
                  <Copy className="h-5 w-5 text-amber-400" />
                  <span>{copiedToast ? (isRu ? 'Скопировано! ✅' : 'Copied! ✅') : (isRu ? 'Поделиться результатом' : 'Share Result')}</span>
                </button>

                {/* Retake Quiz */}
                <button
                  id="btn-quiz-retake"
                  onClick={handleRestart}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-zinc-700 bg-zinc-900/70 p-4 text-sm font-bold text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-white active:scale-95"
                >
                  <RotateCcw className="h-5 w-5 text-red-400" />
                  <span>{isRu ? 'Пройти заново 🔄' : 'Retake Quiz 🔄'}</span>
                </button>
              </div>

              {/* Compatibility Breakdown Bars */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 backdrop-blur-md">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mb-4">
                  {isRu ? 'ПРОЦЕНТНОЕ СООТНОШЕНИЕ АРХЕТИПОВ' : 'ARCHETYPE COMPATIBILITY SPECTRUM'}
                </h3>
                <div className="space-y-3">
                  {quizResult.percentages.slice(0, 5).map((p) => {
                    const char = CHARACTERS.find((c) => c.id === p.characterId);
                    const arch = QUIZ_ARCHETYPES[p.characterId];
                    return (
                      <div key={p.characterId} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-zinc-200">
                            {char?.name || p.characterId}
                          </span>
                          <span className="font-mono font-bold text-red-400">{p.percentage}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className="h-full bg-red-500 rounded-full transition-all duration-500"
                            style={{ width: `${p.percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};
