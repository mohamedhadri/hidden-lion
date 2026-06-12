import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';

const distributionRows: Array<[number, number, number, number]> = [
  [5, 3, 1, 1],
  [6, 4, 1, 1],
  [7, 4, 2, 1],
  [8, 5, 2, 1],
  [9, 5, 3, 1],
  [10, 6, 3, 1],
];

export async function generateMetadata({ params }: PageProps<'/[lang]/rules'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.pages.rules.title,
    description: t.meta.pages.rules.description,
    alternates: localeAlternates(lang, '/rules'),
  };
}

export default async function RulesPage({ params }: PageProps<'/[lang]/rules'>) {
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

      <div className="h-display" style={{ fontSize: 'var(--fs-display-xl)', fontWeight: 700, marginBottom: 6 }}>
        {t.rules.heading}
      </div>
      <Arabesque width={420} />

      {t.rules.sections.map((s, i) => (
        <div key={i} style={{ margin: '32px 0' }} className="fade-up">
          <div
            className="h-display"
            style={{
              fontSize: 'var(--fs-2xl)',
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
              fontSize: 'var(--fs-prose)',
              lineHeight: 2,
              color: 'var(--text-dim)',
              whiteSpace: 'pre-line',
            }}
          >
            {s.body}
          </div>
        </div>
      ))}

      {/* Role distribution table */}
      <div style={{ marginTop: 48 }}>
        <div className="h-display" style={{ fontSize: 'var(--fs-xl)', fontWeight: 700, marginBottom: 12, textAlign: 'center' }}>
          {t.rules.distributionTitle}
        </div>
        <div className="surface" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', fontFamily: 'var(--font-body)', fontSize: 'var(--fs-base)', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                <th style={{ padding: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{t.rules.tablePlayers}</th>
                <th style={{ padding: '12px', color: 'var(--revolution)', fontWeight: 600 }}>{t.rules.tableRevolution}</th>
                <th style={{ padding: '12px', color: 'var(--regime-soft)', fontWeight: 600 }}>{t.rules.tableLoyalists}</th>
                <th style={{ padding: '12px', color: 'var(--gold-bright)', fontWeight: 600 }}>{t.rules.tableLion}</th>
              </tr>
            </thead>
            <tbody>
              {distributionRows.map(([total, rev, loy, lion]) => (
                <tr key={total} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 700 }}>{total}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: 'var(--revolution)' }}>{rev}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: 'var(--regime-soft)' }}>{loy}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: 'var(--gold-bright)' }}>{lion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
