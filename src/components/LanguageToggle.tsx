'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useI18n } from '@/i18n/client';

/**
 * Switches between /ar/* and /en/* by swapping the first path segment.
 * The label always shows the OTHER language in its own script.
 */
export function LanguageToggle() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useI18n();

  const other = lang === 'ar' ? 'en' : 'ar';

  const switchLocale = () => {
    const segments = pathname.split('/');
    segments[1] = other;
    document.cookie = `NEXT_LOCALE=${other};path=/;max-age=31536000`;
    router.push(segments.join('/') || `/${other}`);
  };

  return (
    <button
      className="btn btn-ghost btn-sm"
      onClick={switchLocale}
      aria-label={other === 'en' ? 'Switch to English' : 'التبديل إلى العربية'}
      style={{ fontFamily: 'var(--font-body)' }}
    >
      {other === 'en' ? 'English' : 'العربية'}
    </button>
  );
}
