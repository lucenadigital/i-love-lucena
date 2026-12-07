export interface QuizQuestion {
  id: string;
  question: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface QuizSet {
  id: string;
  title: string;
  shortLabel: string;
  isPublished: boolean;
  questions: QuizQuestion[];
}

export interface QuizStats {
  quizId: string;
  uniqueTakers: number;
  totalAttempts: number;
  uniqueCompleters: number;
}

export const DEFAULT_QUIZ_ID = 'lucena-vol-1';

export const EMPTY_QUIZ_STATS: QuizStats = {
  quizId: DEFAULT_QUIZ_ID,
  uniqueTakers: 0,
  totalAttempts: 0,
  uniqueCompleters: 0,
};
