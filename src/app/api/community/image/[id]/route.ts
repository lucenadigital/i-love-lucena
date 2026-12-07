import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getEnvVar } from '@/lib/env';

const DATA_URI_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const postId = Number(id);

  if (!Number.isInteger(postId) || postId <= 0) {
    return new NextResponse('Invalid image ID', { status: 400 });
  }

  const dbUrl = getEnvVar('DATABASE_URL');
  if (!dbUrl) {
    return new NextResponse('Database unavailable', { status: 503 });
  }

  try {
    const sql = neon(dbUrl);
    const rows = await sql`
      SELECT image_data
      FROM community_posts
      WHERE id = ${postId}
      LIMIT 1
    `;

    const rawImage = rows[0]?.image_data;
    if (typeof rawImage !== 'string') {
      return new NextResponse('Not found', { status: 404 });
    }

    const match = rawImage.trim().match(DATA_URI_REGEX);
    if (!match) {
      return new NextResponse('Invalid image format', { status: 422 });
    }

    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const base64Body = match[2];
    const binaryBuffer = Buffer.from(base64Body, 'base64');

    return new NextResponse(binaryBuffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': String(binaryBuffer.byteLength),
        'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Failed to serve community image:', error);
    return new NextResponse('Failed to load image', { status: 500 });
  }
}
