import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { hasLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { localeAlternates } from '@/i18n/seo';
import { Arabesque } from '@/components/art/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import ContactForm from './ContactForm';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.pages.contact.title,
    description: t.meta.pages.contact.description,
    alternates: localeAlternates(lang, '/contact'),
  };
}

export default async function ContactPage({ params }: PageProps<'/[lang]/contact'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
        <Link href={`/${lang}`} className="btn btn-ghost btn-sm">
          {t.common.back}
        </Link>
        <LanguageToggle />
      </div>

      <div className="h-display" style={{ fontSize: 'var(--fs-display-xl)', fontWeight: 700, marginBottom: 6 }}>
        {t.contact.heading}
      </div>
      <Arabesque width={420} />

      <div
        className="fade-up"
        style={{
          margin: '32px 0 24px',
          fontFamily: 'var(--font-body)',
          fontSize: 16,
          lineHeight: 2,
          color: 'var(--text-dim)',
        }}
      >
        {t.contact.intro}
      </div>

      <ContactForm />
    </main>
  );
}
