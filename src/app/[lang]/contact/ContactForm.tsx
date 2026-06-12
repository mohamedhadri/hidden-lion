'use client';

import { useState } from 'react';
import { useI18n } from '@/i18n/client';

const RECIPIENT = 'eng.moahmed.hadri@gmail.com';

export default function ContactForm() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      `${t.contact.nameLabel}: ${name}`,
      `${t.contact.emailLabel}: ${email}`,
      '',
      '---',
      '',
      message,
    ];
    const mailto = `mailto:${RECIPIENT}?subject=${encodeURIComponent(
      subject || t.contact.defaultSubject
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = mailto;
    setSent(true);
  }

  return (
    <>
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
        <Field label={t.contact.nameLabel} required>
          <input
            className="input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.contact.namePlaceholder}
            required
            maxLength={80}
          />
        </Field>

        <Field label={t.contact.emailLabel} required>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.contact.emailPlaceholder}
            dir="ltr"
            required
            maxLength={120}
          />
        </Field>

        <Field label={t.contact.subjectLabel}>
          <input
            className="input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t.contact.subjectPlaceholder}
            maxLength={120}
          />
        </Field>

        <Field label={t.contact.messageLabel} required>
          <textarea
            className="input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.contact.messagePlaceholder}
            required
            rows={6}
            maxLength={4000}
            style={{ resize: 'vertical', minHeight: 140, fontFamily: 'var(--font-body)' }}
          />
        </Field>

        <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
          {t.contact.submit}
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
            {t.contact.sentNotice}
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
        {t.contact.directPrefix}{' '}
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
    </>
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
          fontSize: 'var(--fs-base)',
          color: 'var(--text-dim)',
          letterSpacing: 'var(--ls-chip)',
        }}
      >
        {label}
        {required && <span style={{ color: 'var(--regime)', marginInlineStart: 4 }}>*</span>}
      </span>
      {children}
    </label>
  );
}
