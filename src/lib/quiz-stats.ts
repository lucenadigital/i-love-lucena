import { neon } from '@neondatabase/serverless';
import { unstable_cache } from 'next/cache';
import { getEnvVar } from '@/lib/env';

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

export async function fetchQuizStatsUncached(
  quizId: string = DEFAULT_QUIZ_ID
): Promise<QuizStats> {
  const dbUrl = getEnvVar('DATABASE_URL');
  if (!dbUrl) return { ...EMPTY_QUIZ_STATS, quizId };

  try {
    const sql = neon(dbUrl);
    const rows = await sql`
      SELECT
        COUNT(*)::int AS unique_takers,
        COALESCE(SUM(attempts), 0)::int AS total_attempts,
        COUNT(completed_at)::int AS unique_completers
      FROM quiz_participants
      WHERE quiz_id = ${quizId}
    `;

    const row = rows[0];
    return {
      quizId,
      uniqueTakers: Number(row?.unique_takers ?? 0),
      totalAttempts: Number(row?.total_attempts ?? 0),
      uniqueCompleters: Number(row?.unique_completers ?? 0),
    };
  } catch (error) {
    console.error('Failed to fetch quiz stats:', error);
    return { ...EMPTY_QUIZ_STATS, quizId };
  }
}

export const getQuizStats = unstable_cache(
  async (quizId: string = DEFAULT_QUIZ_ID): Promise<QuizStats> => {
    return fetchQuizStatsUncached(quizId);
  },
  ['lucena-quiz-stats'],
  { tags: ['quiz-stats'], revalidate: 30 }
);
