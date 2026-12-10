import { neon } from '@neondatabase/serverless';
import { getEnvVar } from '@/lib/env';

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

const HOUR_MS = 60 * 60 * 1000;

// If the refresh job stops working, old data is hidden instead of shown forever.
// Advisories (class suspensions, weather warnings) go stale much faster than news.
const MAX_AGE_MS = {
  news: 7 * 24 * HOUR_MS,
  advisories: 12 * HOUR_MS,
} as const;

async function readFeed(key: keyof typeof MAX_AGE_MS): Promise<NewsItem[]> {
  const databaseUrl = getEnvVar('DATABASE_URL');
  if (!databaseUrl) return [];

  try {
    const sql = neon(databaseUrl);
    const rows = await sql`
      SELECT items, updated_at FROM site_feeds WHERE key = ${key} LIMIT 1
    `;
    const row = rows[0];
    if (!row || !Array.isArray(row.items)) return [];

    const age = Date.now() - new Date(row.updated_at).getTime();
    if (age > MAX_AGE_MS[key]) return [];

    return row.items as NewsItem[];
  } catch (error) {
    console.error(`Failed to read feed "${key}":`, error instanceof Error ? error.name : error);
    return [];
  }
}

export const getLucenaNews = () => readFeed('news');
export const getLucenaAdvisories = () => readFeed('advisories');