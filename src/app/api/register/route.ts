import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { sanitizeSocialUrl } from '@/lib/validate-url';
import { getEnvVar } from '@/lib/env';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      category,
      specialty,
      barangay,
      priceLabel,
      phone,
      fbUrl,
      igUrl,
      lat,
      lng,
    } = body;

    if (!name || !category || !specialty || !barangay || !phone) {
      return NextResponse.json(
        { error: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }
    const cleanPrice = priceLabel?.trim()
      ? String(priceLabel).trim().slice(0, 60)
      : 'Inquire for rates';
    if (!['chefs', 'events-party', 'dentists'].includes(category)) {
      return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
    }

    // Reject invalid social links instead of silently saving unsafe URLs
    const cleanFbUrl = fbUrl?.trim() ? sanitizeSocialUrl(fbUrl, 'facebook') : null;
    if (fbUrl?.trim() && !cleanFbUrl) {
      return NextResponse.json(
        { error: 'Facebook link must start with https://facebook.com...' },
        { status: 400 }
      );
    }

    const cleanIgUrl = igUrl?.trim() ? sanitizeSocialUrl(igUrl, 'instagram') : null;
    if (igUrl?.trim() && !cleanIgUrl) {
      return NextResponse.json(
        { error: 'Instagram link must start with https://instagram.com...' },
        { status: 400 }
      );
    }

    const cleanLat = typeof lat === 'number' && Number.isFinite(lat) ? lat : null;
    const cleanLng = typeof lng === 'number' && Number.isFinite(lng) ? lng : null;

    const sql = neon(getEnvVar('DATABASE_URL')!);

    await sql`
      INSERT INTO local_pros (
        name, category, specialty, barangay, price_label, phone, fb_url, ig_url, lat, lng, status
      )
      VALUES (
        ${String(name).trim().slice(0, 120)},
        ${category},
        ${String(specialty).trim().slice(0, 150)},
        ${String(barangay).trim().slice(0, 120)},
        ${String(priceLabel).trim().slice(0, 60)},
        ${String(phone).trim().slice(0, 30)},
        ${cleanFbUrl},
        ${cleanIgUrl},
        ${cleanLat},
        ${cleanLng},
        'pending'
      )
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to submit registration. Please try again.' },
      { status: 500 }
    );
  }
}
