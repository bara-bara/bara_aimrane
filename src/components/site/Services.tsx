import {
  ArrowUpRight,
  Clapperboard,
  Magnet,
  Monitor,
  Share2,
  Sparkles,
  Target,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { ServiceIconName, ServiceItem, ServiceKey } from '../../lib/types';

interface ServicesProps {
  services: ServiceItem[];
  onInquireService: (serviceKey: ServiceKey) => void;
}

const ICONS: Record<ServiceIconName, ComponentType<{ className?: string }>> = {
  share: Share2,
  target: Target,
  magnet: Magnet,
  monitor: Monitor,
  clapper: Clapperboard,
  sparkles: Sparkles,
};

export function Services({ services, onInquireService }: ServicesProps) {
  const { t, pick, isRtl } = useLang();

  return (
    <section
      id="services"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{t('services.eyebrow')}</span>
          <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] text-white">
            {t('services.title')}
          </h2>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {t('services.sub')}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => {
            const Icon = ICONS[service.icon] || Sparkles;
            const rec = service as unknown as Record<string, unknown>;
            return (
              <Reveal key={service.id} delay={Math.min(idx * 50, 250)}>
                <article className="group flex h-full flex-col justify-between border border-white/10 bg-[#0e0e0e] p-7 transition-colors duration-300 hover:border-[#c9a96e]/45">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="tabular-nums text-[11px] tracking-[0.24em] text-[#c9a96e]/80">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Icon className="h-5 w-5 text-[#c9a96e]/75 transition-transform duration-300 group-hover:scale-105" />
                    </div>

                    <h3 className="mt-6 font-display text-2xl font-medium text-white md:text-[1.65rem]">
                      {pick(rec, 'title')}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-[#a1a1aa]">
                      {pick(rec, 'desc')}
                    </p>

                    <div className="mt-6 border-t border-white/8 pt-5">
                      <p className="eyebrow text-[10px] text-[#c9a96e]/85">
                        {t('services.problem')}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-white/55">
                        {pick(rec, 'problem')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInquireService(service.key)}
                    className="mt-8 inline-flex items-center gap-2 self-start text-[11px] font-medium uppercase tracking-[0.2em] text-[#c9a96e] transition-colors hover:text-[#f4e6cb] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t('services.cta')}
                    <ArrowUpRight className={`h-3.5 w-3.5 ${isRtl ? '-scale-x-100' : ''}`} />
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
