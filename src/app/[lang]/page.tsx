import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';
import LandingFooter from '@/components/LandingFooter';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: localeAlternates(lang, '/'),
  };
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main
      className="flex-1 flex flex-col items-center justify-between text-center relative"
      style={{
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(var(--pad-screen), env(safe-area-inset-bottom))',
        minHeight: '100dvh',
      }}
    >
      <div className="eyebrow fade-up" style={{ marginTop: 16 }}>
        {t.landing.tagline}
      </div>

      <div
        className="flex flex-col items-center w-full"
        style={{ flex: 1, justifyContent: 'center', maxWidth: 520 }}
      >
        {/* Hero portrait */}
        <div
          className="fade-up fade-up-1 breathe"
          style={{
            width: 'var(--hero-size)',
            height: 'var(--hero-size)',
            borderRadius: 28,
            overflow: 'hidden',
            position: 'relative',
            marginBottom: 28,
            border: '2px solid rgba(192,57,43,0.5)',
            boxShadow: '0 0 48px rgba(192,57,43,0.3), 0 20px 48px rgba(0,0,0,0.6)',
          }}
        >
          <Image
            src="/assets/hidden-lion.webp"
            alt={t.landing.heroAlt}
            fill
            sizes="180px"
            preload
            style={{ objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at center, transparent 50%, rgba(10,14,31,0.7) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <h1
          className="h-display fade-up fade-up-2"
          style={{
            fontSize: 'clamp(52px, 10vw, 92px)',
            fontWeight: 800,
            margin: '0 0 6px',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          <span className="shimmer-text">{t.landing.titlePt1}</span>{' '}
          <span style={{ color: 'var(--text)' }}>{t.landing.titlePt2}</span>
        </h1>

        <div className="hairline-thick fade-up fade-up-2" style={{ width: 96, margin: '14px auto 18px' }} />

        <div
          className="fade-up fade-up-3"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 15,
            color: 'var(--text-dim)',
            letterSpacing: '0.12em',
            marginBottom: 10,
          }}
        >
          {t.landing.subtitle}
        </div>

        <p
          className="fade-up fade-up-3"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 14,
            color: 'var(--text-muted)',
            maxWidth: 380,
            lineHeight: 1.75,
            margin: '18px 0 36px',
          }}
        >
          {t.landing.question1}
          <br />
          {t.landing.question2}
        </p>

        {/* Actions */}
        <div
          className="fade-up fade-up-4"
          style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 'min(420px, 100%)' }}
        >
          <Link
            href={`/${lang}/local`}
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
          >
            {t.landing.btnLocal}
            <span style={{ fontSize: 12, opacity: 0.75, fontWeight: 500, marginInlineStart: 8 }}>
              {t.landing.btnLocalHint}
            </span>
          </Link>
          <Link
            href={`/${lang}/lobby`}
            className="btn"
            style={{ width: '100%', borderColor: 'var(--border-gold)', color: 'var(--gold-bright)' }}
          >
            {t.landing.btnOnline}
            <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 500, marginInlineStart: 8 }}>
              {t.landing.btnOnlineHint}
            </span>
          </Link>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link href={`/${lang}/rules`} className="btn btn-ghost" style={{ flex: 1 }}>
              {t.landing.btnRules}
            </Link>
            <Link href={`/${lang}/glossary`} className="btn btn-ghost" style={{ flex: 1 }}>
              {t.landing.btnGlossary}
            </Link>
          </div>
        </div>

        <div className="fade-up fade-up-4 chip chip-gold" style={{ marginTop: 28 }}>
          {t.landing.chipPlayers}
        </div>
      </div>

      <LandingFooter />
    </main>
  );
}
