'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState } from 'react';

const sections = [
  {
    title: 'نظرة عامة',
    content: `لعبة "الأسد الخفي" هي لعبة ورق سياسية لـ 5-10 لاعبين. اللاعبون مقسمون سراً إلى فريقين: فريق الثورة (الأغلبية) وفريق نظام الأسد (الأقلية). أحد لاعبي النظام هو "الأسد الخفي" الذي تبقى هويته مجهولة حتى لحلفائه.`,
  },
  {
    title: 'الفرق والأدوار',
    content: `فريق الثورة: معارضون للأسد — لا يعرفون من هم حلفاؤهم بالتأكيد.

فريق النظام: موالون للأسد — يعرفون بعضهم (ما عدا الأسد الخفي).

الأسد الخفي: يلعب لصالح النظام لكنه مختبئ — حتى الموالون لا يعرفون من هو بالضبط.`,
  },
  {
    title: 'شروط الفوز',
    content: `فريق الثورة يفوز بـ:
• إقرار 5 مطالب شعبية (بطاقات خضراء)
• أو اعتقال الأسد الخفي

فريق النظام يفوز بـ:
• فرض 6 إجراءات قمعية (بطاقات حمراء)
• أو وصول الأسد الخفي لمنصب رئيس المجلس الوطني (بعد إقرار 3 إجراءات قمعية)`,
  },
  {
    title: 'مراحل الجولة',
    content: `كل جولة تتكون من 3 مراحل:

1. مرحلة الانتخابات: الرئيس يرشح رئيساً للمجلس، ثم يصوت الجميع (موافق/غير موافق). إذا فشلت 3 انتخابات متتالية تحدث "فوضى" ويتم إقرار أول بطاقة من كومة السحب تلقائياً.

2. الجلسة التشريعية: الرئيس يسحب 3 بطاقات ويرمي واحدة، ثم يمرر الباقي لرئيس المجلس الذي يرمي واحدة ويقر الأخيرة.

3. الإجراء التنفيذي: إذا تم إقرار إجراء قمعي، يحصل الرئيس على صلاحية خاصة (تحقق من الولاء، انتخابات طارئة، اطلاع على الأجندة، أو الاعتقال).`,
  },
  {
    title: 'الصلاحيات التنفيذية',
    content: `• التحقق من الولاء: الرئيس يطلع سراً على بطاقة انتماء لاعب آخر (ويمكنه الكذب حول ما رآه).

• انتخابات طارئة: الرئيس يختار أي لاعب ليكون الرئيس القادم.

• الاطلاع على الأجندة: الرئيس يطلع سراً على أعلى 3 بطاقات في كومة السحب.

• الاعتقال: الرئيس يعتقل لاعباً. إذا كان الأسد الخفي تفوز الثورة فوراً! وإلا يخرج اللاعب بصمت.

• حق النقض: بعد الإجراء القمعي الخامس، يمكن لرئيس المجلس رفض كلا المشروعين (بموافقة الرئيس).`,
  },
  {
    title: 'نصائح استراتيجية',
    content: `• على الجميع ادعاء أنهم من الثوار — الثوار هم الأغلبية ويمكنهم عزل أي شخص.

• إذا كنت الأسد الخفي: تصرف كأكثر أعضاء الثوار حماساً وادعم المطالب الشعبية لكسب الثقة.

• أبطئوا اللعب — فريق الثورة يستفيد من النقاش الهادئ، بينما فريق النظام يستفيد من تسريع التصويت.

• الكذب مسموح في كل جوانب اللعبة المتعلقة بالمعلومات المخفية!`,
  },
];

export default function RulesPage() {
  const router = useRouter();
  const [openSection, setOpenSection] = useState<number | null>(0);

  return (
    <main className="flex-1 flex flex-col p-6 pb-12 max-w-2xl mx-auto w-full">
      <button
        onClick={() => router.push('/')}
        className="mb-6 text-text-light/40 hover:text-text-light transition-colors cursor-pointer self-end"
      >
        ← رجوع
      </button>

      <h1 className="text-3xl font-bold text-center mb-8">قواعد اللعبة</h1>

      <div className="space-y-3">
        {sections.map((section, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl bg-white/5 border border-white/10 overflow-hidden"
          >
            <button
              onClick={() => setOpenSection(openSection === i ? null : i)}
              className="w-full py-3 px-4 hover:bg-white/5
                         transition-all cursor-pointer
                         flex items-center justify-between text-right"
            >
              <span className="font-bold text-lg">{section.title}</span>
              <span className="text-text-light/30 text-xl">
                {openSection === i ? '−' : '+'}
              </span>
            </button>
            {openSection === i && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 pb-4 text-text-light/60 text-sm leading-relaxed whitespace-pre-line border-t border-white/5"
              >
                <div className="pt-3">
                  {section.content}
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Role distribution table */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-center mb-4">توزيع الأدوار</h2>
        <div className="rounded-xl bg-white/5 border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5">
                <th className="py-3 px-4 text-center text-text-light/40 font-medium">اللاعبون</th>
                <th className="py-3 px-4 text-center text-revolution-accent font-medium">ثورة</th>
                <th className="py-3 px-4 text-center text-regime-accent font-medium">موالون</th>
                <th className="py-3 px-4 text-center text-gold-accent font-medium">الأسد</th>
              </tr>
            </thead>
            <tbody>
              {[
                [5, 3, 1, 1],
                [6, 4, 1, 1],
                [7, 4, 2, 1],
                [8, 5, 2, 1],
                [9, 5, 3, 1],
                [10, 6, 3, 1],
              ].map(([total, rev, loy, lion], i) => (
                <tr key={total} className={`border-t border-white/5 ${i % 2 === 0 ? '' : 'bg-white/2'}`}>
                  <td className="py-2.5 px-4 text-center font-bold">{total}</td>
                  <td className="py-2.5 px-4 text-center text-revolution-accent">{rev}</td>
                  <td className="py-2.5 px-4 text-center text-regime-accent">{loy}</td>
                  <td className="py-2.5 px-4 text-center text-gold-accent">{lion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
