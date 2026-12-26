import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';

const STEPS = [
  {
    num: '01',
    title_en: 'Audit & Strategy',
    title_ar: 'التشخيص والاستراتيجية',
    desc_en:
      'We review your current presence, offer, audience and competitors to identify the highest-leverage growth opportunities first.',
    desc_ar:
      'نراجع حضورك الحالي، عرضك، جمهورك ومنافسيك لتحديد أولويات النمو الأعلى تأثيراً منذ البداية.',
  },
  {
    num: '02',
    title_en: 'Positioning & Offer',
    title_ar: 'التموضع والعرض',
    desc_en:
      'Clear messaging, sharp creative direction and a concrete conversion path so visitors understand why to choose you immediately.',
    desc_ar:
      'رسالة واضحة، توجيه إبداعي دقيق ومسار تحويل مباشر يجعل الزائر يفهم سبب اختيارك فوراً.',
  },
  {
    num: '03',
    title_en: 'Build & Launch',
    title_ar: 'التنفيذ والإطلاق',
    desc_en:
      'Websites, landing pages, content calendars, paid campaigns and AI-powered creative assets shipped cleanly as one cohesive system.',
    desc_ar:
      'مواقع وصفحات هبوط، محتوى منظم، حملات إعلانية وأعمال إبداعية بالذكاء الاصطناعي تُطلق كمنظومة واحدة متناسقة.',
  },
  {
    num: '04',
    title_en: 'Optimise & Scale',
    title_ar: 'التحسين والتوسع',
    desc_en:
      'We measure real inquiry quality, refine what performs, cut what wastes budget and compound results month after month.',
    desc_ar:
      'نقيس جودة الاستفسارات الحقيقية، نطوّر ما يحقق نتائج، ونوقف ما يستهلك الميزانية لنضاعف النمو شهراً بعد شهر.',
  },
];

export function Process() {
  const { isRtl } = useLang();

  function scrollToContact() {
    const el = document.querySelector('#contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section
      id="process"
      className="relative scroll-mt-24 border-t border-white/8 bg-[#0b0b0b]/60 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">
              {isRtl ? 'منهجية العمل' : 'How We Work'}
            </span>
            <h2 className="display mt-5 text-[clamp(2rem,4.2vw,3.4rem)] text-white">
              {isRtl
                ? 'من أول فكرة إلى نظام نمو متكامل'
                : 'From first audit to a repeatable growth system'}
            </h2>
          </Reveal>

          <Reveal delay={80}>
            <button
              type="button"
              onClick={scrollToContact}
              className="ghost-button self-start md:self-auto"
            >
              {isRtl ? 'احجز استشارة' : 'Start a conversation'}
              <ArrowUpRight className={`h-4 w-4 ${isRtl ? '-scale-x-100' : ''}`} />
            </button>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => (
            <Reveal key={step.num} delay={idx * 60}>
              <article className="lux-card flex h-full flex-col justify-between border border-white/10 bg-[#0d0d0d] p-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="tabular-nums font-display text-4xl font-light text-[#c9a96e]/75">
                      {step.num}
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl text-white">
                    {isRtl ? step.title_ar : step.title_en}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
                    {isRtl ? step.desc_ar : step.desc_en}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
