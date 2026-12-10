import { getLucenaNews, getLucenaAdvisories } from '@/lib/news';
import { getApprovedPros } from '@/lib/pros';
import { getActiveAdvisories } from '@/lib/advisories';
import { getCommunityPosts } from '@/lib/community';
import { getPublishedQuizSets } from '@/data/quiz';
import LucenaApp from '@/components/LucenaApp';

// Keep rendering per request until the R2 incremental cache is set up.
// Then replace this line with: export const revalidate = 60;
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const time = async <T,>(label: string, p: Promise<T>): Promise<T> => {
    const t = Date.now();
    try {
      return await p;
    } finally {
      console.log(`[home] ${label}: ${Date.now() - t} ms`);
    }
  };

  const [news, pros, pinnedAdvisories, rssAdvisories, communityPosts] = await Promise.all([
    time('news', getLucenaNews()),
    time('pros', getApprovedPros()),
    time('pinned', getActiveAdvisories()),
    time('rss-advisories', getLucenaAdvisories()),
    time('posts', getCommunityPosts()),
  ]);

  const publishedQuizSets = getPublishedQuizSets();

  return (
    <LucenaApp
      initialNews={news}
      initialPros={pros}
      pinnedAdvisories={pinnedAdvisories}
      rssAdvisories={rssAdvisories}
      initialPosts={communityPosts}
      quizSets={publishedQuizSets}
    />
  );
}