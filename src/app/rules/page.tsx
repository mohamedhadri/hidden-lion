'use client';

import { useRouter } from 'next/navigation';
import { Arabesque } from '@/components/art/Icons';

const sections = [
  {
    title: 'السياق',
    body: 'بعد انهيار نظام عائلة الأسد في ٢٠٢٤، وفي قاعة سرية مغلقة في دمشق، تتجمع نخبة من قادة الثورة والمعارضة لوضع حجر الأساس لسوريا الحرة. لكنّ الأسد الخفي يتربّص، متخفيًا تحت قناع زائف.',
  },
  {
    title: 'الفِرق',
    body: 'فريق الثورة (الأغلبية): الأكبر عددًا، لا يعرفون بعضهم البعض. يفوزون بإقرار ٥ مطالب شعبية أو باعتقال الأسد الخفي.\n\nفريق نظام الأسد (الأقلية): يعرفون بعضهم، يقودهم الأسد الخفي المتخفي. يفوزون بإقرار ٦ إجراءات قمعية، أو بنجاح الأسد في الوصول لمنصب رئيس المجلس الوطني بعد إقرار ٣ إجراءات أو أكثر.',
  },
  {
    title: 'الجولة — ثلاث مراحل',
    body: '١. الانتخابات: يرشّح الرئيس المؤقت رئيسًا للمجلس، ثم يصوّت جميع اللاعبين (موافق/غير موافق) على الحكومة.\n\n٢. الجلسة التشريعية: يسحب الرئيس ٣ بطاقات، يستبعد واحدة، ويمرّر الباقي لرئيس المجلس الذي يُقرّ واحدة منها قانونًا.\n\n٣. الإجراء التنفيذي: إذا أقُرّ إجراء قمعي يمنح صلاحية، ينفّذها الرئيس قبل بدء الجولة التالية.',
  },
  {
    title: 'الصلاحيات الرئاسية',
    body: 'التحقق من الولاء: يرى الرئيس انتماء لاعب حزبيًا (سرًا).\nالاطلاع على الأجندة: يرى الرئيس البطاقات الثلاث التالية في كومة السحب.\nانتخابات طارئة: يختار الرئيس من يكون الرئيس التالي.\nالاعتقال: يخرج الرئيس لاعبًا من اللعبة — إن كان الأسد الخفي، فاز الثوار.',
  },
  {
    title: 'مؤشّر الفوضى',
    body: 'إذا رفض اللاعبون ٣ حكومات متتالية، تسود الفوضى. يُكشف عن أول مشروع قانون من كومة السحب ويُقرَّر فورًا، ثم يعود المؤشّر إلى الصفر.',
  },
  {
    title: 'حق النقض (فيتو)',
    body: 'بعد إقرار ٥ إجراءات قمعية، يستطيع رئيس المجلس اقتراح رفض كلا المشروعين. إن وافق الرئيس، تفشل الحكومة ويتقدم مؤشّر الفوضى. إن رفض، يجب على رئيس المجلس إقرار أحدهما.',
  },
  {
    title: 'آداب اللعبة',
    body: 'الكذب مسموح ومُشجَّع. اللاعبون المُعتقَلون يصمتون نهائيًا. لا يجوز عرض البطاقات المخفيّة لإثبات البراءة — الثقة تُبنى بالكلام والأفعال فقط.',
  },
];

const distributionRows: Array<[number, number, number, number]> = [
  [5, 3, 1, 1],
  [6, 4, 1, 1],
  [7, 4, 2, 1],
  [8, 5, 2, 1],
  [9, 5, 3, 1],
  [10, 6, 3, 1],
];

export default function RulesPage() {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px', width: '100%' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => router.push('/')} style={{ marginBottom: 20 }}>
        → عودة
      </button>

      <div className="h-display" style={{ fontSize: 56, fontWeight: 800, marginBottom: 6 }}>
        دليل اللعبة
      </div>
      <Arabesque width={420} />

      {sections.map((s, i) => (
        <div key={i} style={{ margin: '32px 0' }} className="fade-up">
          <div
            className="h-display"
            style={{
              fontSize: 26,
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
              whiteSpace: 'pre-line',
            }}
          >
            {s.body}
          </div>
        </div>
      ))}

      {/* Role distribution table */}
      <div style={{ marginTop: 48 }}>
        <div className="h-display" style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, textAlign: 'center' }}>
          توزيع الأدوار
        </div>
        <div className="surface" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', fontFamily: 'var(--font-body)', fontSize: 14, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                <th style={{ padding: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>اللاعبون</th>
                <th style={{ padding: '12px', color: 'var(--revolution)', fontWeight: 600 }}>ثورة</th>
                <th style={{ padding: '12px', color: '#f3b5af', fontWeight: 600 }}>موالون</th>
                <th style={{ padding: '12px', color: 'var(--gold-bright)', fontWeight: 600 }}>الأسد</th>
              </tr>
            </thead>
            <tbody>
              {distributionRows.map(([total, rev, loy, lion]) => (
                <tr key={total} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 700 }}>{total}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: 'var(--revolution)' }}>{rev}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: '#f3b5af' }}>{loy}</td>
                  <td style={{ padding: '10px', textAlign: 'center', color: 'var(--gold-bright)' }}>{lion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
