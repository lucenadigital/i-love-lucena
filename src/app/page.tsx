import { getLucenaNews, getLucenaAdvisories } from '@/lib/news';
import { getApprovedPros } from '@/lib/pros';
import { getActiveAdvisories } from '@/lib/advisories';
import { getCommunityPosts } from '@/lib/community';
import { getQuizStats } from '@/lib/quiz-stats';
import { getPublishedQuizSets } from '@/data/quiz';
import LucenaApp from '@/components/LucenaApp';

export default async function HomePage() {
  const [news, pros, pinnedAdvisories, rssAdvisories, communityPosts] = await Promise.all([
    getLucenaNews(),
    getApprovedPros(),
    getActiveAdvisories(),
    getLucenaAdvisories(),
    getCommunityPosts(),
    getQuizStats(),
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

import {
  ChefHat,
  PartyPopper,
  Stethoscope,
  PhoneCall,
  MapPin,
  Search,
  Star,
} from 'lucide-react';

const SERVICE_CATEGORIES = [
  { name: 'Hire a Chef', slug: 'chefs', color: 'bg-teal-700', icon: ChefHat },
  { name: 'Party & Events', slug: 'party-needs', color: 'bg-rose-600', icon: PartyPopper },
  { name: 'Dentists', slug: 'dentists', color: 'bg-sky-700', icon: Stethoscope },
  { name: 'Hotlines', slug: 'hotlines', color: 'bg-red-600', icon: PhoneCall },
];

const FEATURED_PROS = [

];

