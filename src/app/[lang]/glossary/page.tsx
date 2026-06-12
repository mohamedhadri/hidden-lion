import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/glossary'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.pages.glossary.title,
    description: t.meta.pages.glossary.description,
    alternates: localeAlternates(lang, '/glossary'),
  };
}

export default async function GlossaryPage({ params }: PageProps<'/[lang]/glossary'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-7)' }}>
        <Link href={`/${lang}`} className="btn btn-ghost btn-sm">
          {t.common.back}
        </Link>
        <LanguageToggle />
      </div>

      <div className="eyebrow">{t.glossary.eyebrow}</div>
      <div className="h-display" style={{ fontSize: 'var(--fs-display-xl)', fontWeight: 700, marginTop: 8, marginBottom: 4 }}>
        {t.glossary.heading}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 'var(--fs-base)',
          color: 'var(--text-muted)',
          marginBottom: 14,
        }}
      >
        {t.glossary.subheading}
      </div>
      <Arabesque width={420} />

      {t.glossary.entries.map((e, i) => (
        <div
          key={i}
          className="fade-up"
          style={{
            margin: '28px 0',
            padding: '18px 20px',
            background: 'var(--surface-glass)',
            border: '1px solid var(--border-subtle)',
            borderInlineStart: '6px solid var(--regime)',
            borderRadius: 'var(--r-md)',
          }}
        >
          <div
            className="h-display"
            style={{
              fontSize: 'var(--fs-xl)',
              fontWeight: 700,
              color: 'var(--gold-bright)',
              marginBottom: 6,
            }}
          >
            {e.term}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--fs-md)',
              lineHeight: 1.9,
              color: 'var(--text-dim)',
            }}
          >
            {e.desc}
          </div>
        </div>
      ))}

      <div
        style={{
          marginTop: 40,
          fontSize: 'var(--fs-xs)',
          color: 'var(--text-muted)',
          textAlign: 'center',
          letterSpacing: 'var(--ls-caps)',
        }}
      >
        {t.glossary.footer}
      </div>
    </main>
  );
}
