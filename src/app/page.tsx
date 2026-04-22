'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Home() {
  const router = useRouter();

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
        سوريا على مفترق طرق · دمشق ٢٠٢٤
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
            src="/assets/hidden-lion.png"
            alt="الأسد الخفي"
            fill
            sizes="180px"
            priority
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
          <span className="shimmer-text">الأسد</span>{' '}
          <span style={{ color: 'var(--text)' }}>الخفي</span>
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
          لعبة ورق سياسيّة استراتيجيّة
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
          هل ستنتصر الثورة وتبني الدولة؟
          <br />
          أم تعود الدكتاتورية بوجه جديد؟
        </p>

        {/* Actions */}
        <div
          className="fade-up fade-up-4"
          style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 'min(420px, 100%)' }}
        >
          <button
            className="btn btn-primary btn-lg"
            onClick={() => router.push('/local')}
            style={{ width: '100%' }}
          >
            ابدأ لعبة محلّية
            <span style={{ fontSize: 12, opacity: 0.75, fontWeight: 500, marginInlineStart: 8 }}>
              مرّر الجهاز بين اللاعبين
            </span>
          </button>
          <button
            className="btn"
            onClick={() => router.push('/lobby')}
            style={{ width: '100%', borderColor: 'var(--border-gold)', color: 'var(--gold-bright)' }}
          >
            اللعب أونلاين
            <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 500, marginInlineStart: 8 }}>
              مع أصدقائك عبر الإنترنت
            </span>
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost" onClick={() => router.push('/rules')} style={{ flex: 1 }}>
              دليل اللعبة
            </button>
            <button className="btn btn-ghost" onClick={() => router.push('/glossary')} style={{ flex: 1 }}>
              معجم السلطة
            </button>
          </div>
        </div>

        <div className="fade-up fade-up-4 chip chip-gold" style={{ marginTop: 28 }}>
          ٥ — ١٠ لاعبين
        </div>
      </div>

      <div
        className="fade-up fade-up-4"
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 11,
          color: 'var(--text-faint)',
          letterSpacing: '0.15em',
          marginTop: 32,
        }}
      >
        مبنيّة على Secret Hitler · CC BY-NC-SA ٤٫٠
      </div>
    </main>
  );
}
