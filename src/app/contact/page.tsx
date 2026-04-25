'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';

const RECIPIENT = 'eng.moahmed.hadri@gmail.com';

export default function ContactPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      `الاسم: ${name}`,
      `البريد: ${email}`,
      '',
      '---',
      '',
      message,
    ];
    const mailto = `mailto:${RECIPIENT}?subject=${encodeURIComponent(
      subject || 'تواصل من لعبة الأسد الخفي'
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = mailto;
    setSent(true);
  }

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 20 }}>
        → عودة
      </button>

      <div className="h-display" style={{ fontSize: 56, fontWeight: 800, marginBottom: 6 }}>
        تواصل للمساعدة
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
        هل تواجه مشكلة في اللعبة، أو لديك اقتراح، أو مجرّد كلمة طيبة؟ أرسل رسالتك من هنا وستصلنا مباشرة.
      </div>

      <form
        onSubmit={handleSubmit}
        className="fade-up surface"
        style={{
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <Field label="الاسم" required>
          <input
            className="input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسمك"
            required
            maxLength={80}
          />
        </Field>

        <Field label="البريد الإلكتروني" required>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            dir="ltr"
            required
            maxLength={120}
          />
        </Field>

        <Field label="الموضوع">
          <input
            className="input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="اكتب موضوعًا مختصرًا"
            maxLength={120}
          />
        </Field>

        <Field label="الرسالة" required>
          <textarea
            className="input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="اكتب رسالتك هنا…"
            required
            rows={6}
            maxLength={4000}
            style={{ resize: 'vertical', minHeight: 140, fontFamily: 'var(--font-body)' }}
          />
        </Field>

        <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
          إرسال الرسالة
        </button>

        {sent && (
          <div
            role="status"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--revolution)',
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            فُتِح برنامج البريد لديك — أكمل الإرسال من هناك.
          </div>
        )}
      </form>

      <div
        style={{
          marginTop: 24,
          fontFamily: 'var(--font-body)',
          fontSize: 13,
          color: 'var(--text-muted)',
          textAlign: 'center',
          lineHeight: 2,
        }}
      >
        أو راسلنا مباشرة على{' '}
        <a
          href={`mailto:${RECIPIENT}`}
          dir="ltr"
          style={{
            color: 'var(--gold-bright)',
            fontWeight: 700,
            textDecoration: 'none',
            borderBottom: '1px solid var(--border-gold)',
            paddingBottom: 2,
          }}
        >
          {RECIPIENT}
        </a>
      </div>
    </main>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 13,
          color: 'var(--text-dim)',
          letterSpacing: '0.05em',
        }}
      >
        {label}
        {required && <span style={{ color: 'var(--regime)', marginInlineStart: 4 }}>*</span>}
      </span>
      {children}
    </label>
  );
}
