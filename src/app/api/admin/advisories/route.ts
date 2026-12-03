import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { revalidateTag, revalidatePath } from 'next/cache';
import crypto from 'crypto';
import { getEnvVar } from '@/lib/env';

function timingSafeMatch(input: string, secret: string | undefined): boolean {
  if (!secret || !input) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(secret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isAuthorized(password: string | null): boolean {
  if (!password) return false;
  return (
    timingSafeMatch(password, getEnvVar('ADMIN_PASSWORD')) ||
    timingSafeMatch(password, getEnvVar('MANAGER_PASSWORD'))
  );
}

function sanitizeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  if (!isAuthorized(request.headers.get('x-admin-password'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const sql = neon(getEnvVar('DATABASE_URL')!);
    const rows = await sql`
      SELECT id, title, source_label, source_url, active, expires_at, created_at
      FROM advisories
      WHERE active = true
        AND (expires_at IS NULL OR expires_at > NOW())
      ORDER BY created_at DESC
      LIMIT 5
    `;
    return NextResponse.json({ advisories: rows });
  } catch (error) {
    console.error('Advisories GET error:', error);
    return NextResponse.json({ error: 'Failed to load advisories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAuthorized(request.headers.get('x-admin-password'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, sourceLabel, sourceUrl, hoursValid } = await request.json();

    if (!title || !String(title).trim()) {
      return NextResponse.json({ error: 'Advisory headline is required.' }, { status: 400 });
    }

    const cleanUrl = sourceUrl?.trim() ? sanitizeHttpsUrl(sourceUrl) : null;
    if (sourceUrl?.trim() && !cleanUrl) {
      return NextResponse.json(
        { error: 'Source link must start with https://' },
        { status: 400 }
      );
    }

    const hours = Number(hoursValid) || 24;
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

    const sql = neon(getEnvVar('DATABASE_URL')!);
    const inserted = await sql`
      INSERT INTO advisories (title, source_label, source_url, active, expires_at)
      VALUES (
        ${String(title).trim().slice(0, 180)},
        ${String(sourceLabel || 'Lucena City PIO').trim().slice(0, 50)},
        ${cleanUrl},
        true,
        ${expiresAt}
      )
      RETURNING id, title, source_label, source_url, active, expires_at
    `;

    revalidateTag('advisories', 'max');
    revalidatePath('/');
    return NextResponse.json({ success: true, advisory: inserted[0] });
  } catch (error) {
    console.error('Advisories POST error:', error);
    return NextResponse.json({ error: 'Failed to post advisory' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request.headers.get('x-admin-password'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Missing advisory ID' }, { status: 400 });
    }

    const sql = neon(getEnvVar('DATABASE_URL')!);
    await sql`
      UPDATE advisories
      SET active = false
      WHERE id = ${Number(id)}
    `;

    revalidateTag('advisories', 'max');
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Advisories DELETE error:', error);
    return NextResponse.json({ error: 'Failed to remove advisory' }, { status: 500 });
  }
}
