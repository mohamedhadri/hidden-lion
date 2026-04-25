'use client';

import { useRouter } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';

const sections = [
  {
    title: 'لا نجمع أي بيانات',
    body: 'هذه اللعبة لا تجمع أي معلومات شخصية عنك. لا حسابات، ولا تتبّع، ولا ملفات تعريف ارتباط إعلانية. ما تلعبه يبقى بينك وبين من معك على الجهاز.',
  },
  {
    title: 'مجانية اليوم وغدًا',
    body: 'اللعبة مجانية تمامًا، ولن تصبح مدفوعة أبدًا. لا إعلانات داخل اللعبة، ولا مشتريات، ولا اشتراكات. هي هدية للاعبين العرب، وستبقى كذلك.',
  },
  {
    title: 'مشروع مستقل',
    body: 'لسنا جزءًا من أي شركة أو جهة تجارية. هذا مشروع شخصي مفتوح المصدر، صُمِّم بدافع الحب للألعاب الاستراتيجية واللغة العربية، دون أي ارتباط بجهات ربحية.',
  },
  {
    title: 'اللعب الأونلاين',
    body: 'عند استخدام وضع اللعب الأونلاين، يتصل جهازك مباشرة بأجهزة اللاعبين الآخرين عبر تقنية النِدّ للنِدّ (Peer-to-Peer). لا تمرّ بياناتك من خلال خوادمنا، ولا نسجّل أي محادثات أو نتائج.',
  },
];

export default function PrivacyPage() {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 20 }}>
        → عودة
      </button>

      <div className="h-display" style={{ fontSize: 56, fontWeight: 800, marginBottom: 6 }}>
        الخصوصية
      </div>
      <Arabesque width={420} />

      <div
        className="fade-up"
        style={{
          margin: '32px 0 24px',
          fontFamily: 'var(--font-body)',
          fontSize: 17,
          lineHeight: 2,
          color: 'var(--text-dim)',
        }}
      >
        خصوصيتك ليست تفصيلاً — هي أساس اللعبة. إليك ما نعد به، ببساطة:
      </div>

      {sections.map((s, i) => (
        <div key={i} style={{ margin: '32px 0' }} className="fade-up">
          <div
            className="h-display"
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: 'var(--gold-bright)',
              marginBottom: 10,
            }}
          >
            {s.title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 16,
              lineHeight: 2,
              color: 'var(--text-dim)',
            }}
          >
            {s.body}
          </div>
        </div>
      ))}
    </main>
  );
}
