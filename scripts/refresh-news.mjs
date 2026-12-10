import { neon } from '@neondatabase/serverless';
import { XMLParser } from 'fast-xml-parser';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const sql = neon(DATABASE_URL);
const parser = new XMLParser({ ignoreAttributes: false });
const TIMEOUT_MS = 20_000;
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const FEEDS = [
  {
    key: 'news',
    limit: 15,
    google: '("Lucena City" OR "Quezon Province") when:30d',
    bing: 'Lucena City Quezon news',
  },
  {
    key: 'advisories',
    limit: 3,
    google:
      '("Lucena City" OR "Lucena") ("Walang Pasok" OR "class suspension" OR "CDRRMO" OR "PAGASA" OR "signal no") when:3d',
    bing: 'Lucena City Quezon PAGASA rainfall warning class suspension walang pasok',
  },
];

function formatDate(value) {
  if (!value) return 'Recent';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Manila',
  });
}

// Returns an array of raw RSS items, or null if the request failed.
async function fetchItems(url) {
  const host = new URL(url).hostname;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`${host}: HTTP ${res.status}`);
      return null;
    }
    const raw = parser.parse(await res.text())?.rss?.channel?.item ?? [];
    return Array.isArray(raw) ? raw : [raw];
  } catch (error) {
    console.warn(`${host}: ${error?.name ?? error}`);
    return null;
  }
}

async function fetchGoogle(query, limit) {
  const url = new URL('https://news.google.com/rss/search');
  url.searchParams.set('q', query);
  url.searchParams.set('hl', 'en-PH');
  url.searchParams.set('gl', 'PH');
  url.searchParams.set('ceid', 'PH:en');

  const items = await fetchItems(url.toString());
  if (items === null) return null;

  return items
    .filter((item) => item.title && item.link)
    .slice(0, limit)
    .map((item) => {
      const rawTitle = String(item.title);
      const lastDash = rawTitle.lastIndexOf(' - ');
      const title = lastDash > -1 ? rawTitle.slice(0, lastDash) : rawTitle;
      const sourceText = typeof item.source === 'object' ? item.source?.['#text'] : item.source;
      return {
        title,
        link: String(item.link),
        pubDate: formatDate(item.pubDate),
        source: sourceText || (lastDash > -1 ? rawTitle.slice(lastDash + 3) : 'Local News'),
      };
    });
}

async function fetchBing(query, limit) {
  const url = new URL('https://www.bing.com/news/search');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'rss');
  url.searchParams.set('mkt', 'en-PH');

  const items = await fetchItems(url.toString());
  if (items === null) return null;

  return items
    .filter((item) => item.title && item.link)
    .slice(0, limit)
    .map((item) => ({
      title: String(item.title),
      link: String(item.link),
      pubDate: formatDate(item.pubDate),
      source: item['news:Source'] || 'Local News',
    }));
}

// Returns items, [] if a source answered but found nothing, or null if every source failed.
async function collect(feed) {
  const google = await fetchGoogle(feed.google, feed.limit);
  if (google && google.length > 0) return google;

  const bing = await fetchBing(feed.bing, feed.limit);
  if (bing && bing.length > 0) return bing;

  return google !== null || bing !== null ? [] : null;
}

let failed = 0;

for (const [index, feed] of FEEDS.entries()) {
  if (index > 0) await new Promise((resolve) => setTimeout(resolve, 5000));

  const items = await collect(feed);

  if (items === null) {
    console.warn(`[${feed.key}] all sources failed, keeping the previous data`);
    failed++;
    continue;
  }

  await sql`
    INSERT INTO site_feeds (key, items, updated_at)
    VALUES (${feed.key}, ${JSON.stringify(items)}::jsonb, now())
    ON CONFLICT (key) DO UPDATE
      SET items = EXCLUDED.items, updated_at = now()
  `;
  console.log(`[${feed.key}] saved ${items.length} items`);
}

if (failed === FEEDS.length) {
  console.error('No feeds could be refreshed');
  process.exit(1);
}