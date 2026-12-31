import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { ProjectItem } from '../../lib/types';

interface CaseStudiesProps {
  projects: ProjectItem[];
  onOpenProject: (slug: string) => void;
}

const STEP_KEYS = [
  'cases.overview',
  'cases.challenge',
  'cases.objective',
  'cases.role',
  'cases.strategy',
  'cases.execution',
  'cases.results',
  'cases.evidence',
];

function isProjectDocumented(project: ProjectItem): boolean {
  return Boolean(
    project.challenge_en ||
      project.challenge_ar ||
      project.objective_en ||
      project.objective_ar ||
      project.strategy_en ||
      project.strategy_ar ||
      project.execution_en ||
      project.execution_ar ||
      project.results.length > 0 ||
      project.evidence.length > 0,
  );
}

export function CaseStudies({ projects, onOpenProject }: CaseStudiesProps) {
  const { t, pick, isRtl } = useLang();

  return (
    <section
      id="cases"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{t('cases.eyebrow')}</span>
          <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] text-white">
            {t('cases.title')}
          </h2>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {t('cases.sub')}
          </p>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-white/45">
            {t('cases.note')}
          </p>
        </Reveal>

        {/* 8-step case study structure */}
        <Reveal delay={80}>
          <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-5 border-y border-white/10 py-8 sm:grid-cols-4">
            {STEP_KEYS.map((key, idx) => (
              <div key={key} className="flex items-baseline gap-3">
                <span className="tabular-nums text-[10px] tracking-[0.22em] text-[#c9a96e]/75">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm text-white/80">{t(key)}</span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Project case study rows */}
        <div className="mt-10 divide-y divide-white/10">
          {projects.filter(isProjectDocumented).map((project, idx) => {
            const documented = isProjectDocumented(project);
            const rec = project as unknown as Record<string, unknown>;
            return (
              <Reveal key={project.id} delay={Math.min(idx * 40, 200)}>
                <button
                  type="button"
                  onClick={() => onOpenProject(project.slug)}
                  className="group flex w-full flex-col gap-3 py-6 text-start transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-3 cursor-pointer"
                >
                  <div>
                    <h3 className="font-display text-2xl text-white transition-colors group-hover:text-[#f4e6cb]">
                      {pick(rec, 'name')}
                    </h3>
                    <p className="mt-1 text-xs text-white/45">{pick(rec, 'category')}</p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <span
                      className={`text-xs tracking-[0.12em] uppercase ${
                        documented ? 'text-[#c9a96e]' : 'text-white/40'
                      }`}
                    >
                      {documented ? t('cases.statusDone') : t('cases.statusPending')}
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 text-white/40 transition-all duration-200 group-hover:text-[#c9a96e] ${
                        isRtl ? '-scale-x-100' : ''
                      }`}
                    />
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
