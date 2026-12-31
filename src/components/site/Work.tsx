import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { ProjectItem } from '../../lib/types';
import { safeHref } from '../../lib/url';

interface WorkProps {
  projects: ProjectItem[];
  onOpenProject: (slug: string) => void;
}

type FilterKey = 'all' | 'social' | 'website' | 'product';

function matchesFilter(project: ProjectItem, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  const cat = `${project.category_en} ${project.category_ar}`.toLowerCase();
  if (filter === 'website') {
    return cat.includes('website') || cat.includes('موقع') || cat.includes('منصة');
  }
  if (filter === 'product') {
    return cat.includes('product') || cat.includes('منتج ·');
  }
  return cat.includes('social') || cat.includes('التواصل');
}

export function Work({ projects, onOpenProject }: WorkProps) {
  const { t, pick, isRtl } = useLang();
  const [filter, setFilter] = useState<FilterKey>('all');

  const counts = useMemo(
    () => ({
      all: projects.length,
      social: projects.filter((p) => matchesFilter(p, 'social')).length,
      website: projects.filter((p) => matchesFilter(p, 'website')).length,
    product: projects.filter((p) => matchesFilter(p, 'product')).length,
    }),
    [projects],
  );

  const visible = useMemo(
    () => projects.filter((p) => matchesFilter(p, filter)),
    [projects, filter],
  );

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: isRtl ? 'الكل' : 'All', count: counts.all },
    { key: 'social', label: isRtl ? 'التواصل الاجتماعي' : 'Social Media', count: counts.social },
    { key: 'website', label: isRtl ? 'المواقع' : 'Websites', count: counts.website },
    { key: 'product', label: isRtl ? 'المنتجات والأنظمة' : 'Products & Systems', count: counts.product },
  ];

  return (
    <section
      id="work"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-3xl">
            <span className="eyebrow">{t('work.eyebrow')}</span>
            <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] text-white">
              {t('work.title')}
            </h2>
            <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
              {t('work.sub')}
            </p>
          </Reveal>

          {/* Interactive segmented filter control */}
          <Reveal delay={80}>
            <div
              role="tablist"
              aria-label={isRtl ? 'تصفية المشاريع' : 'Filter projects'}
              className="inline-flex flex-wrap items-center gap-1.5 border border-white/12 bg-[#0d0d0d] p-1"
            >
              {tabs.map((item) => {
                const active = filter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#c9a96e] text-black'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`tabular-nums text-[10px] ${
                        active ? 'text-black/70' : 'text-white/35'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((project, idx) => {
            const rec = project as unknown as Record<string, unknown>;
            return (
              <Reveal key={project.id} delay={Math.min(idx * 45, 220)}>
                <article className="lux-card group flex h-full flex-col justify-between border border-white/10 bg-[#0d0d0d] p-7 hover:border-[#c9a96e]/45">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="tabular-nums text-[11px] tracking-[0.24em] text-[#c9a96e]/80">
                        {String(project.order || idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] text-white/40 truncate max-w-[75%]">
                        {pick(rec, 'category')}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-medium text-white md:text-[1.75rem]">
                      {pick(rec, 'name')}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-[#a1a1aa]">
                      {pick(rec, 'summary')}
                    </p>
                    {pick(rec, 'role') ? (
                      <p className="mt-3 text-xs leading-relaxed text-white/45">
                        {pick(rec, 'role')}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-8 border-t border-white/8 pt-5">
                    {project.links.length > 0 && (
                      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                        {project.links.map((link) => (
                          <a
                            key={`${project.id}-${link.label}`}
                            href={safeHref(link.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-white/60 transition-colors hover:text-[#c9a96e] whitespace-nowrap"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenProject(project.slug)}
                      className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#c9a96e] transition-colors hover:text-[#f4e6cb] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t('work.view')}
                      <ArrowUpRight className={`h-3.5 w-3.5 ${isRtl ? '-scale-x-100' : ''}`} />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
