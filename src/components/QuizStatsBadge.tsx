'use client';

import { useState, useEffect, useCallback } from 'react';
import { Users, Repeat, Award } from 'lucide-react';
import { DEFAULT_QUIZ_ID, EMPTY_QUIZ_STATS, type QuizStats } from '@/lib/quiz-stats';

export const QUIZ_STATS_UPDATED_EVENT = 'ilovelucena:quiz-stats-updated';

interface QuizStatsBadgeProps {
  initialStats?: QuizStats;
  quizId?: string;
  variant?: 'inline' | 'card';
}

export default function QuizStatsBadge({
  initialStats,
  quizId = DEFAULT_QUIZ_ID,
  variant = 'inline',
}: QuizStatsBadgeProps) {
  const [stats, setStats] = useState<QuizStats>(
    initialStats ?? { ...EMPTY_QUIZ_STATS, quizId }
  );

  useEffect(() => {
    if (initialStats) {
      setStats(initialStats);
    }
  }, [initialStats]);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch(`/api/quiz-stats?quizId=${encodeURIComponent(quizId)}`);
      if (res.ok) {
        const data: QuizStats = await res.json();
        setStats(data);
      }
    } catch {
      // Ignore network hiccups
    }
  }, [quizId]);

  useEffect(() => {
    // If initialStats wasn't passed by a parent server component, fetch once on mount
    if (!initialStats) {
      refreshStats();
    }

    // Update immediately when this user triggers a start/attempt/complete event
    const handleInstantUpdate = (e: Event) => {
      const custom = e as CustomEvent<QuizStats>;
      if (custom.detail && custom.detail.quizId === quizId) {
        setStats(custom.detail);
      }
    };

    window.addEventListener(QUIZ_STATS_UPDATED_EVENT, handleInstantUpdate);

    // Subtle live polling every 30s only when tab is active
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshStats();
      }
    }, 30_000);

    return () => {
      window.removeEventListener(QUIZ_STATS_UPDATED_EVENT, handleInstantUpdate);
      window.clearInterval(interval);
    };
  }, [initialStats, quizId, refreshStats]);

  if (variant === 'card') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Community Quiz Stats
        </p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-50 rounded-xl p-2">
            <p className="text-sm font-extrabold text-slate-900">
              {stats.uniqueTakers.toLocaleString()}
            </p>
            <p className="text-[10px] font-medium text-slate-500">Quiz Takers</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-2">
            <p className="text-sm font-extrabold text-slate-900">
              {stats.totalAttempts.toLocaleString()}
            </p>
            <p className="text-[10px] font-medium text-slate-500">Attempts</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-2">
            <p className="text-sm font-extrabold text-emerald-700">
              {stats.uniqueCompleters.toLocaleString()}
            </p>
            <p className="text-[10px] font-medium text-emerald-700">Certified</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-600">
      <span className="inline-flex items-center gap-1" title="Unique people who took the quiz">
        <Users className="w-3.5 h-3.5 text-sky-700 shrink-0" />
        <strong className="text-slate-900 font-bold">
          {stats.uniqueTakers.toLocaleString()}
        </strong>{' '}
        Quiz Takers
      </span>
      <span className="text-slate-300">•</span>
      <span className="inline-flex items-center gap-1" title="Total quiz runs started">
        <Repeat className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <strong className="text-slate-900 font-bold">
          {stats.totalAttempts.toLocaleString()}
        </strong>{' '}
        attempts
      </span>
      <span className="text-slate-300">•</span>
      <span className="inline-flex items-center gap-1" title="Unique players who mastered all questions">
        <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <strong className="text-emerald-700 font-bold">
          {stats.uniqueCompleters.toLocaleString()}
        </strong>{' '}
        Certified
      </span>
    </div>
  );
}
