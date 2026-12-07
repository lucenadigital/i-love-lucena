'use client';

import { useState, useEffect, useCallback } from 'react';

export const NICKNAME_STORAGE_KEY = 'ilovelucena_nickname';
const AVATAR_STORAGE_KEY = 'ilovelucena_avatar';
const QUIZ_PROGRESS_KEY = 'ilovelucena_quiz_v1';
const VISITOR_ID_KEY = 'ilovelucena_visitor_id';
const SYNC_EVENT = 'ilovelucena:user-sync';

export const LUCENA_AVATARS = [
  { emoji: '🌴', bg: 'bg-emerald-100 text-emerald-800' },
  { emoji: '🍜', bg: 'bg-amber-100 text-amber-800' },
  { emoji: '🥥', bg: 'bg-teal-100 text-teal-800' },
  { emoji: '🎉', bg: 'bg-rose-100 text-rose-800' },
  { emoji: '🌺', bg: 'bg-pink-100 text-pink-800' },
  { emoji: '🐟', bg: 'bg-sky-100 text-sky-800' },
  { emoji: '👒', bg: 'bg-orange-100 text-orange-800' },
  { emoji: '🏞️', bg: 'bg-lime-100 text-lime-800' },
];

export interface QuizProgress {
  answeredIds: string[];
  seenThisPass: string[];
  correctCount: number;
  wrongCount: number;
  questionsAttempted: number;
}

const DEFAULT_PROGRESS: QuizProgress = {
  answeredIds: [],
  seenThisPass: [],
  correctCount: 0,
  wrongCount: 0,
  questionsAttempted: 0,
};

function generateVisitorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function sanitizeProgress(raw: unknown): QuizProgress {
  if (!raw || typeof raw !== 'object') return DEFAULT_PROGRESS;
  const obj = raw as Record<string, unknown>;
  return {
    answeredIds: Array.isArray(obj.answeredIds)
      ? obj.answeredIds.filter((id): id is string => typeof id === 'string')
      : [],
    seenThisPass: Array.isArray(obj.seenThisPass)
      ? obj.seenThisPass.filter((id): id is string => typeof id === 'string')
      : [],
    correctCount:
      typeof obj.correctCount === 'number' && Number.isFinite(obj.correctCount)
        ? Math.max(0, Math.floor(obj.correctCount))
        : 0,
    wrongCount:
      typeof obj.wrongCount === 'number' && Number.isFinite(obj.wrongCount)
        ? Math.max(0, Math.floor(obj.wrongCount))
        : 0,
    questionsAttempted:
      typeof obj.questionsAttempted === 'number' && Number.isFinite(obj.questionsAttempted)
        ? Math.max(0, Math.floor(obj.questionsAttempted))
        : 0,
  };
}

export function useLucenaUser() {
  const [mounted, setMounted] = useState(false);
  const [visitorId, setVisitorId] = useState('');
  const [nickname, setNicknameState] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [progress, setProgressState] = useState<QuizProgress>(DEFAULT_PROGRESS);

  const loadFromStorage = useCallback(() => {
    try {
      let savedVisitorId = localStorage.getItem(VISITOR_ID_KEY);
      if (!savedVisitorId || !/^[a-zA-Z0-9_-]{16,64}$/.test(savedVisitorId)) {
        savedVisitorId = generateVisitorId();
        localStorage.setItem(VISITOR_ID_KEY, savedVisitorId);
      }
      setVisitorId(savedVisitorId);

      const savedNick = localStorage.getItem(NICKNAME_STORAGE_KEY);
      if (typeof savedNick === 'string') {
        setNicknameState(savedNick.slice(0, 40));
      }

      const savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY);
      if (savedAvatar !== null) {
        const parsedIdx = Number(savedAvatar);
        if (Number.isInteger(parsedIdx) && parsedIdx >= 0 && parsedIdx < LUCENA_AVATARS.length) {
          setAvatarIndex(parsedIdx);
        }
      } else {
        const randomIdx = Math.floor(Math.random() * LUCENA_AVATARS.length);
        localStorage.setItem(AVATAR_STORAGE_KEY, String(randomIdx));
        setAvatarIndex(randomIdx);
      }

      const savedProgress = localStorage.getItem(QUIZ_PROGRESS_KEY);
      if (savedProgress) {
        setProgressState(sanitizeProgress(JSON.parse(savedProgress)));
      }
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  }, []);

  useEffect(() => {
    loadFromStorage();
    setMounted(true);

    const handleSync = () => loadFromStorage();
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadFromStorage]);

  const updateNickname = useCallback((val: string) => {
    const clean = val.slice(0, 40);
    setNicknameState(clean);
    try {
      localStorage.setItem(NICKNAME_STORAGE_KEY, clean);
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const updateProgress = useCallback((updater: (prev: QuizProgress) => QuizProgress) => {
    setProgressState((prev) => {
      const next = sanitizeProgress(updater(prev));
      try {
        localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(SYNC_EVENT));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const cycleAvatar = useCallback(() => {
    setAvatarIndex((prev) => {
      const next = (prev + 1) % LUCENA_AVATARS.length;
      try {
        localStorage.setItem(AVATAR_STORAGE_KEY, String(next));
        window.dispatchEvent(new Event(SYNC_EVENT));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  return {
    mounted,
    visitorId,
    nickname,
    updateNickname,
    avatar: LUCENA_AVATARS[avatarIndex] || LUCENA_AVATARS[0],
    cycleAvatar,
    progress,
    updateProgress,
  };
}
