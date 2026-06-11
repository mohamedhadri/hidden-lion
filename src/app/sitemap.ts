import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { SITE_URL } from '@/i18n/seo';

// Locale-less public paths; game sessions (/local/play, /game/*) excluded.
const PATHS = ['', '/local', '/lobby', '/rules', '/glossary', '/contact', '/privacy', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((path) =>
    locales.map((lang) => ({
      url: `${SITE_URL}/${lang}${path}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: path === '' ? 1 : 0.7,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar${path}`,
          en: `${SITE_URL}/en${path}`,
        },
      },
    })),
  );
}
