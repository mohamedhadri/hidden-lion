'use client';

import { useRouter } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';

export default function TermsPage() {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 20 }}>
        → عودة
      </button>

      <div className="h-display" style={{ fontSize: 56, fontWeight: 800, marginBottom: 6 }}>
        شروط الاستخدام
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
        لعبة «الأسد الخفي» عمل مفتوح تحت رخصة المشاع الإبداعي. يمكنك لعبها ومشاركتها وإعادة توزيعها بحرية، بشرط احترام بنود الرخصة أدناه.
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          التنويه والإسناد
        </div>
        <div
          className="surface"
          style={{
            padding: 24,
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          <p style={{ margin: '0 0 12px' }}>
            <strong style={{ color: 'var(--text)' }}>تنويه:</strong> لعبة «الأسد الخفي» هي إعادة صياغة موضوعية للعبة{' '}
            <em>Secret Hitler</em> للمصمّمين <span style={{ whiteSpace: 'nowrap' }}>(Boxleiter, Maranges, &amp; Schubert)</span>.
          </p>
          <p style={{ margin: 0 }}>
            هذا العمل مرخّص بموجب رخصة <strong style={{ color: 'var(--gold-bright)' }}>CC BY-NC-SA 4.0</strong>، وهو متاح للمشاركة والاستخدام غير التجاري فقط.
          </p>

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ar"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="رخصة المشاع الإبداعي CC BY-NC-SA 4.0"
              style={{ display: 'inline-block', padding: 8, background: '#fff', borderRadius: 4 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://mirrors.creativecommons.org/presskit/buttons/88x31/svg/by-nc-sa.svg"
                alt="CC BY-NC-SA 4.0"
                width={88}
                height={31}
                style={{ display: 'block' }}
              />
            </a>
          </div>
        </div>
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          ماذا تعني رخصة المشاع الإبداعي؟
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <div style={{ color: 'var(--gold-bright)', fontWeight: 700, marginBottom: 4 }}>
              BY — النسبة
            </div>
            يحقّ لك استخدام العمل ومشاركته، بشرط ذكر المصدر الأصلي ورابط الرخصة.
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ color: 'var(--gold-bright)', fontWeight: 700, marginBottom: 4 }}>
              NC — غير تجاري
            </div>
            لا يجوز استخدام هذا العمل لأي غرض تجاري أو ربحي.
          </div>
          <div>
            <div style={{ color: 'var(--gold-bright)', fontWeight: 700, marginBottom: 4 }}>
              SA — الترخيص بالمثل
            </div>
            إن قمت بتعديل العمل أو البناء عليه، يجب أن توزّع العمل الجديد تحت نفس الرخصة.
          </div>
        </div>
      </div>

      <div className="fade-up" style={{ margin: '32px 0' }}>
        <div
          className="h-display"
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: 'var(--gold-bright)',
            marginBottom: 10,
          }}
        >
          آداب اللعب
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            lineHeight: 2,
            color: 'var(--text-dim)',
          }}
        >
          باستخدامك لهذه اللعبة، توافق على احترام اللاعبين الآخرين والالتزام بروح اللعب النزيه. الكذب جزء من اللعبة، أما الإساءة فليست كذلك.
        </div>
      </div>
    </main>
  );
}
