import { getLucenaNews, getLucenaAdvisories } from '@/lib/news';
import { getApprovedPros } from '@/lib/pros';
import { getActiveAdvisories } from '@/lib/advisories';
import { getCommunityPosts } from '@/lib/community';
import { getQuizStats } from '@/lib/quiz-stats';
import { getPublishedQuizSets } from '@/data/quiz';
import LucenaApp from '@/components/LucenaApp';

import type { Metadata } from 'next';

type PageProps = {
  searchParams: Promise<{
    quiz?: string;
    correct?: string;
    wrong?: string;
    variant?: string;
  }>;
};

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const quizName = params.quiz;
  const correct = params.correct;
  const wrong = params.wrong;

  // Clamp variant between 1 and 5, defaulting to 1
  const parsedVariant = Number(params.variant);
  const variant =
    Number.isInteger(parsedVariant) && parsedVariant >= 1 && parsedVariant <= 5
      ? parsedVariant
      : 1;

  if (quizName && correct !== undefined) {
    const title = `Certified Batang Lucena! Completed ${quizName} (${correct} Correct)`;
    const description = `I completed ${quizName} of Lucena Quiz (${correct} Correct, ${wrong ?? 0} Wrong)! Can you complete it too?`;
    const siteOrigin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      'https://i-love-lucena.' + 'michaelcastrillo.workers.dev';
    const imageUrl = `${siteOrigin}/og-quiz-${variant}.jpg`;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        images: [
          {
            url: imageUrl,
            width: 1424,
            height: 752,
            alt: 'Certified Batang Lucena Quiz',
          },
        ],
      },
    };
  }

  return {};
}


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

