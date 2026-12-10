import type { Metadata } from 'next';
import RedirectHome from './RedirectHome';

type PageProps = {
  searchParams: Promise<{
    quiz?: string;
    correct?: string;
    wrong?: string;
    variant?: string;
  }>;
};

function toCount(value?: string): number | null {
  const n = Number(value);
  return value !== undefined && Number.isInteger(n) && n >= 0 && n <= 999 ? n : null;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const quizName = params.quiz?.slice(0, 80);
  const correct = toCount(params.correct);
  const wrong = toCount(params.wrong) ?? 0;

  // Clamp variant between 1 and 5, defaulting to 1
  const parsedVariant = Number(params.variant);
  const variant =
    Number.isInteger(parsedVariant) && parsedVariant >= 1 && parsedVariant <= 5
      ? parsedVariant
      : 1;

  if (quizName && correct !== null) {
    const title = `Certified Batang Lucena! Completed ${quizName} (${correct} Correct)`;
    const description = `I completed ${quizName} of Lucena Quiz (${correct} Correct, ${wrong} Wrong)! Can you complete it too?`;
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

export default function SharePage() {
  return (
    <>
      <RedirectHome />
      <noscript>
        <p>
          <a href="/">Open I Love Lucena</a>
        </p>
      </noscript>
    </>
  );
}