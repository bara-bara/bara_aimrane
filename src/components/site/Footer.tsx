import { ArrowUp } from 'lucide-react';
import { useLang } from '../../lib/i18n';
import type { SiteProfile } from '../../lib/types';
import { safeHref } from '../../lib/url';

interface FooterProps {
  profile: SiteProfile;
  onNavigate: (path: string) => void;
  currentPath: string;
}

export function Footer({ profile, onNavigate, currentPath }: FooterProps) {
  const { t } = useLang();

  function goSection(hash: string) {
    if (currentPath !== '/') {
      onNavigate(`/${hash}`);
      return;
    }
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <footer className="border-t border-white/10 bg-[#050505] py-16">
      <div className="lux-wrap">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl tracking-[0.2em] text-white uppercase">
              AIMRANE BARA
            </p>
            <p className="mt-3 max-w-sm text-sm text-white/50">{t('footer.tagline')}</p>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-white/60">
              {profile.whatsapp_url && (
                <a
                  href={safeHref(profile.whatsapp_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#c9a96e]"
                >
                  {t('contact.whatsapp')}
                </a>
              )}
              {profile.x_url && (
                <a
                  href={safeHref(profile.x_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#c9a96e]"
                >
                  {t('contact.x')}
                </a>
              )}
            </div>
          </div>

          <div>
            <p className="eyebrow text-[10px]">{t('footer.explore')}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#about')}
                  className="transition-colors hover:text-[#c9a96e] cursor-pointer"
                >
                  {t('nav.about')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#services')}
                  className="transition-colors hover:text-[#c9a96e] cursor-pointer"
                >
                  {t('nav.services')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#work')}
                  className="transition-colors hover:text-[#c9a96e] cursor-pointer"
                >
                  {t('nav.work')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#lab')}
                  className="transition-colors hover:text-[#c9a96e] cursor-pointer"
                >
                  {t('nav.lab')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#contact')}
                  className="transition-colors hover:text-[#c9a96e] cursor-pointer"
                >
                  {t('nav.contact')}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-[10px]">{t('footer.connect')}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              {profile.linkedin_url && (
                <li>
                  <a
                    href={safeHref(profile.linkedin_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#c9a96e]"
                  >
                    {t('contact.linkedin')}
                  </a>
                </li>
              )}
              {profile.instagram_url && (
                <li>
                  <a
                    href={safeHref(profile.instagram_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#c9a96e]"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {profile.whatsapp_url && (
                <li>
                  <a
                    href={safeHref(profile.whatsapp_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#c9a96e]"
                  >
                    {t('contact.whatsapp')}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Aimrane Bara · {t('footer.rights')}
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="transition-colors hover:text-[#c9a96e] cursor-pointer"
            >
              {t('footer.admin')}
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 transition-colors hover:text-[#c9a96e] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              {t('footer.top')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
