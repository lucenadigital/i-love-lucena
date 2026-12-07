import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getEnvVar } from '@/lib/env';
import { getCommunityPosts } from '@/lib/community';

export async function GET(req: NextRequest) {
  const isCheckOnly = req.nextUrl.searchParams.get('check') === '1';

  if (isCheckOnly) {
    const dbUrl = getEnvVar('DATABASE_URL');
    if (!dbUrl) {
      return NextResponse.json({ latestId: 0 });
    }

    try {
      const sql = neon(dbUrl);
      const rows = await sql`
        SELECT COALESCE(MAX(id), 0)::int AS latest_id
        FROM community_posts
      `;
      return NextResponse.json(
        { latestId: Number(rows[0]?.latest_id ?? 0) },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=15',
          },
        }
      );
    } catch (error) {
      console.error('Failed to check latest community post ID:', error);
      return NextResponse.json({ latestId: 0 }, { status: 500 });
    }
  }

  const posts = await getCommunityPosts();
  return NextResponse.json(
    { posts },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    }
  );
}
