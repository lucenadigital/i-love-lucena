import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { revalidateTag, revalidatePath } from 'next/cache';
import { timingSafeEqual } from 'crypto';
import { sanitizePostImage } from '@/lib/community';
import { getEnvVar } from '@/lib/env';

function safeCompare(a: string, b?: string): boolean {
  if (!b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function getAuthorizedRole(req: Request): 'superadmin' | 'manager' | null {
  const pwd = req.headers.get('x-admin-password') || '';
  if (!pwd) return null;
  if (safeCompare(pwd, getEnvVar('ADMIN_PASSWORD'))) return 'superadmin';
  if (safeCompare(pwd, getEnvVar('MANAGER_PASSWORD'))) return 'manager';
  return null;
}

export async function GET(req: Request) {
  const role = getAuthorizedRole(req);
  if (!role) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sql = neon(getEnvVar('DATABASE_URL')!);
  const posts = await sql`
    SELECT id, author_role, content, image_data, created_at
    FROM community_posts
    ORDER BY created_at DESC
    LIMIT 20
  `;
  const comments = await sql`
    SELECT id, post_id, nickname, comment, created_at
    FROM community_comments
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return NextResponse.json({
    posts: posts.map((p) => ({
      ...p,
      comments: comments.filter((c) => c.post_id === p.id),
    })),
  });
}

export async function POST(req: Request) {
  const role = getAuthorizedRole(req);
  if (!role) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const content = String(body.content || '').trim().slice(0, 2000);
    const imageData = sanitizePostImage(body.imageData);

    if (!content && !imageData) {
      return NextResponse.json({ error: 'Please add text or an image.' }, { status: 400 });
    }

    const sql = neon(getEnvVar('DATABASE_URL')!);
    const authorLabel = role === 'superadmin' ? 'Mamang Julian' : 'Aleng Uta';

    const inserted = await sql`
      INSERT INTO community_posts (author_role, content, image_data)
      VALUES (${authorLabel}, ${content}, ${imageData})
      RETURNING id, author_role, content, image_data, created_at
    `;

    revalidateTag('community-posts', 'max');
    revalidatePath('/');

    return NextResponse.json({ post: { ...inserted[0], comments: [] } });
  } catch (err) {
    console.error('Create post error:', err);
    return NextResponse.json({ error: 'Failed to publish post.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const role = getAuthorizedRole(req);
  if (!role) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const postId = Number(searchParams.get('postId'));
  const commentId = Number(searchParams.get('commentId'));
  const sql = neon(getEnvVar('DATABASE_URL')!);

  if (Number.isInteger(postId) && postId > 0) {
    await sql`DELETE FROM community_posts WHERE id = ${postId}`;
  } else if (Number.isInteger(commentId) && commentId > 0) {
    await sql`DELETE FROM community_comments WHERE id = ${commentId}`;
  } else {
    return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
  }

  revalidateTag('community-posts', 'max');
  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
