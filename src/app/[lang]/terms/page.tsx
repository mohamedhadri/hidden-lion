import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/terms'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.pages.terms.title,
    description: t.meta.pages.terms.description,
    alternates: localeAlternates(lang, '/terms'),
  };
}

export default async function TermsPage({ params }: PageProps<'/[lang]/terms'>) {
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
        {t.terms.heading}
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
        {t.terms.intro}
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          {t.terms.attributionTitle}
        </div>
        <div
          className="surface"
          style={{
            padding: 24,
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          <p style={{ margin: '0 0 12px' }}>
            {t.terms.attributionPrefix} <em>{t.terms.attributionGame}</em> {t.terms.attributionSuffix}
          </p>
          <p style={{ margin: 0 }}>
            {t.terms.attributionLicense}
          </p>

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ar"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.terms.ccAriaLabel}
              style={{ display: 'inline-block', padding: 8, background: '#fff', borderRadius: 4 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://mirrors.creativecommons.org/presskit/buttons/88x31/svg/by-nc-sa.svg"
                alt={t.terms.ccBadgeAlt}
                width={88}
                height={31}
                style={{ display: 'block' }}
              />
            </a>
          </div>
        </div>
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          {t.terms.ccTitle}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          {t.terms.ccItems.map((item, i) => (
            <div key={i} style={i < t.terms.ccItems.length - 1 ? { marginBottom: 16 } : undefined}>
              <div style={{ color: 'var(--gold-bright)', fontWeight: 700, marginBottom: 4 }}>
                {item.label}
              </div>
              {item.desc}
            </div>
          ))}
        </div>
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          {t.terms.ethicsTitle}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          {t.terms.ethicsBody}
        </div>
      </div>
    </main>
  );
}
