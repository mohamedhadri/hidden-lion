import Link from 'next/link';

/** Bilingual 404 — not-found pages don't receive route params. */
export default function NotFound() {
  return (
    <main
      className="flex-1 flex flex-col items-center justify-center text-center"
      style={{ minHeight: '100dvh', padding: 'var(--pad-screen)', gap: 16 }}
    >
      <div className="eyebrow">404</div>
      <h1 className="h-display" style={{ fontSize: 44, fontWeight: 700, margin: 0 }}>
        الصفحة غير موجودة
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-md)', margin: 0 }}>Page not found</p>
      <Link href="/" className="btn btn-primary" style={{ marginTop: 12 }}>
        الرئيسية · Home
      </Link>
    </main>
  );
}
