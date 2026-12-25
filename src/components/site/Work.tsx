import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { ProjectItem } from '../../lib/types';
import { safeHref } from '../../lib/url';

interface WorkProps {
  projects: ProjectItem[];
  onOpenProject: (slug: string) => void;
}

export function Work({ projects, onOpenProject }: WorkProps) {
  const { t, pick, isRtl } = useLang();

  return (
    <section
      id="work"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{t('work.eyebrow')}</span>
          <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] text-white">
            {t('work.title')}
          </h2>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {t('work.sub')}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => {
            const rec = project as unknown as Record<string, unknown>;
            return (
              <Reveal key={project.id} delay={Math.min(idx * 50, 250)}>
                <article className="group flex h-full flex-col justify-between border border-white/10 bg-[#0d0d0d] p-7 transition-colors duration-300 hover:border-[#c9a96e]/45">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="tabular-nums text-[11px] tracking-[0.24em] text-[#c9a96e]/80">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-medium text-white md:text-[1.75rem]">
                      {pick(rec, 'name')}
                    </h3>

                    <p className="mt-1.5 text-xs text-white/45">{pick(rec, 'category')}</p>

                    <p className="mt-5 text-sm leading-relaxed text-[#a1a1aa]">
                      {pick(rec, 'summary')}
                    </p>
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
