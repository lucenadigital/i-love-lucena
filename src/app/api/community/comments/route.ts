import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { revalidateTag, revalidatePath } from 'next/cache';
import { getEnvVar } from '@/lib/env';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const postId = Number(body.postId);
    const nickname = String(body.nickname || '').trim().slice(0, 40);
    const comment = String(body.comment || '').trim().slice(0, 500);
    // Honeypot field for bots
    if (body.website) {
      return NextResponse.json({ ok: true });
    }

    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });
    }
    if (!nickname || !comment) {
      return NextResponse.json({ error: 'Nickname and comment are required.' }, { status: 400 });
    }

    const sql = neon(getEnvVar('DATABASE_URL')!);
    const inserted = await sql`
      INSERT INTO community_comments (post_id, nickname, comment)
      VALUES (${postId}, ${nickname}, ${comment})
      RETURNING id, post_id, nickname, comment, created_at
    `;

    revalidateTag('community-posts', 'max');
    revalidatePath('/');

    return NextResponse.json({
      comment: {
        ...inserted[0],
        created_at: new Date(inserted[0].created_at).toISOString(),
      },
    });
  } catch (err) {
    console.error('Comment error:', err);
    return NextResponse.json({ error: 'Failed to post comment.' }, { status: 500 });
  }
}
