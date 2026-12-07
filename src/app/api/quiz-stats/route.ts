import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { revalidateTag } from 'next/cache';
import { getEnvVar } from '@/lib/env';
import {
  DEFAULT_QUIZ_ID,
  fetchQuizStatsUncached,
  getQuizStats,
} from '@/lib/quiz-stats';

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{16,64}$/;
const QUIZ_ID_REGEX = /^[a-z0-9-]{3,40}$/;
const ALLOWED_ACTIONS = new Set(['start', 'attempt', 'complete']);

export async function GET(req: NextRequest) {
  const rawQuizId = req.nextUrl.searchParams.get('quizId') || DEFAULT_QUIZ_ID;
  const quizId = QUIZ_ID_REGEX.test(rawQuizId) ? rawQuizId : DEFAULT_QUIZ_ID;

  const stats = await getQuizStats(quizId);
  return NextResponse.json(stats, {
    headers: {
      'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30',
    },
  });
}

export async function POST(req: NextRequest) {
  const dbUrl = getEnvVar('DATABASE_URL');
  if (!dbUrl) {
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { visitorId, quizId: rawQuizId, action } = body as Record<string, unknown>;

  if (typeof visitorId !== 'string' || !VISITOR_ID_REGEX.test(visitorId)) {
    return NextResponse.json({ error: 'Invalid visitorId' }, { status: 400 });
  }

  const quizId =
    typeof rawQuizId === 'string' && QUIZ_ID_REGEX.test(rawQuizId)
      ? rawQuizId
      : DEFAULT_QUIZ_ID;

  if (typeof action !== 'string' || !ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  try {
    const sql = neon(dbUrl);

    if (action === 'start') {
      // First time taking this quiz: inserts 1 row with attempts = 1.
      // If they already started before, leaves existing counts untouched.
      await sql`
        INSERT INTO quiz_participants (visitor_id, quiz_id, attempts)
        VALUES (${visitorId}, ${quizId}, 1)
        ON CONFLICT (visitor_id, quiz_id) DO NOTHING
      `;
    } else if (action === 'attempt') {
      // User clicked "Play Again" and started a new run: increments attempts.
      await sql`
        INSERT INTO quiz_participants (visitor_id, quiz_id, attempts)
        VALUES (${visitorId}, ${quizId}, 1)
        ON CONFLICT (visitor_id, quiz_id)
        DO UPDATE SET attempts = quiz_participants.attempts + 1
      `;
    } else if (action === 'complete') {
      // Marks unique completion once (keeps earliest completed_at timestamp).
      await sql`
        INSERT INTO quiz_participants (visitor_id, quiz_id, attempts, completed_at)
        VALUES (${visitorId}, ${quizId}, 1, NOW())
        ON CONFLICT (visitor_id, quiz_id)
        DO UPDATE SET completed_at = COALESCE(quiz_participants.completed_at, NOW())
      `;
    }

    revalidateTag('quiz-stats', 'max');
    const updatedStats = await fetchQuizStatsUncached(quizId);

    return NextResponse.json(updatedStats, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Failed to record quiz stat:', error);
    return NextResponse.json({ error: 'Failed to update stats' }, { status: 500 });
  }
}
