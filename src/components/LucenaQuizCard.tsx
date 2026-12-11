'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Share2,
} from 'lucide-react';
import { useLucenaUser, DEFAULT_PROGRESS } from '@/lib/useLucenaUser';
import {
  DEFAULT_QUIZ_ID,
  type QuizQuestion,
  type QuizSet,
  type QuizStats,
} from '@/lib/quiz-types';
import QuizStatsBadge, { QUIZ_STATS_UPDATED_EVENT } from '@/components/QuizStatsBadge';
import confetti from 'canvas-confetti';


const QUESTION_TIME_SECONDS = 15;
const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

type AnswerStatus = 'unanswered' | 'correct' | 'wrong' | 'timeout';

interface ShuffledQuestion {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
}

function shuffleQuestionChoices(q: QuizQuestion): ShuffledQuestion {
  const indexed = q.choices.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));

  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }

  return {
    id: q.id,
    question: q.question,
    choices: indexed.map((item) => item.text),
    correctIndex: indexed.findIndex((item) => item.isCorrect),
  };
}

const QUIZ_CARD_MIN_HEIGHT = 'min-h-[420px] md:min-h-[300px]';

function QuizCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={`${QUIZ_CARD_MIN_HEIGHT} mb-5 rounded-2xl border border-[#A0E0EF] bg-[#A0E0EF]/25 animate-pulse`}
    />
  );
}

export default function LucenaQuizCard({
  initialStats,
  quizSets = [],
}: {
  initialStats?: QuizStats;
  quizSets?: QuizSet[];
}) {
  const { mounted, visitorId, progressMap, updateQuizProgress } = useLucenaUser();
  const [activeQuizId, setActiveQuizId] = useState<string>(
    quizSets[0]?.id ?? DEFAULT_QUIZ_ID
  );
  const [questionReady, setQuestionReady] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<ShuffledQuestion | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<AnswerStatus>('unanswered');
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SECONDS);
  const [isTimedQuestion, setIsTimedQuestion] = useState(false);
  const [shaking, setShaking] = useState(false);
  const loadedQuizIdRef = useRef<string | null>(null);
  const recordedStartForQuizRef = useRef<Record<string, boolean>>({});
  const prevQuestionRef = useRef<ShuffledQuestion | null | undefined>(undefined);


  const activeQuiz =
    quizSets.find((q) => q.id === activeQuizId) ?? quizSets[0] ?? null;
  const quizId = activeQuiz?.id ?? DEFAULT_QUIZ_ID;
  const questions = activeQuiz?.questions ?? [];
  const progress = progressMap[quizId] ?? DEFAULT_PROGRESS;

  const fireCompletionConfetti = useCallback(() => {
    // Celebratory double-tap + long pulse on supported Android devices
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([100, 60, 100, 60, 220]);
      } catch {
        // Ignore on unsupported devices
      }
    }

    const colors = ['#F59E0B', '#FACC15', '#0D9488', '#1B365D', '#38BDF8'];

    // Big center burst right over the quiz card
    confetti({
      particleCount: 110,
      spread: 90,
      startVelocity: 38,
      scalar: 1.25,
      origin: { x: 0.5, y: 0.28 },
      colors,
      zIndex: 9999,
    });

    // Follow-up twin bursts framing the card
    setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 60,
        spread: 65,
        startVelocity: 35,
        scalar: 1.15,
        origin: { x: 0.25, y: 0.35 },
        colors,
        zIndex: 9999,
      });
      confetti({
        particleCount: 65,
        angle: 120,
        spread: 65,
        startVelocity: 35,
        scalar: 1.15,
        origin: { x: 0.75, y: 0.35 },
        colors,
        zIndex: 9999,
      });
    }, 250);
  }, []);

  const trackQuizEvent = useCallback(
    async (targetQuizId: string, action: 'start' | 'attempt' | 'complete') => {
      if (!visitorId) return;
      try {
        const res = await fetch('/api/quiz-stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, quizId: targetQuizId, action }),
        });
        if (res.ok) {
          const updated: QuizStats = await res.json();
          window.dispatchEvent(
            new CustomEvent(QUIZ_STATS_UPDATED_EVENT, { detail: updated })
          );
        }
      } catch {
        // Non-blocking: never interrupt gameplay
      }
    },
    [visitorId]
  );

  const triggerFeedbackShake = useCallback(() => {
    setShaking(false);
    requestAnimationFrame(() => setShaking(true));
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(200);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }, []);

  const pickNextQuestion = useCallback(
    (
      targetQuizId: string,
      questionPool: QuizQuestion[],
      answeredIds: string[],
      seenThisPass: string[],
      excludeId?: string,
      enforceTimer = false
    ) => {
      const unanswered = questionPool.filter((q) => !answeredIds.includes(q.id));

      if (unanswered.length === 0) {
      //if (answeredIds.length >= 1) {
        setCurrentQuestion(null);
        return;
      }

      let candidates = unanswered.filter(
        (q) => !seenThisPass.includes(q.id) && q.id !== excludeId
      );

      if (candidates.length === 0) {
        candidates = unanswered.filter((q) => q.id !== excludeId);
        if (candidates.length === 0) {
          candidates = unanswered;
        }
        updateQuizProgress(targetQuizId, (prev) => ({ ...prev, seenThisPass: [] }));
      }

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentQuestion(shuffleQuestionChoices(chosen));
      setSelectedIndex(null);
      setStatus('unanswered');
      setTimeLeft(QUESTION_TIME_SECONDS);
      setIsTimedQuestion(enforceTimer);
    },
    [updateQuizProgress]
  );

  useEffect(() => {
    if (!mounted || !activeQuiz) return;
    if (loadedQuizIdRef.current === activeQuiz.id) return;

    loadedQuizIdRef.current = activeQuiz.id;
    const quizProg = progressMap[activeQuiz.id] ?? DEFAULT_PROGRESS;
    const hasPlayedBefore = quizProg.questionsAttempted > 0;
    if (hasPlayedBefore) {
      recordedStartForQuizRef.current[activeQuiz.id] = true;
    }

    pickNextQuestion(
      activeQuiz.id,
      activeQuiz.questions,
      quizProg.answeredIds,
      quizProg.seenThisPass,
      undefined,
      hasPlayedBefore
    );
    setQuestionReady(true);
  }, [mounted, activeQuiz, progressMap, pickNextQuestion]);

  useEffect(() => {
    // Only fire when transitioning from an active question -> completed (null),
    // not on initial page load when already completed
    if (prevQuestionRef.current && currentQuestion === null) {
      fireCompletionConfetti();
    }
    prevQuestionRef.current = currentQuestion;
  }, [currentQuestion, fireCompletionConfetti]);


  useEffect(() => {
    if (!currentQuestion || !isTimedQuestion || status !== 'unanswered') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setStatus('timeout');
          triggerFeedbackShake();
          if (
            !recordedStartForQuizRef.current[quizId] &&
            progress.questionsAttempted === 0
          ) {
            recordedStartForQuizRef.current[quizId] = true;
            void trackQuizEvent(quizId, 'start');
          }
          updateQuizProgress(quizId, (p) => ({
            ...p,
            seenThisPass: p.seenThisPass.includes(currentQuestion.id)
              ? p.seenThisPass
              : [...p.seenThisPass, currentQuestion.id],
            wrongCount: p.wrongCount + 1,
            questionsAttempted: p.questionsAttempted + 1,
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    currentQuestion,
    isTimedQuestion,
    status,
    triggerFeedbackShake,
    updateQuizProgress,
    quizId,
    progress.questionsAttempted,
    trackQuizEvent,
  ]);

  if (!activeQuiz || questions.length === 0) return null;
  if (!mounted || !questionReady) return <QuizCardSkeleton />;

  const totalQuestions = questions.length;
  const completedCount = progress.answeredIds.length;

  const handleSwitchQuiz = (nextId: string) => {
    if (nextId === quizId) return;
    loadedQuizIdRef.current = null;
    setActiveQuizId(nextId);
  };

  const handleSelectChoice = (idx: number) => {
    if (!currentQuestion || status !== 'unanswered') return;

    setSelectedIndex(idx);
    const isCorrect = idx === currentQuestion.correctIndex;

    if (!recordedStartForQuizRef.current[quizId] && progress.questionsAttempted === 0) {
      recordedStartForQuizRef.current[quizId] = true;
      void trackQuizEvent(quizId, 'start');
    }

    if (isCorrect) {
      setStatus('correct');
      const alreadyAnswered = progress.answeredIds.includes(currentQuestion.id);
      const nextAnsweredCount = alreadyAnswered ? completedCount : completedCount + 1;

      if (!alreadyAnswered && nextAnsweredCount >= totalQuestions) {
        void trackQuizEvent(quizId, 'complete');
        fireCompletionConfetti();
      }

      updateQuizProgress(quizId, (p) => ({
        ...p,
        answeredIds: p.answeredIds.includes(currentQuestion.id)
          ? p.answeredIds
          : [...p.answeredIds, currentQuestion.id],
        seenThisPass: p.seenThisPass.includes(currentQuestion.id)
          ? p.seenThisPass
          : [...p.seenThisPass, currentQuestion.id],
        correctCount: p.correctCount + 1,
        questionsAttempted: p.questionsAttempted + 1,
      }));
    } else {
      setStatus('wrong');
      triggerFeedbackShake();
      updateQuizProgress(quizId, (p) => ({
        ...p,
        seenThisPass: p.seenThisPass.includes(currentQuestion.id)
          ? p.seenThisPass
          : [...p.seenThisPass, currentQuestion.id],
        wrongCount: p.wrongCount + 1,
        questionsAttempted: p.questionsAttempted + 1,
      }));
    }
  };

  const handleNextQuestion = () => {
    pickNextQuestion(
      quizId,
      questions,
      progress.answeredIds,
      progress.seenThisPass,
      currentQuestion?.id,
      true
    );
  };

  const handlePlayAgain = () => {
    void trackQuizEvent(quizId, 'attempt');
    updateQuizProgress(quizId, (p) => ({
      ...p,
      answeredIds: [],
      seenThisPass: [],
    }));
    pickNextQuestion(quizId, questions, [], [], currentQuestion?.id, true);
  };

  const handleShareFacebook = async () => {
    const fallbackHost = 'i-love-lucena.' + 'michaelcastrillo.workers.dev';
    const baseUrl =
      typeof window !== 'undefined' && window.location.hostname !== 'localhost'
        ? window.location.origin
        : 'https://' + fallbackHost;

    const randomVariant = Math.floor(Math.random() * 5) + 1;

    const shareUrlObj = new URL('/share', baseUrl);
    shareUrlObj.searchParams.set('quiz', activeQuiz.title);
    shareUrlObj.searchParams.set('correct', String(progress.correctCount));
    shareUrlObj.searchParams.set('wrong', String(progress.wrongCount));
    shareUrlObj.searchParams.set('variant', String(randomVariant));
    const shareUrl = shareUrlObj.toString();

    const shareText =
      'I completed ' +
      activeQuiz.title +
      ' of Lucena Quiz (' +
      progress.correctCount +
      ' Correct, ' +
      progress.wrongCount +
      ' Wrong)! Can you complete it too?';

    // Copy caption to clipboard so desktop users can paste it easily
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Ignore clipboard permission errors
      }
    }

    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Certified Batang Lucena!',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    const params = new URLSearchParams({ u: shareUrl });
    const fbBase = 'https://facebook.com';
    const fbPath = '/sharer/sharer.php?';
    window.open(
      fbBase + fbPath + params.toString(),
      '_blank',
      'noopener,noreferrer,width=600,height=500'
    );
  };



  const renderQuizSwitcher = () => {
    if (quizSets.length <= 1) return null;
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {quizSets.map((set) => {
          const isActive = set.id === quizId;
          const setProg = progressMap[set.id] ?? DEFAULT_PROGRESS;
          const isCompleted =
            set.questions.length > 0 &&
            setProg.answeredIds.length >= set.questions.length;

          let pillStyle =
            'bg-amber-100 text-amber-950 border border-amber-400 hover:bg-amber-200 shadow-2xs';
          if (isActive) {
            pillStyle = 'bg-[#1B365D] text-white border border-[#1B365D] shadow-2xs';
          } else if (isCompleted) {
            pillStyle =
              'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100';
          }

          return (
            <button
              key={set.id}
              type="button"
              onClick={() => handleSwitchQuiz(set.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${pillStyle}`}
            >
              {!isActive && !isCompleted && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              )}
              <span>{set.shortLabel}</span>
              {!isActive && isCompleted && (
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              )}
            </button>
          );
        })}
      </div>
    );
  };

  if (!currentQuestion) {
    const currentIndex = quizSets.findIndex((s) => s.id === quizId);
    const isSetIncomplete = (s: QuizSet) => {
      const p = progressMap[s.id] ?? DEFAULT_PROGRESS;
      return p.answeredIds.length < s.questions.length;
    };

    const nextQuizSet =
      quizSets.slice(currentIndex + 1).find(isSetIncomplete) ??
      quizSets.find((s) => s.id !== quizId && isSetIncomplete(s)) ??
      null;


    return (
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-yellow-50/90 to-teal-50/80 rounded-2xl border-2 border-amber-300 p-5 mb-5 space-y-3.5 shadow-md animate-quiz-elastic-up">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold uppercase tracking-wider text-amber-900 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Certified Batang Lucena!
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {renderQuizSwitcher()}
            <span className="text-xs font-bold text-amber-800 bg-white/80 px-2.5 py-1 rounded-full border border-amber-200">
              {completedCount}/{totalQuestions} Mastered
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Ang galing! Nasagot mo lahat sa {activeQuiz.title}!
          </h3>
          <p className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 border border-amber-200/90 text-base sm:text-lg font-normal text-slate-900 shadow-2xs">
            
            <span>
              I-share mo na sa <span className="font-semibold text-[#1877F2]">FB</span>—tingnan natin kung masasagutan din ng tropa mo.
            </span>
          </p>
        </div>



        <div className="flex items-center justify-between gap-2.5 flex-wrap pt-2 border-t border-amber-200/70">
          <p className="text-xs text-slate-700">
            Total Score: <strong className="text-emerald-700">{progress.correctCount} Correct</strong>{' '}
            • <strong className="text-rose-600">{progress.wrongCount} Wrong</strong>
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {nextQuizSet && (
              <button
                type="button"
                onClick={() => handleSwitchQuiz(nextQuizSet.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c12ced] hover:bg-[#59116e] text-white text-xs font-bold rounded-lg  transition shadow-2xs cursor-pointer"
              >
                Answer {nextQuizSet.shortLabel} NOW
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleShareFacebook}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1877F2] text-white text-xs font-semibold rounded-lg hover:bg-[#166FE5] transition shadow-2xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share on FB
            </button>

            <button
              type="button"
              onClick={handlePlayAgain}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/90 text-slate-800 border border-slate-300 text-xs font-semibold rounded-lg hover:bg-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Play Again
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-amber-200/70">
          <QuizStatsBadge
            initialStats={quizId === DEFAULT_QUIZ_ID ? initialStats : undefined}
            quizId={quizId}
          />
        </div>
      </div>
    );
  }



  const timerPercent = (timeLeft / QUESTION_TIME_SECONDS) * 100;

  return (
    <div
      onAnimationEnd={() => setShaking(false)}
      className={`${QUIZ_CARD_MIN_HEIGHT} bg-[#A0E0EF]/25 overflow-hidden mb-5 shadow-xs transition-colors ${
        shaking ? 'animate-quiz-shake border-rose-400' : 'border-[#A0E0EF]'
      }`}
    >
      {isTimedQuestion && (
        <div className="h-2 w-full bg-amber-100">
          <div
            className={`h-full transition-all duration-1000 linear ${
              timeLeft <= 4
                ? 'bg-rose-600'
                : timeLeft <= 8
                ? 'bg-orange-500'
                : 'bg-amber-500'
            }`}
            style={{ width: `${status === 'unanswered' ? timerPercent : 0}%` }}
          />
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[#A0E0EF] text-sky-950 text-xs font-bold">
              <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
              {activeQuiz.title} ({completedCount}/{totalQuestions})
            </span>
            {renderQuizSwitcher()}
          </div>

          {isTimedQuestion && status === 'unanswered' ? (
            <span
              className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full border ${
                timeLeft <= 4
                  ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse'
                  : 'bg-amber-50 border-amber-300 text-amber-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              {timeLeft}s
            </span>
          ) : (
            <span className="text-[11px] font-medium text-slate-400">
              {isTimedQuestion ? 'Timed' : 'Warm-up'}
            </span>
          )}
        </div>
        <div key={currentQuestion.id} className="space-y-4 animate-quiz-elastic-up">    
          <h3 className="text-[22px] lg:text-[28px] font-medium text-slate-900 leading-snug">
            {currentQuestion.question}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQuestion.choices.map((choice, idx) => {
              const isSelected = selectedIndex === idx;
              const isLocked = status !== 'unanswered';

              let buttonStyle =
                'bg-[#def9ff] border-[#A0E0EF] text-black shadow-2xs hover:border-[#1B365D] hover:bg-[#c8f4fe]';

              if (isLocked) {
                if (isSelected && status === 'correct') {
                  buttonStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                } else if (isSelected && status === 'wrong') {
                  buttonStyle = 'bg-rose-50 border-rose-600 text-rose-950 font-semibold';
                } else {
                  buttonStyle = 'bg-slate-50/60 border-slate-200 text-slate-400';
                }
              }

              const letterBadgeClass =
                isSelected && status === 'correct'
                  ? 'bg-emerald-600 text-white'
                  : isSelected && status === 'wrong'
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-300 text-slate-700';

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectChoice(idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition flex items-start gap-2.5 ${buttonStyle} ${
                    isLocked ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${letterBadgeClass}`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>
                  <span className="leading-snug">{choice}</span>
                </button>
              );
            })}
          </div>
        </div>
        {status !== 'unanswered' && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
              {status === 'correct' && (
                <span className="text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Tama! Certified Lucenahin!
                </span>
              )}
              {status === 'wrong' && (
                <span className="text-rose-600 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 shrink-0" />
                  Wrong answer!
                </span>
              )}
              {status === 'timeout' && (
                <span className="text-rose-600 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  Time&apos;s up!
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B365D] text-white text-xs font-semibold rounded-lg hover:bg-[#142947] transition shrink-0 shadow-2xs"
            >
              Next Question
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="pt-2 border-t border-[#A0E0EF]/60">
          <QuizStatsBadge
            initialStats={quizId === DEFAULT_QUIZ_ID ? initialStats : undefined}
            quizId={quizId}
          />
        </div>
      </div>
    </div>
  );
}
