import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { revalidateTag, revalidatePath } from 'next/cache';
import { sanitizeSocialUrl } from '@/lib/validate-url';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import crypto from 'crypto';

type AdminRole = 'superadmin' | 'manager' | null;

const ALLOWED_CATEGORIES = ['chefs', 'events-party', 'dentists'];
const ALLOWED_STATUSES = ['pending', 'approved', 'rejected'];

function timingSafeMatch(input: string, secret: string | undefined): boolean {
  if (!secret || !input) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(secret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getEnvVar(key: 'ADMIN_PASSWORD' | 'MANAGER_PASSWORD' | 'DATABASE_URL'): string | undefined {
  try {
    const { env } = getCloudflareContext();
    const cfEnv = env as Record<string, string | undefined>;
    if (cfEnv?.[key]) return cfEnv[key];
  } catch {
    // Fallback when running outside Cloudflare runtime (e.g., local next dev)
  }
  return process.env[key];
}

function getAdminRole(password: string | null): AdminRole {
  if (!password) return null;
  if (timingSafeMatch(password.trim(), getEnvVar('ADMIN_PASSWORD')?.trim())) return 'superadmin';
  if (timingSafeMatch(password.trim(), getEnvVar('MANAGER_PASSWORD')?.trim())) return 'manager';
  return null;
}


export async function GET(request: Request) {
  const role = getAdminRole(request.headers.get('x-admin-password'));
  if (!role) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const sql = neon(getEnvVar('DATABASE_URL')!);
    const rows = await sql`
      SELECT id, name, category, specialty, barangay, price_label, phone, fb_url, ig_url, lat, lng, status, claimed, created_at
      FROM local_pros
      ORDER BY
        CASE WHEN status = 'pending' THEN 0 ELSE 1 END,
        created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ role, pros: rows });
  } catch (error) {
    console.error('Admin GET error:', error);
    return NextResponse.json({ error: 'Database query failed' }, { status: 500 });
  }
}

// Manager & Superadmin: Approve or Reject
export async function PATCH(request: Request) {
  const role = getAdminRole(request.headers.get('x-admin-password'));
  if (!role) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
  const { id, action } = await request.json();
if (!id || !['approve', 'unapprove', 'reject', 'verify', 'unverify'].includes(action)) {
  return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
}

const sql = neon(getEnvVar('DATABASE_URL')!);

if (action === 'approve') {
  await sql`
    UPDATE local_pros
    SET status = 'approved'
    WHERE id = ${Number(id)}
  `;
} else if (action === 'unapprove') {
  await sql`
    UPDATE local_pros
    SET status = 'pending', verified = false
    WHERE id = ${Number(id)}
  `;
} else if (action === 'reject') {
  await sql`
    UPDATE local_pros
    SET status = 'rejected', verified = false
    WHERE id = ${Number(id)}
  `;
} else {
  const isVerified = action === 'verify';
  await sql`
    UPDATE local_pros
    SET verified = ${isVerified}, claimed = ${isVerified ? true : sql`claimed`}
    WHERE id = ${Number(id)}
  `;
}

revalidateTag('local-pros', 'max');
revalidatePath('/');
return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Admin PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}

// Superadmin ONLY: Edit listing details
export async function PUT(request: Request) {
  const role = getAdminRole(request.headers.get('x-admin-password'));
  if (role !== 'superadmin') {
    return NextResponse.json({ error: 'Superadmin access required' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const {
      id,
      name,
      category,
      specialty,
      barangay,
      price_label,
      phone,
      fb_url,
      ig_url,
      status,
      claimed,
      verified,
    } = body;

    if (!id || !name || !category || !specialty || !barangay) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: 'Invalid category selected.' }, { status: 400 });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status selected.' }, { status: 400 });
    }

    const cleanPrice = price_label?.trim()
      ? String(price_label).trim().slice(0, 60)
      : 'Inquire for rates';

    const cleanFb = fb_url?.trim() ? sanitizeSocialUrl(fb_url, 'facebook') : null;
    if (fb_url?.trim() && !cleanFb) {
      return NextResponse.json({ error: 'Invalid Facebook HTTPS URL' }, { status: 400 });
    }

    const cleanIg = ig_url?.trim() ? sanitizeSocialUrl(ig_url, 'instagram') : null;
    if (ig_url?.trim() && !cleanIg) {
      return NextResponse.json({ error: 'Invalid Instagram HTTPS URL' }, { status: 400 });
    }

    const sql = neon(getEnvVar('DATABASE_URL')!);
    const updatedRows = await sql`
      UPDATE local_pros
      SET
        name = ${String(name).trim().slice(0, 120)},
        category = ${category},
        specialty = ${String(specialty).trim().slice(0, 150)},
        barangay = ${String(barangay).trim().slice(0, 120)},
        price_label = ${cleanPrice},
        phone = ${String(phone || '').trim().slice(0, 30)},
        fb_url = ${cleanFb},
        ig_url = ${cleanIg},
        status = ${status},
        claimed = ${Boolean(claimed)},
        verified = ${Boolean(verified)}
      WHERE id = ${Number(id)}
      RETURNING id, name, category, specialty, barangay, price_label, phone, fb_url, ig_url, lat, lng, status, claimed, verified
    `;

    if (updatedRows.length === 0) {
      return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
    }

    revalidateTag('local-pros', 'max');
    revalidatePath('/');
    return NextResponse.json({ success: true, pro: updatedRows[0] });
  } catch (error) {
    console.error('Admin PUT error:', error);
    return NextResponse.json({ error: 'Failed to save changes' }, { status: 500 });
  }
}

