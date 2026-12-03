import { XMLParser } from 'fast-xml-parser';

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

async function fetchGoogleRss(query: string, limit: number): Promise<NewsItem[]> {
  const url = new URL('/rss/search', 'https://news.' + 'google.com');
  url.searchParams.set('q', query);
  url.searchParams.set('hl', 'en-PH');
  url.searchParams.set('gl', 'PH');
  url.searchParams.set('ceid', 'PH:en');

  try {
    const res = await fetch(url.toString(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      next: { revalidate: 120 },
    });

    if (!res.ok) return [];

    const xml = await res.text();
    const parser = new XMLParser({ ignoreAttributes: false });
    const parsed = parser.parse(xml);
    const rawItems = parsed?.rss?.channel?.item || [];
    const items = Array.isArray(rawItems) ? rawItems : [rawItems];

    return items.slice(0, limit).map((item: any) => {
      const rawTitle: string = item.title || '';
      const lastDash = rawTitle.lastIndexOf(' - ');
      const cleanTitle = lastDash > -1 ? rawTitle.slice(0, lastDash) : rawTitle;
      const source =
        item.source?.['#text'] ||
        (lastDash > -1 ? rawTitle.slice(lastDash + 3) : 'Local News');

      return {
        title: cleanTitle,
        link: item.link,
        pubDate: new Date(item.pubDate).toLocaleDateString('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        source,
      };
    });
  } catch (error) {
    console.error('Failed to fetch RSS:', error);
    return [];
  }
}
async function fetchBingRss(query: string, limit: number): Promise<NewsItem[]> {
  const url = new URL('/news/search', 'https://bing.com');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'rss');
  url.searchParams.set('mkt', 'en-PH');

  try {
    const res = await fetch(url.toString(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      next: { revalidate: 120 },
    });

    if (!res.ok) return [];

    const xml = await res.text();
    const parser = new XMLParser({ ignoreAttributes: false });
    const parsed = parser.parse(xml);
    const rawItems = parsed?.rss?.channel?.item || [];
    const items = Array.isArray(rawItems) ? rawItems : [rawItems];

    return items.slice(0, limit).map((item: any) => ({
      title: item.title || '',
      link: item.link,
      pubDate: item.pubDate
        ? new Date(item.pubDate).toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : 'Recent',
      source: item['news:Source'] || 'Local News',
    }));
  } catch {
    return [];
  }
}


export async function getLucenaNews(): Promise<NewsItem[]> {
  const googleItems = await fetchGoogleRss('("Lucena City" OR "Quezon Province") when:30d', 15);
  if (googleItems.length > 0) return googleItems;

  return fetchBingRss('Lucena City Quezon news', 15);
}


export async function getLucenaAdvisories(): Promise<NewsItem[]> {
  const googleItems = await fetchGoogleRss(
    '("Lucena City" OR "Lucena") ("Walang Pasok" OR "class suspension" OR "CDRRMO" OR "PAGASA" OR "signal no") when:3d',
    3
  );
  if (googleItems.length > 0) return googleItems;

  return fetchBingRss(
    'Lucena City Quezon PAGASA rainfall warning class suspension walang pasok',
    3
  );
}



