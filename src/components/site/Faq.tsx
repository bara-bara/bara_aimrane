import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';

interface FaqItem {
  q_en: string;
  q_ar: string;
  a_en: string;
  a_ar: string;
}

const FAQS: FaqItem[] = [
  {
    q_en: 'Do you work on one-off projects or monthly partnerships?',
    q_ar: 'هل تعمل على مشاريع لمرة واحدة أم شراكات شهرية؟',
    a_en:
      'Both are possible, depending on what your business needs. Websites and AI video concepts can be delivered as focused projects, while social media, paid ads and lead generation perform best as ongoing monthly partnerships.',
    a_ar:
      'كلاهما متاح حسب حاجة مشروعك. المواقع وفيديوهات الذكاء الاصطناعي يمكن تسليمها كمشاريع محددة، بينما إدارة التواصل والإعلانات وتوليد العملاء تعطي أفضل النتائج كشراكة شهرية مستمرة.',
  },
  {
    q_en: 'Do you only work with businesses in Morocco?',
    q_ar: 'هل تعمل فقط مع الشركات داخل المغرب؟',
    a_en:
      'No. Based in Casablanca, I work with brands and service businesses worldwide — in both English and Arabic — remotely over WhatsApp, calls and shared workspaces.',
    a_ar:
      'لا. أعمل انطلاقاً من الدار البيضاء مع علامات وشركات خدمات حول العالم، باللغتين العربية والإنجليزية، عن بُعد عبر واتساب ومكالمات المتابعة.',
  },
  {
    q_en: 'How quickly can we launch a new website or landing page?',
    q_ar: 'كم تستغرق مدة إنجاز موقع إلكتروني أو صفحة هبوط؟',
    a_en:
      'A focused conversion landing page typically takes 1–2 weeks from brief to launch. A full multi-page bilingual website usually takes 3–5 weeks depending on scope and content readiness.',
    a_ar:
      'صفحة الهبوط الموجهة للتحويل تستغرق عادة من أسبوع إلى أسبوعين من استلام التفاصيل حتى الإطلاق، بينما المواقع متعددة الصفحات والثنائية اللغة تستغرق من 3 إلى 5 أسابيع حسب المحتوى والنطاق.',
  },
  {
    q_en: 'What makes AI video creation useful for my brand?',
    q_ar: 'كيف يفيد إنتاج الفيديو بالذكاء الاصطناعي علامتي التجارية؟',
    a_en:
      'Traditional shoots are slow and costly. AI video lets us test creative concepts quickly, publish short-form reels consistently and stand out visually — all aligned with your actual brand direction.',
    a_ar:
      'التصوير التقليدي مكلف وبطيء. الفيديو بالذكاء الاصطناعي يتيح اختبار أفكار إبداعية بسرعة، نشر ريلز بانتظام، وتقديم هوية بصرية مميزة تتماشى مع توجّه علامتك التجارية.',
  },
  {
    q_en: 'How do we get started?',
    q_ar: 'كيف نبدأ العمل معاً؟',
    a_en:
      'Send your project details through the inquiry form below or message me directly on WhatsApp. I reply within 1–2 business days (usually within a few hours on WhatsApp) with clear next steps.',
    a_ar:
      'أرسل تفاصيل مشروعك عبر استمارة التواصل بالأسفل أو راسلني مباشرة على واتساب. أرد خلال يوم إلى يومين عمل (وعادة خلال ساعات قليلة على واتساب) بخطوات واضحة للبدء.',
  },
];

export function Faq() {
  const { isRtl } = useLang();
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section
      id="faq"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
        <Reveal>
          <span className="eyebrow">
            {isRtl ? 'الأسئلة الشائعة' : 'Common Questions'}
          </span>
          <h2 className="display mt-5 text-[clamp(2rem,4vw,3.3rem)] text-white">
            {isRtl
              ? 'إجابات واضحة قبل أن نبدأ'
              : 'Clear answers before we begin'}
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#a1a1aa]">
            {isRtl
              ? 'كل ما تحتاج معرفته حول طريقة العمل، المدة الزمنية، والتعاون عن بُعد.'
              : 'Everything you need to know about timelines, scope and working together.'}
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q_en} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-start transition-colors hover:text-[#f4e6cb] cursor-pointer"
                  >
                    <span className="font-display text-xl text-white md:text-2xl">
                      {isRtl ? item.q_ar : item.q_en}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#c9a96e]">
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-6 pe-12 text-sm leading-relaxed text-[#a1a1aa]">
                      {isRtl ? item.a_ar : item.a_en}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
