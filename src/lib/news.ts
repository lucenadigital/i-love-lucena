import { unstable_cache } from 'next/cache';
import { XMLParser } from 'fast-xml-parser';

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

type RssItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  source?: string | { '#text'?: string };
  'news:Source'?: string;
};

const FETCH_TIMEOUT_MS = 3000;
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const parser = new XMLParser({ ignoreAttributes: false });

function formatDate(value?: string): string {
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

// One shared fetch+parse helper with a hard timeout, so a slow feed
// can never hold up the page for more than FETCH_TIMEOUT_MS.
async function fetchRssItems(url: string): Promise<RssItem[]> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      cache: 'no-store', // caching is handled by unstable_cache below
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const raw = parser.parse(xml)?.rss?.channel?.item ?? [];
    return Array.isArray(raw) ? raw : [raw];
  } catch (error) {
    const reason = error instanceof Error ? error.name : String(error);
    console.error(`RSS fetch failed (${reason}):`, url.split('?')[0]);
    return [];
  }
}

async function fetchGoogleRss(query: string, limit: number): Promise<NewsItem[]> {
  const url = new URL('/rss/search', 'https://news.' + 'google.com');
  url.searchParams.set('q', query);
  url.searchParams.set('hl', 'en-PH');
  url.searchParams.set('gl', 'PH');
  url.searchParams.set('ceid', 'PH:en');

  const items = await fetchRssItems(url.toString());

  return items
    .filter((item) => item.title && item.link)
    .slice(0, limit)
    .map((item) => {
      const rawTitle = String(item.title);
      const lastDash = rawTitle.lastIndexOf(' - ');
      const cleanTitle = lastDash > -1 ? rawTitle.slice(0, lastDash) : rawTitle;
      const sourceText =
        typeof item.source === 'object' ? item.source?.['#text'] : item.source;

      return {
        title: cleanTitle,
        link: String(item.link),
        pubDate: formatDate(item.pubDate),
        source: sourceText || (lastDash > -1 ? rawTitle.slice(lastDash + 3) : 'Local News'),
      };
    });
}

async function fetchBingRss(query: string, limit: number): Promise<NewsItem[]> {
  const url = new URL('/news/search', 'https://bing.com');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'rss');
  url.searchParams.set('mkt', 'en-PH');

  const items = await fetchRssItems(url.toString());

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

// Ask Google and Bing at the same time and prefer Google's results.
// Worst case is ~3s (one timeout) instead of Google's timeout + Bing's timeout.
async function fetchWithFallback(
  googleQuery: string,
  bingQuery: string,
  limit: number
): Promise<NewsItem[]> {
  const [google, bing] = await Promise.all([
    fetchGoogleRss(googleQuery, limit),
    fetchBingRss(bingQuery, limit),
  ]);
  return google.length > 0 ? google : bing;
}

export const getLucenaNews = unstable_cache(
  async (): Promise<NewsItem[]> =>
    fetchWithFallback(
      '("Lucena City" OR "Quezon Province") when:30d',
      'Lucena City Quezon news',
      15
    ),
  ['lucena-news'],
  { revalidate: 300, tags: ['news'] }
);

export const getLucenaAdvisories = unstable_cache(
  async (): Promise<NewsItem[]> =>
    fetchWithFallback(
      '("Lucena City" OR "Lucena") ("Walang Pasok" OR "class suspension" OR "CDRRMO" OR "PAGASA" OR "signal no") when:3d',
      'Lucena City Quezon PAGASA rainfall warning class suspension walang pasok',
      3
    ),
  ['lucena-advisories'],
  { revalidate: 120, tags: ['advisories'] }
);