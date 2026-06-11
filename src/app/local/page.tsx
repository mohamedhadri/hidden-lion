'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ROLE_DISTRIBUTION } from '@/engine/types';

const DEFAULT_NAMES = ['إلفا', 'كارلا', 'خليل', 'أحمد', 'إيهاب', 'سلمى', '', '', '', ''];

export default function LocalSetupPage() {
  const router = useRouter();
  const [names, setNames] = useState<string[]>(DEFAULT_NAMES);
  const [error, setError] = useState('');
  const count = names.filter((n) => n.trim()).length;
  const valid = count >= 5 && count <= 10;

  const startGame = () => {
    const trimmed = names.map((n) => n.trim()).filter((n) => n.length > 0);
    if (trimmed.length < 5) {
      setError('يجب إدخال أسماء ٥ لاعبين على الأقل');
      return;
    }
    if (new Set(trimmed).size !== trimmed.length) {
      setError('لا يمكن تكرار الأسماء');
      return;
    }
    sessionStorage.setItem('localPlayers', JSON.stringify(trimmed));
    router.push('/local/play');
  };

  const update = (i: number, v: string) => {
    const c = [...names];
    c[i] = v;
    setNames(c);
    setError('');
  };

  const dist = valid ? ROLE_DISTRIBUTION[count] : null;

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '0 auto',
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(56px, env(safe-area-inset-bottom))',
        width: '100%',
      }}
    >
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 28 }}>
        → عودة
      </button>

      <div className="fade-up">
        <div className="eyebrow">المرحلة الأولى</div>
        <h1 className="h-display" style={{ fontSize: 'clamp(28px, 8vw, 44px)', fontWeight: 800, margin: '10px 0 8px' }}>
          إعداد المجلس
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15, margin: '0 0 4px' }}>
          أدخل أسماء اللاعبين (٥ إلى ١٠)
        </p>
      </div>

      <div className="hairline" style={{ margin: '24px 0 28px' }} />

      {/* Role distribution */}
      <div className="surface fade-up fade-up-1" style={{ padding: '20px 22px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div className="eyebrow" style={{ fontSize: 10 }}>التوزيع</div>
            <div className="h-display" style={{ fontSize: 24, marginTop: 4 }}>
              {count} {count === 1 ? 'لاعب' : count === 2 ? 'لاعبَان' : 'لاعبين'}
            </div>
          </div>
          <div className={`chip ${valid ? 'chip-gold' : ''}`}>
            {valid ? 'جاهز للبدء' : count < 5 ? `أضف ${5 - count} آخرين` : 'أكثر من الحد'}
          </div>
        </div>
        {dist && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <FactionBadge count={dist.opposition} label="ثوّار" sub="الثورة" tone="revolution" img="/assets/opposition.webp" />
            <FactionBadge count={dist.loyalists} label="موالون" sub="النظام" tone="regime" img="/assets/loyalist.webp" />
            <FactionBadge count={1} label="الأسد" sub="الخفي" tone="gold" img="/assets/hidden-lion.webp" />
          </div>
        )}
      </div>

      {/* Player inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(180px, 44vw, 260px), 1fr))', gap: 10 }}>
        {names.map((name, i) => {
          const active = !!name.trim();
          const required = i < 5;
          return (
            <div
              key={i}
              className="fade-up"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                background: active ? 'var(--surface-glass-hi)' : 'var(--surface-glass)',
                border: `1px solid ${active ? 'var(--border-gold)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--r-md)',
                transition: 'all 0.2s',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: active ? 'linear-gradient(135deg, var(--gold-dim), var(--gold))' : 'var(--surface-glass)',
                  color: active ? '#1a1409' : 'var(--text-faint)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 15,
                  flexShrink: 0,
                  border: active ? 'none' : '1px solid var(--border-subtle)',
                }}
              >
                {i + 1}
              </div>
              <input
                value={name}
                onChange={(e) => update(i, e.target.value)}
                placeholder={required ? `لاعب ${i + 1}` : `لاعب ${i + 1} (اختياري)`}
                maxLength={20}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  fontFamily: 'var(--font-body)',
                  fontSize: 15,
                  color: 'var(--text)',
                  outline: 'none',
                  direction: 'rtl',
                }}
              />
            </div>
          );
        })}
      </div>

      {error && (
        <p style={{ color: 'var(--regime)', fontSize: 14, marginTop: 16, textAlign: 'center' }}>{error}</p>
      )}

      <button
        className="btn btn-primary btn-lg"
        disabled={!valid}
        onClick={startGame}
        style={{ width: '100%', marginTop: 32 }}
      >
        {valid ? `ابدأ اللعبة — ${count} لاعبين` : 'أضف الحد الأدنى من اللاعبين'}
      </button>
    </main>
  );
}

function FactionBadge({
  count,
  label,
  sub,
  tone,
  img,
}: {
  count: number;
  label: string;
  sub: string;
  tone: 'revolution' | 'regime' | 'gold';
  img: string;
}) {
  const toneStyles = {
    revolution: { color: 'var(--revolution)', bg: 'rgba(46,204,113,0.08)', border: 'rgba(46,204,113,0.3)' },
    regime: { color: '#f3b5af', bg: 'rgba(192,57,43,0.1)', border: 'rgba(192,57,43,0.35)' },
    gold: { color: 'var(--gold-bright)', bg: 'rgba(212,168,67,0.1)', border: 'rgba(212,168,67,0.4)' },
  }[tone];

  return (
    <div
      style={{
        padding: '12px 10px',
        borderRadius: 'var(--r-md)',
        background: toneStyles.bg,
        border: `1px solid ${toneStyles.border}`,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <div style={{ width: 40, height: 40, borderRadius: 10, overflow: 'hidden', position: 'relative', opacity: 0.92 }}>
        <Image src={img} alt="" fill sizes="40px" style={{ objectFit: 'cover' }} />
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 26,
          fontWeight: 800,
          color: toneStyles.color,
          lineHeight: 1,
        }}
      >
        {count}
      </div>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-dim)' }}>{label}</div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 10,
          color: 'var(--text-faint)',
          letterSpacing: '0.15em',
        }}
      >
        {sub}
      </div>
    </div>
  );
}
