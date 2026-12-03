import { neon } from '@neondatabase/serverless';
import { unstable_cache } from 'next/cache';
import { getEnvVar } from '@/lib/env';

export interface AdvisoryBanner {
  id: number;
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
}

function safeHttpsUrl(u: string | null): string | undefined {
  if (!u) return undefined;
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

export const getActiveAdvisories = unstable_cache(
  async (): Promise<AdvisoryBanner[]> => {
    if (!getEnvVar('DATABASE_URL')) return [];
    try {
      const sql = neon(getEnvVar('DATABASE_URL')!);
      const rows = await sql`
        SELECT id, title, source_label, source_url
        FROM advisories
        WHERE active = true
          AND (expires_at IS NULL OR expires_at > NOW())
        ORDER BY created_at DESC
        LIMIT 3
      `;
      return rows.map((r: any) => ({
        id: Number(r.id),
        title: String(r.title),
        sourceLabel: String(r.source_label || 'Lucena City PIO'),
        sourceUrl: safeHttpsUrl(r.source_url),
      }));
    } catch (error) {
      console.error('Failed to fetch advisories:', error);
      return [];
    }
  },
  ['active-advisories'],
  { revalidate: 120, tags: ['advisories'] }
);
