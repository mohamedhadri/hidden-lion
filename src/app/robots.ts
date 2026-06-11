import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/i18n/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Ephemeral game sessions — nothing to index.
      disallow: ['/ar/local/play', '/en/local/play', '/ar/game/', '/en/game/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
