import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, hasLocale } from '@/i18n/config';

/**
 * Locale routing (Next 16 proxy convention — replaces middleware.ts).
 * Bare paths redirect to /{locale}{path} so old bookmarks keep working.
 * Locale preference: NEXT_LOCALE cookie → Accept-Language → Arabic.
 */

function detectLocale(request: NextRequest): string {
  const cookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (cookie && hasLocale(cookie)) return cookie;

  const header = request.headers.get('accept-language') ?? '';
  for (const part of header.split(',')) {
    const tag = part.split(';')[0].trim().toLowerCase();
    const primary = tag.split('-')[0];
    if (hasLocale(primary)) return primary;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLang = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLang) return;

  const locale = detectLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip internals, static assets, and any dotted file (robots.txt,
  // sitemap.xml, manifest.webmanifest, icons).
  matcher: ['/((?!_next|api|assets|images|icons|.*\\..*).*)'],
};
