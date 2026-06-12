import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/privacy'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.pages.privacy.title,
    description: t.meta.pages.privacy.description,
    alternates: localeAlternates(lang, '/privacy'),
  };
}

export default async function PrivacyPage({ params }: PageProps<'/[lang]/privacy'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
        <Link className="btn btn-ghost btn-sm" href={`/${lang}`}>
          {t.common.back}
        </Link>
        <LanguageToggle />
      </div>

      <div className="h-display" style={{ fontSize: 'var(--fs-display-xl)', fontWeight: 700, marginBottom: 6 }}>
        {t.privacy.heading}
      </div>
      <Arabesque width={420} />

      <div
        className="fade-up"
        style={{
          margin: '32px 0 24px',
          fontFamily: 'var(--font-body)',
          fontSize: 17,
          lineHeight: 2,
          color: 'var(--text-dim)',
        }}
      >
        {t.privacy.intro}
      </div>

      {t.privacy.sections.map((s, i) => (
        <div key={i} style={{ margin: '32px 0' }} className="fade-up">
          <div
            className="h-display"
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: 'var(--gold-bright)',
              marginBottom: 10,
            }}
          >
            {s.title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 16,
              lineHeight: 2,
              color: 'var(--text-dim)',
            }}
          >
            {s.body}
          </div>
        </div>
      ))}
    </main>
  );
}
