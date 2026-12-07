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
} from 'lucide-react';
import { LUCENA_QUIZ_QUESTIONS, type QuizQuestion } from '@/data/quiz';
import { useLucenaUser } from '@/lib/useLucenaUser';
import { DEFAULT_QUIZ_ID, type QuizStats } from '@/lib/quiz-stats';
import QuizStatsBadge, { QUIZ_STATS_UPDATED_EVENT } from '@/components/QuizStatsBadge';

const QUESTION_TIME_SECONDS = 10;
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

export default function LucenaQuizCard({
  initialStats,
  quizId = DEFAULT_QUIZ_ID,
}: {
  initialStats?: QuizStats;
  quizId?: string;
}) {
  const { mounted, visitorId, progress, updateProgress } = useLucenaUser();
  const [currentQuestion, setCurrentQuestion] = useState<ShuffledQuestion | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<AnswerStatus>('unanswered');
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SECONDS);
  const [isTimedQuestion, setIsTimedQuestion] = useState(false);
  const [shaking, setShaking] = useState(false);
  const initializedRef = useRef(false);
  const hasRecordedStartRef = useRef(false);

  const trackQuizEvent = useCallback(
    async (action: 'start' | 'attempt' | 'complete') => {
      if (!visitorId) return;
      try {
        const res = await fetch('/api/quiz-stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, quizId, action }),
        });
        if (res.ok) {
          const updated: QuizStats = await res.json();
          window.dispatchEvent(
            new CustomEvent(QUIZ_STATS_UPDATED_EVENT, { detail: updated })
          );
        }
      } catch {
        // Non-blocking: never interrupt gameplay if analytics fails
      }
    },
    [visitorId, quizId]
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
      answeredIds: string[],
      seenThisPass: string[],
      excludeId?: string,
      enforceTimer = false
    ) => {
      const unanswered = LUCENA_QUIZ_QUESTIONS.filter((q) => !answeredIds.includes(q.id));

      if (unanswered.length === 0) {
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
        updateProgress((prev) => ({ ...prev, seenThisPass: [] }));
      }

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentQuestion(shuffleQuestionChoices(chosen));
      setSelectedIndex(null);
      setStatus('unanswered');
      setTimeLeft(QUESTION_TIME_SECONDS);
      setIsTimedQuestion(enforceTimer);
    },
    [updateProgress]
  );

  useEffect(() => {
    if (!mounted || initializedRef.current) return;
    initializedRef.current = true;
    const hasPlayedBefore = progress.questionsAttempted > 0;
    if (hasPlayedBefore) {
      hasRecordedStartRef.current = true;
    }
    pickNextQuestion(progress.answeredIds, progress.seenThisPass, undefined, hasPlayedBefore);
  }, [mounted, progress, pickNextQuestion]);

  useEffect(() => {
    if (!currentQuestion || !isTimedQuestion || status !== 'unanswered') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setStatus('timeout');
          triggerFeedbackShake();
          if (!hasRecordedStartRef.current && progress.questionsAttempted === 0) {
            hasRecordedStartRef.current = true;
            void trackQuizEvent('start');
          }
          updateProgress((p) => ({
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
    updateProgress,
    progress.questionsAttempted,
    trackQuizEvent,
  ]);

  if (!mounted) return null;

  const totalQuestions = LUCENA_QUIZ_QUESTIONS.length;
  const completedCount = progress.answeredIds.length;

  const handleSelectChoice = (idx: number) => {
    if (!currentQuestion || status !== 'unanswered') return;

    setSelectedIndex(idx);
    const isCorrect = idx === currentQuestion.correctIndex;

    if (!hasRecordedStartRef.current && progress.questionsAttempted === 0) {
      hasRecordedStartRef.current = true;
      void trackQuizEvent('start');
    }

    if (isCorrect) {
      setStatus('correct');
      const alreadyAnswered = progress.answeredIds.includes(currentQuestion.id);
      const nextAnsweredCount = alreadyAnswered ? completedCount : completedCount + 1;

      if (!alreadyAnswered && nextAnsweredCount >= totalQuestions) {
        void trackQuizEvent('complete');
      }

      updateProgress((p) => ({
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
      updateProgress((p) => ({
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
      progress.answeredIds,
      progress.seenThisPass,
      currentQuestion?.id,
      true
    );
  };

  const handlePlayAgain = () => {
    void trackQuizEvent('attempt');
    updateProgress((p) => ({
      ...p,
      answeredIds: [],
      seenThisPass: [],
    }));
    initializedRef.current = false;
    pickNextQuestion([], [], currentQuestion?.id, true);
  };
  if (!currentQuestion) {
    return (
      <div className="bg-[#A0E0EF]/25 rounded-2xl border-2 border-[#A0E0EF] p-5 mb-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Sparkles className="w-4 h-4" /> Certified Batang Lucena!
          </span>
          <span className="text-xs font-semibold text-slate-500">
            {completedCount}/{totalQuestions} Mastered
          </span>
        </div>

        <p className="text-lg font-bold text-slate-900 leading-snug">
          Ang galing! Nasagot mo nang tama ang lahat ng tanong tungkol sa Lucena!
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            Total Score: <strong className="text-emerald-700">{progress.correctCount} Correct</strong>{' '}
            • <strong className="text-rose-600">{progress.wrongCount} Wrong</strong>
          </p>
          <button
            type="button"
            onClick={handlePlayAgain}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1B365D] text-white text-xs font-semibold rounded-lg hover:bg-[#142947] transition shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Play Again
          </button>
        </div>

        <div className="pt-2 border-t border-[#A0E0EF]/60">
          <QuizStatsBadge initialStats={initialStats} quizId={quizId} />
        </div>
      </div>
    );
  }

  const timerPercent = (timeLeft / QUESTION_TIME_SECONDS) * 100;

  return (
    <div
      onAnimationEnd={() => setShaking(false)}
      className={`bg-[#A0E0EF]/25 overflow-hidden mb-5 shadow-xs transition-colors ${
        shaking ? 'animate-quiz-shake border-rose-400' : 'border-[#A0E0EF]'
      }`}
    >
      {isTimedQuestion && (
        <div className="h-2 w-full bg-amber-100">
          <div
            className={`h-full transition-all duration-1000 linear ${
              timeLeft <= 3
                ? 'bg-rose-600'
                : timeLeft <= 6
                ? 'bg-orange-500'
                : 'bg-amber-500'
            }`}
            style={{ width: `${status === 'unanswered' ? timerPercent : 0}%` }}
          />
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[#A0E0EF] text-sky-950 text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
            Lucenahin Quiz ({completedCount}/{totalQuestions})
          </span>

          {isTimedQuestion && status === 'unanswered' ? (
            <span
              className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full border ${
                timeLeft <= 3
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

        <h3 className="text-[20px] lg:text-[28px] font-medium text-slate-900 leading-snug">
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
                className={`w-full text-left px-3.5 py-1.5 sm:py-2.5 rounded-xl border text-sm transition flex items-start gap-2.5 ${buttonStyle} ${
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
          <QuizStatsBadge initialStats={initialStats} quizId={quizId} />
        </div>
      </div>
    </div>
  );
}
