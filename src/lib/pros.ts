import { neon } from '@neondatabase/serverless';
import { unstable_cache } from 'next/cache';
import { LOCAL_PROS, LocalPro, ServiceCategory } from '@/data/directory';
import { sanitizeSocialUrl } from '@/lib/validate-url';
import { getEnvVar } from '@/lib/env';

interface LocalProRow {
  id: number;
  name: string;
  category: ServiceCategory;
  specialty: string;
  barangay: string;
  price_label: string;
  phone: string;
  fb_url: string | null;
  ig_url: string | null;
  lat: number | string | null;
  lng: number | string | null;
  claimed: boolean;
  verified: boolean;
}

const fetchApprovedFromDb = unstable_cache(
  async (): Promise<LocalPro[]> => {
    if (!getEnvVar('DATABASE_URL')) {
      if (process.env.NODE_ENV === 'production') {
        console.error('[CRITICAL] DATABASE_URL is missing in production!');
      }
      return LOCAL_PROS;
    }

    try {
      const sql = neon(getEnvVar('DATABASE_URL')!);
      const rows = (await sql`
        SELECT id, name, category, specialty, barangay, price_label, phone, fb_url, ig_url, lat, lng, claimed, verified
        FROM local_pros
        WHERE status = 'approved'
        ORDER BY verified DESC, created_at DESC
        LIMIT 100
      `) as LocalProRow[];

      const dbPros: LocalPro[] = rows.map((row) => {
        const parsedLat = row.lat !== null ? Number(row.lat) : NaN;
        const parsedLng = row.lng !== null ? Number(row.lng) : NaN;
        const isVerified = Boolean(row.verified);

        return {
          id: `db-${row.id}`,
          name: row.name,
          category: row.category,
          specialty: row.specialty,
          barangay: row.barangay,
          priceLabel: row.price_label,
          claimed: Boolean(row.claimed),
          verified: isVerified,
          // Strictly strip real contact info unless verified by admin
          phone: isVerified ? row.phone : '',
          fbUrl: isVerified ? (sanitizeSocialUrl(row.fb_url, 'facebook') ?? undefined) : undefined,
          igUrl: isVerified ? (sanitizeSocialUrl(row.ig_url, 'instagram') ?? undefined) : undefined,
          lat: Number.isFinite(parsedLat) ? parsedLat : undefined,
          lng: Number.isFinite(parsedLng) ? parsedLng : undefined,
        };
      });

      return [...dbPros, ...LOCAL_PROS];
    } catch (error) {
      console.error('[DB_ERROR] Failed to fetch approved pros from Neon:', error);
      return LOCAL_PROS;
    }
  },
  ['approved-local-pros'],
  { revalidate: 300, tags: ['local-pros'] }
);

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function getApprovedPros(): Promise<LocalPro[]> {
  const allPros = await fetchApprovedFromDb();

  // Keep verified business owners at the top (shuffled among themselves),
  // and shuffle all remaining listings fairly underneath
  const verifiedPros = shuffleArray(allPros.filter((p) => p.verified));
  const otherPros = shuffleArray(allPros.filter((p) => !p.verified));

  return [...verifiedPros, ...otherPros];
}
