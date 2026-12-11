import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found (404) — I Love Lucena",
  description:
    "Looks like you took a wrong turn in Lucena City. Head back to explore local news, nostalgia, and trusted services near you.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Top Brand Header */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-slate-900"
          >
            <span>I</span>
            <span className="text-rose-600" aria-hidden="true">
              ♥
            </span>
            <span>LUCENA</span>
          </Link>
          <span className="text-xs font-medium text-slate-500">
            Lucena City, Quezon
          </span>
        </div>
      </header>

      {/* Main 404 Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full text-center animate-quiz-elastic-up">
          {/* 404 Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-6">
            <span>Error 404</span>
            <span>•</span>
            <span>Off the Map</span>
          </div>

          {/* Headline & Copy */}
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
            Looks like you took a detour around Lucena
          </h1>
          <p className="text-slate-600 text-base leading-relaxed mb-8">
            The page or story you&apos;re looking for may have been moved,
            renamed, or faded into old Lucena history. Let&apos;s get you back
            to the heart of the city.
          </p>

          {/* Primary Action */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              Back to Home Feed
            </Link>
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-semibold text-sm border border-slate-200 transition-colors"
            >
              Register a Local Business
            </Link>
          </div>

          {/* Quick Jump Links */}
          <div className="border-t border-slate-200 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Explore Popular Sections
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm">
              <Link
                href="/#community"
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-medium text-slate-700 transition-colors"
              >
                Nostalgia &amp; Throwbacks
              </Link>
              <Link
                href="/#news"
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-medium text-slate-700 transition-colors"
              >
                Lucena &amp; Quezon News
              </Link>
              <Link
                href="/#directory"
                className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-medium text-slate-700 transition-colors"
              >
                Local Services Near Me
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
        © {new Date().getFullYear()} I Love Lucena — Local News, Nostalgia &amp;
        Services Near You
      </footer>
    </div>
  );
}
