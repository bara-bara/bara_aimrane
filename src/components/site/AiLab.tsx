import { ExternalLink, Play, Sparkles } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLang } from '../../lib/i18n';
import type { LabItem } from '../../lib/types';
import { extractInstagramEmbedUrl, safeHref, safeSrc } from '../../lib/url';

interface AiLabProps {
  items: LabItem[];
}

export function AiLab({ items }: AiLabProps) {
  const { t, pick } = useLang();

  const reels = items.filter((item) => item.type === 'reel');
  const otherItems = items.filter((item) => item.type !== 'reel');

  return (
    <section
      id="lab"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{t('lab.eyebrow')}</span>
          <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] text-white">
            {t('lab.title')}
          </h2>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#a1a1aa]">
            {t('lab.sub')}
          </p>
        </Reveal>

        {items.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-[#0d0d0d] p-12 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-[#c9a96e]/60" />
            <p className="mt-4 text-sm text-white/55">{t('lab.empty')}</p>
          </div>
        ) : (
          <>
            {/* Instagram Reels */}
            {reels.length > 0 && (
              <div className="mt-14">
                <Reveal>
                  <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                    <h3 className="eyebrow text-[11px]">{t('reels.eyebrow')}</h3>
                    <span className="text-xs text-white/40">{t('reels.note')}</span>
                  </div>
                </Reveal>

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {reels.map((reel, idx) => {
                    const embedUrl = extractInstagramEmbedUrl(reel.url) || safeSrc(reel.url);
                    return (
                      <Reveal key={reel.id} delay={Math.min(idx * 60, 240)}>
                        <div className="group mx-auto w-full max-w-[340px] rounded-[26px] border border-white/12 bg-black p-1.5 transition-colors duration-500 hover:border-[#c9a96e]/60">
                          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[20px] bg-[#0b0b0b]">
                            {embedUrl ? (
                              <iframe
                                src={embedUrl}
                                title={pick(reel as unknown as Record<string, unknown>, 'title') || t('reels.title')}
                                loading="lazy"
                                allow="autoplay; encrypted-media; picture-in-picture; web-share"
                                allowFullScreen
                                scrolling="no"
                                frameBorder="0"
                                className="absolute inset-0 h-full w-full"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                                <Play className="h-8 w-8 text-[#c9a96e]/60" />
                                <p className="mt-3 text-xs text-white/50">{t('reels.title')}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Additional AI Lab video / concept experiments */}
            {otherItems.length > 0 && (
              <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {otherItems.map((item, idx) => {
                  const rec = item as unknown as Record<string, unknown>;
                  const thumb = safeSrc(item.thumbnail_url);
                  return (
                    <Reveal key={item.id} delay={Math.min(idx * 50, 200)}>
                      <article className="flex h-full flex-col overflow-hidden border border-white/10 bg-[#0d0d0d] transition-colors hover:border-[#c9a96e]/45">
                        {thumb && (
                          <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                            <img
                              src={thumb}
                              alt={pick(rec, 'title')}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <p className="eyebrow text-[10px]">
                              {item.type === 'video' ? t('lab.video') : t('lab.concept')}
                            </p>
                            <h3 className="mt-3 font-display text-2xl text-white">
                              {pick(rec, 'title')}
                            </h3>
                            <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
                              {pick(rec, 'desc')}
                            </p>
                          </div>
                          {item.url && (
                            <a
                              href={safeHref(item.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-6 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#c9a96e] hover:text-[#f4e6cb]"
                            >
                              {item.type === 'video' ? t('lab.play') : t('work.visit')}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
