'use client';

import { useState } from 'react';
import Link from 'next/link';
import { NewsItem } from '@/lib/news';
import { AdvisoryBanner } from '@/lib/advisories';
import { EMERGENCY_HOTLINES, LocalPro, ServiceCategory } from '@/data/directory';
import { getDistanceKm } from '@/lib/distance';
import CommunityFeed from '@/components/CommunityFeed';
import { CommunityPost } from '@/lib/community';
import UserProfileSidebar from '@/components/UserProfileSidebar';
import LucenaQuizCard from '@/components/LucenaQuizCard';
import type { QuizSet, QuizStats } from '@/lib/quiz-types';
import {
  LayoutGrid,
  ChefHat,
  PartyPopper,
  Stethoscope,
  PhoneCall,
  MapPin,
  Search,
  BadgeCheck,
  ExternalLink,
  PlusCircle,
  Navigation,
  Loader2,
  ShieldAlert,
  Megaphone,
} from 'lucide-react';

type ActiveTab = 'all' | ServiceCategory | 'hotlines';

const NAV_ITEMS: {
  name: string;
  slug: ActiveTab;
  accent: string;
  icon: typeof ChefHat;
}[] = [
  { name: 'All Updates', slug: 'all', accent: 'text-slate-700', icon: LayoutGrid },
  { name: 'Events & Party', slug: 'events-party', accent: 'text-rose-600', icon: PartyPopper },
  { name: 'Dentists', slug: 'dentists', accent: 'text-sky-700', icon: Stethoscope },
  { name: 'Hire a Chef', slug: 'chefs', accent: 'text-teal-700', icon: ChefHat },
  { name: 'Hotlines', slug: 'hotlines', accent: 'text-red-600', icon: PhoneCall },
];

const safeSocialHref = (u?: string): string | undefined => {
  if (!u) return undefined;
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
};

export default function LucenaApp({
  initialNews,
  initialPros = [],
  pinnedAdvisories = [],
  rssAdvisories = [],
  initialPosts = [],
  initialQuizStats,
  quizSets = [],
}: {
  initialNews: NewsItem[];
  initialPros?: LocalPro[];
  pinnedAdvisories?: AdvisoryBanner[];
  rssAdvisories?: NewsItem[];
  initialPosts?: CommunityPost[];
  initialQuizStats?: QuizStats;
  quizSets?: QuizSet[];
}) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const handleToggleNearest = () => {
    setGpsError('');
    if (userCoords) {
      setUserCoords(null);
      return;
    }
    if (!navigator.geolocation) {
      setGpsError('Location is not supported on this device.');
      return;
    }
    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocatingUser(false);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('Location blocked. Click the tune/lock icon in your browser address bar to allow location.');
        } else if (err.code === err.TIMEOUT) {
          setGpsError('Location request timed out. Please try again.');
        } else {
          setGpsError('Unable to detect your location on this device.');
        }
        setLocatingUser(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const query = search.trim().toLowerCase();

  const filteredNews = initialNews.filter(
    (item) =>
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.source.toLowerCase().includes(query)
  );

  const filteredPros = initialPros
    .filter((pro) => {
      const matchesCategory =
        activeTab === 'all' || (activeTab !== 'hotlines' && pro.category === activeTab);
      const matchesSearch =
        !query ||
        pro.name.toLowerCase().includes(query) ||
        pro.specialty.toLowerCase().includes(query) ||
        pro.barangay.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    })
    .map((pro) => {
      const distanceKm =
        userCoords && typeof pro.lat === 'number' && typeof pro.lng === 'number'
          ? getDistanceKm(userCoords.lat, userCoords.lng, pro.lat, pro.lng)
          : null;
      return { ...pro, distanceKm };
    })
    .sort((a, b) => {
      if (!userCoords) return 0;
      if (a.distanceKm === null && b.distanceKm === null) return 0;
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });

  const filteredHotlines = EMERGENCY_HOTLINES.filter(
    (h) =>
      !query ||
      h.name.toLowerCase().includes(query) ||
      h.number.toLowerCase().includes(query)
  );

  //const topRssAdvisory = rssAdvisories[0];
  const topRssAdvisory = rssAdvisories.find((item) => {
    // 1. Must mention Lucena or Quezon (filters out Cavite, Laguna, etc.)
    const isLocal = /lucena|quezon/i.test(item.title);
    if (!isLocal) return false;

    // 2. Must be published within the last 48 hours
    const publishedTime = Date.parse(item.pubDate);
    if (Number.isNaN(publishedTime)) return false;
    const ageInHours = (Date.now() - publishedTime) / (1000 * 60 * 60);
    return ageInHours >= 0 && ageInHours <= 48;
  }); 
  /*
  const matchedRssAdvisory = rssAdvisories.find((item) => {
    // 1. Must mention Lucena or Quezon (filters out Cavite, Laguna, etc.)
    const isLocal = /lucena|quezon/i.test(item.title);
    if (!isLocal) return false;

    // 2. Must be published within the last 48 hours
    const publishedTime = Date.parse(item.pubDate);
    if (Number.isNaN(publishedTime)) return false;
    const ageInHours = (Date.now() - publishedTime) / (1000 * 60 * 60);
    return ageInHours >= -12 && ageInHours <= 48; // -12 buffer handles timezone differences
  });

  // TEMPORARY FALLBACK: Remove this object later when you want the banner hidden during quiet days
  const FALLBACK_ADVISORY = {
    title: "No active class suspensions or weather alerts in Lucena City today. Stay safe!",
    link: "",
    source: "I Love Lucena",
    pubDate: "",
  };

  const topRssAdvisory = matchedRssAdvisory || FALLBACK_ADVISORY;*/

  const topPinned = pinnedAdvisories[0];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
<button
  type="button"
  onClick={() => {
    setActiveTab('all');
    setSearch('');
  }}
  aria-label="I Love Lucena Home"
  className="text-left shrink-0 group"
>
  <div className="flex items-center gap-1.5 leading-none select-none">
    <span className="font-serif font-black text-2xl tracking-tight text-slate-900">
      I
    </span>
    <svg
      viewBox="0 0 32 30"
      aria-hidden="true"
      className="w-6 h-6 shrink-0 drop-shadow-xs transition-transform group-hover:scale-105"
    >
      <defs>
        <linearGradient id="lucenaHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff4d6d" />
          <stop offset="45%" stopColor="#ef233c" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
      </defs>
      <path
        fill="url(#lucenaHeartGrad)"
        d="M16 28.5C15.5 28.5 2 19.6 2 9.6 2 4.8 5.7 1.2 10.2 1.2c2.7 0 4.8 1.3 5.8 3.2 1-1.9 3.1-3.2 5.8-3.2C26.3 1.2 30 4.8 30 9.6c0 10-13.5 18.9-14 18.9z"
      />
      <path
        fill="#ffffff"
        fillOpacity="0.28"
        d="M9.5 4.2c-2.6 0-4.7 2.1-4.7 4.7 0 1.4.6 2.7 1.6 3.6-.3-.8-.5-1.6-.5-2.5 0-2.8 2.2-5 5-5 .9 0 1.7.2 2.4.6-.9-.9-2.2-1.4-3.8-1.4z"
      />
    </svg>
    <span className="font-sans font-black text-xl sm:text-2xl tracking-wide text-slate-900">
      LUCENA
    </span>
  </div>
  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
    <MapPin className="w-3 h-3 text-rose-600" /> Lucena City, Quezon
  </p>
</button>


          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Lucena"
              className="w-full pl-9 pr-3 py-2 text-base bg-slate-100 rounded-full border border-transparent focus:border-teal-600 focus:bg-white outline-none"
            />
          </div>
        </div>
      </header>

      <nav
        aria-label="Service categories"
        className="lg:hidden sticky top-[61px] z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-2 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveTab(item.slug)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : item.accent}`} />
                {item.name}
              </button>
            );
          })}
        </div>
      </nav>
      <div className="max-w-[1440px] mx-auto px-4 pt-5 flex flex-col lg:flex-row gap-6 items-start">
        <aside className="hidden lg:block w-64 shrink-0 sticky top-20 space-y-4">
          <UserProfileSidebar />
          <div className="bg-white rounded-2xl border border-slate-200 p-2 space-y-1">
            <p className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Menu & Services
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveTab(item.slug)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                    isSelected
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : item.accent}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5 space-y-2">
            <p className="text-xs font-bold text-teal-950 flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-teal-700 shrink-0" />
              Own a Local Business?
            </p>
            <p className="text-[11px] text-teal-900 leading-relaxed">
              List your clinic, catering, or event service for free.
            </p>
            <Link
              href="/register"
              className="block text-center py-2 bg-teal-700 text-white text-xs font-semibold rounded-xl hover:bg-teal-800"
            >
              Register Free
            </Link>
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-5">
          {(topRssAdvisory || topPinned) && (
            <div className="space-y-2">
              {/* 1. Always-on Automatic RSS Weather / Local Advisory */}
              {topRssAdvisory && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-600 text-white text-[11px] font-bold uppercase shrink-0">
                      <Megaphone className="w-3 h-3" /> Advisory
                    </span>
                    <p className="text-xs font-semibold text-amber-950 truncate">
                      {topRssAdvisory.title}
                    </p>
                  </div>
                  {topRssAdvisory.link && (
                    <a
                      href={topRssAdvisory.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-amber-900 hover:underline shrink-0 flex items-center gap-1"
                    >
                      Details <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* 2. Optional Admin-Pinned Announcement / Walang Pasok Banner */}
              {topPinned && (
                <div className="bg-rose-50 border border-rose-300 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-bold uppercase shrink-0">
                      <Megaphone className="w-3 h-3" /> Notice
                    </span>
                    <p className="text-xs font-semibold text-rose-950 truncate">
                      {topPinned.title}
                    </p>
                  </div>
                  {topPinned.sourceUrl && (
                    <a
                      href={topPinned.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-rose-900 hover:underline shrink-0 flex items-center gap-1"
                    >
                      {topPinned.sourceLabel} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <section className="xl:col-span-7 space-y-3">
              <div className="lg:hidden">
                <UserProfileSidebar compact />
              </div>              
              <LucenaQuizCard initialStats={initialQuizStats} quizSets={quizSets} />
              <CommunityFeed initialPosts={initialPosts} />
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Latest Lucena & Quezon News</h2>
                <span className="text-xs text-teal-700 font-medium">
                  {filteredNews.length} updates
                </span>
              </div>
              {filteredNews.length === 0 ? (
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm text-slate-500">
                  No news articles matched your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredNews.map((item, idx) => (
                    <a
                      key={idx}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 block bg-white p-4 -rounded-xl border border-transparent hover:border-teal-600 transition"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-semibold text-teal-700">{item.source}</span>
                        <span>•</span>
                        <span>{item.pubDate}</span>
                      </div>
                      <h3 className="font-semibold text-sm text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                        {item.title}
                      </h3>
                    </a>
                  ))}
                </div>
              )}
            </section>

            <section className="xl:col-span-5 space-y-4">
              {activeTab === 'hotlines' && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-red-900 flex items-center gap-1.5">
                      <PhoneCall className="w-4 h-4 text-red-600" />
                      Lucena & Quezon Emergency Hotlines
                    </h2>
                    <span className="text-[11px] font-semibold bg-red-600 text-white px-2 py-0.5 rounded-full">
                      24/7
                    </span>
                  </div>
                  <p className="text-[11px] text-red-900/80 leading-snug">
                    Community-compiled directory. Not an official LGU or government portal.
                  </p>
                  <div className="divide-y divide-red-200/70">
                    {filteredHotlines.map((hotline, i) => {
                      const dialable = hotline.number.split('/')[0].replace(/[^0-9+]/g, '');
                      return (
                        <div key={i} className="py-2 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-900">{hotline.name}</p>
                            <p className="text-xs text-red-800 font-medium">{hotline.number}</p>
                          </div>
                          {dialable && (
                            <a
                              href={`tel:${dialable}`}
                              className="px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 shrink-0"
                            >
                              Call
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {activeTab !== 'hotlines' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {activeTab === 'all'
                        ? 'Local Businesses & Services'
                        : NAV_ITEMS.find((c) => c.slug === activeTab)?.name}
                    </h2>

                    <button
                      type="button"
                      onClick={handleToggleNearest}
                      disabled={locatingUser}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                        userCoords
                          ? 'bg-teal-700 text-white'
                          : 'bg-white border border-slate-300 text-slate-700 hover:border-teal-600'
                      }`}
                    >
                      {locatingUser ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Navigation className="w-3.5 h-3.5" />
                      )}
                      {userCoords ? 'Sorted: Nearest' : 'Near Me'}
                    </button>
                  </div>

                  {gpsError && <p className="text-xs text-rose-600 font-medium">{gpsError}</p>}

                  {filteredPros.length === 0 ? (
                    <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm text-slate-500">
                      No local providers listed in this category yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredPros.map((pro) => {
                        const validFb = safeSocialHref(pro.fbUrl);
                        const validIg = safeSocialHref(pro.igUrl);

                        return (
                          <div
                            key={pro.id}
                            className="bg-white p-4 rounded-xl border border-slate-200 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1">
                                  {pro.name}
                                  {pro.verified && (
                                    <BadgeCheck className="w-4 h-4 text-teal-600 shrink-0" />
                                  )}
                                </h3>
                                <p className="text-xs text-teal-700 font-medium">{pro.specialty}</p>
                              </div>
                              {pro.priceLabel && (
                                <span
                                  className={`text-xs shrink-0 ${
                                    pro.priceLabel === 'Inquire for rates'
                                      ? 'font-medium text-slate-500'
                                      : 'font-bold text-slate-800'
                                  }`}
                                >
                                  {pro.priceLabel}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 shrink-0" /> {pro.barangay}
                              </span>
                              {pro.distanceKm !== null && (
                                <span className="font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                                  {pro.distanceKm} km away
                                </span>
                              )}
                            </div>

                            <div className="pt-2 border-t border-slate-100">
                              {pro.verified ? (
                                <div className="flex items-center gap-2">
                                  <a
                                    href={`tel:${pro.phone}`}
                                    className="flex-1 text-center py-1.5 bg-teal-700 text-white text-xs font-semibold rounded-lg hover:bg-teal-800"
                                  >
                                    Call {pro.phone}
                                  </a>
                                  {validFb && (
                                    <a
                                      href={validFb}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg hover:bg-blue-100 flex items-center gap-1"
                                    >
                                      FB <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  {validIg && (
                                    <a
                                      href={validIg}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1.5 bg-pink-50 text-pink-700 text-xs font-semibold rounded-lg hover:bg-pink-100 flex items-center gap-1"
                                    >
                                      IG <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div
                                    aria-hidden="true"
                                    className="flex items-center gap-2 opacity-60 pointer-events-none select-none"
                                  >
                                    <span className="flex-1 text-center py-1.5 bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg blur-[3px]">
                                      09XX-XXX-XXXX
                                    </span>
                                    <span className="px-2.5 py-1.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-lg blur-[3px]">
                                      FB
                                    </span>
                                    <span className="px-2.5 py-1.5 bg-pink-50 text-pink-600 text-xs font-semibold rounded-lg blur-[3px]">
                                      IG
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-medium text-amber-800 flex items-center gap-1">
                                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                                      Pending owner verification
                                    </span>
                                    <Link
                                      href={`/register?claim=${encodeURIComponent(
                                        pro.name
                                      )}&category=${encodeURIComponent(
                                        pro.category
                                      )}&specialty=${encodeURIComponent(
                                        pro.specialty
                                      )}&barangay=${encodeURIComponent(
                                        pro.barangay
                                      )}&price=${encodeURIComponent(pro.priceLabel)}`}
                                      className="text-xs font-semibold text-teal-700 hover:underline"
                                    >
                                      Claim / Verify →
                                    </Link>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="lg:hidden bg-teal-50 border border-teal-200 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-teal-950 flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-teal-700" />
                  Offer Services in Lucena?
                </h3>
                <p className="text-xs text-teal-900 leading-relaxed">
                  Are you a local chef, event organizer, photographer, party supplier, or dentist?
                  Register your business to get listed for free!
                </p>
                <Link
                  href="/register"
                  className="inline-block px-3.5 py-2 bg-teal-700 text-white text-xs font-semibold rounded-lg hover:bg-teal-800"
                >
                  Register Your Business
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
