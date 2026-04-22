'use client';

import { useRouter } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';

const entries = [
  {
    term: 'العقد الاجتماعي',
    desc: "اتفاق ينازل بموجبه الأفراد عن جزء من حرياتهم لسلطة عليا مقابل الأمن والحقوق. الثورة تراه 'عقد مواطنة' بينما النظام يراه 'أمن مقابل طاعة'.",
  },
  {
    term: 'العدالة الانتقالية',
    desc: 'تدابير قضائية وغيرها للتعامل مع إرث انتهاكات حقوق الإنسان الجسيمة. الثورة تراها ضرورة؛ النظام يراها انتقامًا سياسيًا.',
  },
  {
    term: 'السيادة الوطنية',
    desc: 'السلطة المطلقة للدولة في حكم نفسها دون تدخل خارجي. تُستخدم كغطاء لرفض أي رقابة خارجية.',
  },
  {
    term: 'الدولة العميقة',
    desc: 'تحالفات غير رسمية وشبكات مصالح داخل أجهزة الدولة (الجيش، المخابرات، القضاء، البيروقراطية) تعمل بشكل مستقل عن القيادة المنتخبة.',
  },
  {
    term: 'الطائفية السياسية',
    desc: "استغلال الهويات الدينية أو المذهبية لتحقيق مكاسب سياسية، وتحويل الصراع من 'برامج وحقوق' إلى 'وجود وهويات'.",
  },
  {
    term: 'البيروقراطية',
    desc: 'نظام إداري يعتمد على القواعد الصارمة والتسلسل الهرمي. سلاح ذو حدّين: يضمن النظام لكنه قد يعطّل الإنجاز.',
  },
  {
    term: 'التكنوقراط',
    desc: 'حكومة الكفاءات، حيث يتولى المتخصصون (علماء، مهندسون، اقتصاديون) المناصب بدلًا من السياسيين الحزبيين.',
  },
  {
    term: 'المجتمع المدني',
    desc: 'المجال العام الذي يقع بين الدولة والأسرة (نقابات، جمعيات، أحزاب، منظمات). أساسي للديمقراطية لأنه يراقب السلطة.',
  },
  {
    term: 'حق النقض (الفيتو)',
    desc: 'السلطة القانونية الممنوحة لجهة معينة لرفض أو إبطال تشريع رغم موافقة الأغلبية. يمنع صدور القرار بدلًا من إلغائه.',
  },
];

export default function GlossaryPage() {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 20 }}>
        → عودة
      </button>

      <div className="eyebrow">نسخة المجلس الوطني الانتقالي — دمشق ٢٠٢٤</div>
      <div className="h-display" style={{ fontSize: 56, fontWeight: 800, marginTop: 8, marginBottom: 4 }}>
        معجم السلطة
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--text-muted)',
          marginBottom: 14,
        }}
      >
        دليل المصطلحات والمفاهيم السياسية
      </div>
      <Arabesque width={420} />

      {entries.map((e, i) => (
        <div
          key={i}
          className="fade-up"
          style={{
            margin: '28px 0',
            padding: '18px 20px',
            background: 'var(--surface-glass)',
            border: '1px solid var(--border-subtle)',
            borderRight: '6px solid var(--regime)',
            borderRadius: 'var(--r-md)',
          }}
        >
          <div
            className="h-display"
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--gold-bright)',
              marginBottom: 6,
            }}
          >
            {e.term}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              lineHeight: 1.9,
              color: 'var(--text-dim)',
            }}
          >
            {e.desc}
          </div>
        </div>
      ))}

      <div
        style={{
          marginTop: 40,
          fontSize: 11,
          color: 'var(--text-faint)',
          textAlign: 'center',
          letterSpacing: '0.15em',
        }}
      >
        تصنيف الوثيقة: سري للغاية / للاستخدام القيادي فقط
      </div>
    </main>
  );
}
