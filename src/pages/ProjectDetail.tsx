import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { useLang } from '../lib/i18n';
import type { ProjectItem } from '../lib/types';
import { safeHref, safeSrc } from '../lib/url';

interface ProjectDetailProps {
  project: ProjectItem | null;
  nextProject: ProjectItem | null;
  onNavigate: (path: string) => void;
}

export function ProjectDetail({ project, nextProject, onNavigate }: ProjectDetailProps) {
  const { t, pick, isRtl } = useLang();

  if (!project) {
    return (
      <main className="lux-wrap min-h-[75svh] pt-36 pb-24 text-center">
        <span className="eyebrow">404</span>
        <h1 className="display mt-5 text-4xl text-white md:text-5xl">
          {isRtl ? 'المشروع غير موجود' : 'Project not found'}
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('/#work')}
          className="ghost-button mt-10"
        >
          {t('work.back')}
        </button>
      </main>
    );
  }

  const rec = project as unknown as Record<string, unknown>;
  const role = pick(rec, 'role');
  const challenge = pick(rec, 'challenge');
  const objective = pick(rec, 'objective');
  const strategy = pick(rec, 'strategy');
  const execution = pick(rec, 'execution');

  const isDocumented = Boolean(
    challenge ||
      objective ||
      strategy ||
      execution ||
      project.results.length > 0 ||
      project.evidence.length > 0,
  );

  const sections = [
    { num: '01', label: t('cases.challenge'), text: challenge },
    { num: '02', label: t('cases.objective'), text: objective },
    { num: '03', label: t('cases.role'), text: role },
    { num: '04', label: t('cases.strategy'), text: strategy },
    { num: '05', label: t('cases.execution'), text: execution },
  ];

  return (
    <main className="pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="lux-wrap">
        <button
          type="button"
          onClick={() => onNavigate('/#work')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/55 transition-colors hover:text-[#c9a96e] cursor-pointer"
        >
          {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
          {t('work.back')}
        </button>

        <Reveal className="mt-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/50">
            <span className="eyebrow text-[11px]">{pick(rec, 'category')}</span>
            <span aria-hidden="true">·</span>
            <span className={isDocumented ? 'text-[#c9a96e]' : 'text-white/45'}>
              {isDocumented ? t('cases.statusDone') : t('cases.statusPending')}
            </span>
          </div>

          <h1 className="display mt-5 text-[clamp(2.4rem,5.6vw,4.8rem)] text-white">
            {pick(rec, 'name')}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#a1a1aa] md:text-lg">
            {pick(rec, 'summary')}
          </p>

          {(project.links.length > 0 || project.services.length > 0) && (
            <div className="mt-10 grid gap-8 border-y border-white/10 py-6 sm:grid-cols-2">
              {project.services.length > 0 && (
                <div>
                  <p className="eyebrow text-[10px]">{t('work.services')}</p>
                  <p className="mt-2.5 text-sm text-white/80">
                    {project.services.join(' · ')}
                  </p>
                </div>
              )}
              {project.links.length > 0 && (
                <div>
                  <p className="eyebrow text-[10px]">{t('work.links')}</p>
                  <div className="mt-2.5 flex flex-wrap gap-5">
                    {project.links.map((link) => (
                      <a
                        key={`${project.id}-${link.label}`}
                        href={safeHref(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[#c9a96e] transition-colors hover:text-[#f4e6cb]"
                      >
                        {link.label}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Reveal>

        {!isDocumented && (
          <Reveal delay={80}>
            <div className="mt-12 max-w-3xl border border-[#c9a96e]/25 bg-[#c9a96e]/[0.04] p-6">
              <p className="eyebrow text-[10px]">{t('work.pending')}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                {t('work.pendingNote')}
              </p>
            </div>
          </Reveal>
        )}

        {/* Case study narrative sections */}
        <div className="mt-14 divide-y divide-white/10 border-t border-white/10">
          {sections.map((section) => (
            <div
              key={section.num}
              className="grid gap-4 py-10 md:grid-cols-[260px_1fr] md:gap-12"
            >
              <div className="flex items-baseline gap-3">
                <span className="tabular-nums text-[11px] tracking-[0.22em] text-[#c9a96e]/75">
                  {section.num}
                </span>
                <h2 className="font-display text-2xl text-white">{section.label}</h2>
              </div>
              <div className="text-[0.98rem] leading-relaxed">
                {section.text ? (
                  <p className="whitespace-pre-line text-white/80">{section.text}</p>
                ) : (
                  <p className="text-sm italic text-white/35">{t('cases.pending')}</p>
                )}
              </div>
            </div>
          ))}

          {/* Results */}
          <div className="grid gap-4 py-10 md:grid-cols-[260px_1fr] md:gap-12">
            <div className="flex items-baseline gap-3">
              <span className="tabular-nums text-[11px] tracking-[0.22em] text-[#c9a96e]/75">
                06
              </span>
              <h2 className="font-display text-2xl text-white">{t('cases.results')}</h2>
            </div>
            <div>
              {project.results.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-3">
                  {project.results.map((res, idx) => (
                    <div
                      key={`${project.id}-res-${idx}`}
                      className="border border-white/10 bg-[#0d0d0d] p-5"
                    >
                      <p className="font-display tabular-nums text-3xl text-[#f4e6cb]">
                        {res.value}
                      </p>
                      <p className="mt-2 text-xs text-white/55">
                        {pick(res as unknown as Record<string, unknown>, 'label')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm italic text-white/35">{t('cases.resultsPending')}</p>
              )}
            </div>
          </div>

          {/* Evidence */}
          <div className="grid gap-4 py-10 md:grid-cols-[260px_1fr] md:gap-12">
            <div className="flex items-baseline gap-3">
              <span className="tabular-nums text-[11px] tracking-[0.22em] text-[#c9a96e]/75">
                07
              </span>
              <h2 className="font-display text-2xl text-white">{t('cases.evidence')}</h2>
            </div>
            <div>
              {project.evidence.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2">
                  {project.evidence.map((ev, idx) => (
                    <figure
                      key={`${project.id}-ev-${idx}`}
                      className="overflow-hidden border border-white/10 bg-[#0d0d0d]"
                    >
                      <img
                        src={safeSrc(ev.url)}
                        alt={pick(ev as unknown as Record<string, unknown>, 'caption')}
                        referrerPolicy="no-referrer"
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <figcaption className="p-4 text-xs text-white/55">
                        {pick(ev as unknown as Record<string, unknown>, 'caption')}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="text-sm italic text-white/35">{t('cases.pending')}</p>
              )}
            </div>
          </div>
        </div>

        {/* Next project link */}
        {nextProject && (
          <div className="mt-16 border-t border-white/12 pt-12">
            <p className="eyebrow text-[10px]">{t('work.next')}</p>
            <button
              type="button"
              onClick={() => onNavigate(`/work/${nextProject.slug}`)}
              className="group mt-4 inline-flex items-center gap-4 text-start cursor-pointer"
            >
              <span className="display text-3xl text-white transition-colors group-hover:text-[#f4e6cb] md:text-5xl">
                {pick(nextProject as unknown as Record<string, unknown>, 'name')}
              </span>
              <ArrowUpRight
                className={`h-6 w-6 text-[#c9a96e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isRtl ? '-scale-x-100' : ''
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
