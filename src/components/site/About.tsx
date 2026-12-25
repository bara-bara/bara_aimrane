import { useState } from 'react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { SiteProfile } from '../../lib/types';
import { safeSrc } from '../../lib/url';

interface AboutProps {
  profile: SiteProfile;
}

const FOCUS_KEYS = ['about.f1', 'about.f2', 'about.f3', 'about.f4', 'about.f5'];

export function About({ profile }: AboutProps) {
  const { t, pick } = useLang();
  const [imgFailed, setImgFailed] = useState(false);

  const customBio = pick(profile as unknown as Record<string, unknown>, 'bio');
  const portraitSrc = safeSrc(profile.portrait_url) || '/src/assets/images/aimrane-portrait.jpg';

  return (
    <section id="about" className="relative scroll-mt-24 py-24 md:py-32">
      <div className="lux-wrap grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        {/* Portrait column */}
        <Reveal>
          <div className="relative aspect-[4/5] w-full overflow-hidden border border-white/12 bg-gradient-to-b from-white/[0.06] to-transparent">
            {!imgFailed ? (
              <img
                src={portraitSrc}
                alt="Aimrane Bara portrait"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="block h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#101010] text-center p-8">
                <div>
                  <p className="font-display text-4xl text-[#c9a96e]">AB</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/40">
                    Aimrane Bara
                  </p>
                </div>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#c9a96e]/15"
            />
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="eyebrow text-[10px]">{t('about.portrait')}</span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-white/35">
              {t('about.location')}
            </span>
          </div>
        </Reveal>

        {/* Copy column */}
        <div className="flex flex-col justify-center">
          <Reveal>
            <span className="eyebrow">{t('about.eyebrow')}</span>
            <h2 className="display mt-5 text-[clamp(1.9rem,4vw,3.3rem)] text-white">
              {t('about.title')}
            </h2>
          </Reveal>

          <div className="mt-8 space-y-5 text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {customBio ? (
              <Reveal delay={60}>
                <p className="whitespace-pre-line">{customBio}</p>
              </Reveal>
            ) : (
              <>
                <Reveal delay={60}>
                  <p>{t('about.p1')}</p>
                </Reveal>
                <Reveal delay={110}>
                  <p>{t('about.p2')}</p>
                </Reveal>
                <Reveal delay={160}>
                  <p>{t('about.p3')}</p>
                </Reveal>
              </>
            )}
          </div>

          <Reveal delay={200}>
            <div className="mt-10 border border-[#c9a96e]/25 bg-[#c9a96e]/[0.04] p-6">
              <p className="eyebrow text-[10px]">{t('about.problemEyebrow')}</p>
              <p className="mt-2 font-display text-xl text-white md:text-2xl">
                {t('about.problemTitle')}
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/55">
                {t('about.problemText')}
              </p>
            </div>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-12">
              <p className="eyebrow">{t('about.focusTitle')}</p>
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {FOCUS_KEYS.map((key, idx) => (
                  <li
                    key={key}
                    className="flex items-baseline gap-3 border-b border-white/10 pb-3"
                  >
                    <span className="tabular-nums text-[10px] tracking-[0.2em] text-[#c9a96e]/75">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm text-white/85">{t(key)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
