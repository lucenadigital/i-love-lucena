import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script"; 

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      'https://i-love-lucena.' + 'michaelcastrillo.workers.dev'
  ),
  title: "I Love Lucena — Local News, Nostalgia & Services Near You",
  description:
    "Your daily guide to Lucena City & Quezon news, nostalgia, community updates, and trusted local services near you.",
  verification: {
    google: "LXPHVVVlj3gH59GcZBV_pZDu-ILR7ctQCZHmdlt4cxQ",
  },
  openGraph: {
    title: "I Love Lucena — Local News, Nostalgia & Services Near You",
    description:
      "Your daily guide to Lucena City & Quezon news, nostalgia, community updates, and trusted local services near you.",
    url: "/",
    siteName: "I Love Lucena",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "I Love Lucena — Local News, Nostalgia & Services Near You",
      },
    ],
    locale: "en_PH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "I Love Lucena — Local News, Nostalgia & Services Near You",
    description:
      "Your daily guide to Lucena City & Quezon news, nostalgia, community updates, and trusted local services near you.",
    images: ["/og-image.jpg"],
  },
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}

        {/* Cloudflare Web Analytics */}
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "740168242bd443b7a041d019ab8ee991"}'
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

