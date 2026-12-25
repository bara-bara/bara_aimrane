import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useLang } from '../../lib/i18n';

export function Hero() {
  const { t, isRtl } = useLang();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  function handlePointerMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 9 });
  }

  function scrollTo(id: string) {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section id="top" className="relative isolate overflow-hidden">
      {/* Subtle warm golden ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[75svh]"
        style={{
          background:
            'radial-gradient(58% 58% at 68% 18%, rgba(201, 169, 110, 0.14), transparent 72%)',
        }}
      />

      <div className="lux-wrap relative grid items-center gap-9 pt-28 pb-16 md:min-h-[100svh] md:grid-cols-[1.02fr_0.98fr] md:gap-12 md:pt-32 md:pb-24">
        {/* Right column: sculpted golden portrait with subtle 3D parallax */}
        <div className="order-1 md:order-2 md:justify-self-end">
          <div
            className="relative mx-auto w-full max-w-[260px] [perspective:1100px] sm:max-w-[310px] md:max-w-[400px] lg:max-w-[460px]"
            onMouseMove={handlePointerMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[8%] top-[14%] h-[70%] rounded-full bg-[#c9a96e]/15 blur-3xl"
            />
            <div
              className="relative aspect-[756/1190] w-full transition-transform duration-300 ease-out [transform-style:preserve-3d]"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {!imgFailed ? (
                <img
                  src="/src/assets/images/aimrane-hero-transparent.png"
                  alt="Aimrane Bara — sculpted golden portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="block h-full w-full object-contain drop-shadow-[0_24px_60px_rgba(201,169,110,0.18)]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-sm border border-[#c9a96e]/25 bg-gradient-to-b from-[#c9a96e]/12 via-[#12100c] to-[#080808] p-8 text-center">
                  <div>
                    <p className="font-display text-3xl tracking-[0.16em] text-[#f4e6cb]">AB</p>
                    <p className="mt-2 text-xs tracking-[0.25em] uppercase text-white/45">
                      Aimrane Bara
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Left column: editorial headline & CTAs */}
        <div className="order-2 md:order-1">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="eyebrow">{t('hero.eyebrow')}</span>
            <span aria-hidden="true" className="hidden h-px w-16 bg-[#c9a96e]/50 sm:block" />
            <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white/50">
              {t('hero.status')}
            </span>
          </div>

          <h1 className="display mt-7 max-w-4xl text-[clamp(2.4rem,6.2vw,5.15rem)] text-white">
            {t('hero.h1a')}
            <br />
            {t('hero.h1b')}
            <br />
            <span className="gold-text">{t('hero.h1c')}</span>
          </h1>

          <p className="mt-6 font-display text-2xl text-white/82 md:text-3xl">{t('hero.sub')}</p>

          <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {t('hero.desc')}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => scrollTo('#work')} className="gold-button">
              {t('hero.cta1')}
              <ArrowUpRight className={`h-4 w-4 ${isRtl ? '-scale-x-100' : ''}`} />
            </button>
            <button type="button" onClick={() => scrollTo('#contact')} className="ghost-button">
              {t('hero.cta2')}
            </button>
          </div>

          <div className="mt-12 flex items-end justify-between gap-6 border-t border-white/10 pt-6 md:mt-16">
            <button
              type="button"
              onClick={() => scrollTo('#about')}
              className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-white/45 transition-colors hover:text-[#c9a96e] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownRight className="h-4 w-4 animate-bounce" />
              {t('hero.scroll')}
            </button>
            <div className="text-end">
              <p className="font-display text-[clamp(1.35rem,3.4vw,2.5rem)] leading-none tracking-[0.14em] text-white/90 uppercase">
                {t('hero.name')}
              </p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-white/40">
                {t('hero.role')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
