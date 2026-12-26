import { useLang } from '../../lib/i18n';
import type { ProjectItem } from '../../lib/types';

interface BrandMarqueeProps {
  projects: ProjectItem[];
}

export function BrandMarquee({ projects }: BrandMarqueeProps) {
  const { pick } = useLang();

  const items = projects.map((p) => ({
    id: p.id,
    label: pick(p as unknown as Record<string, unknown>, 'name'),
  }));

  if (items.length === 0) return null;

  const loop = [...items, ...items];

  return (
    <div
      className="marquee-wrap relative overflow-hidden border-y border-white/10 bg-[#0b0b0b]/80 py-5"
      aria-label="Featured brands"
    >
      {/* Edge fade scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 z-10 w-20 bg-gradient-to-r from-[#080808] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 z-10 w-20 bg-gradient-to-l from-[#080808] to-transparent"
      />

      <div className="marquee-track items-center" dir="ltr">
        {loop.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="flex items-center gap-10 pe-10 whitespace-nowrap"
          >
            <span className="font-display text-xl tracking-[0.12em] text-white/55 transition-colors duration-300 hover:text-[#f4e6cb] md:text-2xl">
              {item.label}
            </span>
            <span aria-hidden="true" className="text-[#c9a96e]/50 text-xs">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
