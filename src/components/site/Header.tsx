import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLang } from '../../lib/i18n';

interface HeaderProps {
  onNavigate: (path: string) => void;
  currentPath: string;
}

const NAV_ITEMS = [
  { key: 'nav.about', hash: '#about' },
  { key: 'nav.services', hash: '#services' },
  { key: 'nav.work', hash: '#work' },
  { key: 'nav.cases', hash: '#cases' },
  { key: 'nav.lab', hash: '#lab' },
  { key: 'nav.contact', hash: '#contact' },
];

export function Header({ onNavigate, currentPath }: HeaderProps) {
  const { lang, setLang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeHash, setActiveHash] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);

      if (currentPath !== '/') {
        setActiveHash('');
        return;
      }
      const ids = NAV_ITEMS.map((i) => i.hash);
      let current = '';
      for (const id of ids) {
        const el = document.querySelector(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) current = id;
      }
      setActiveHash(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function handleSectionLink(hash: string) {
    setOpen(false);
    if (currentPath !== '/') {
      onNavigate(`/${hash}`);
      return;
    }
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = hash;
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass border-b border-white/10 py-3.5'
          : 'border-b border-transparent bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-transparent py-5'
      }`}
    >
      {/* Razor-thin gold scroll progress indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#a98a53] via-[#f4e6cb] to-[#c9a96e] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="lux-wrap flex items-center justify-between gap-6">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            if (currentPath === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              onNavigate('/');
            }
          }}
          className="font-display text-lg font-medium tracking-[0.22em] text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:text-[#c9a96e] cursor-pointer sm:text-xl"
        >
          AIMRANE BARA
        </button>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-[11px] font-normal tracking-[0.2em] uppercase text-white/65">
          {NAV_ITEMS.map((item) => {
            const isActive = activeHash === item.hash;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSectionLink(item.hash)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#c9a96e] cursor-pointer ${
                  isActive ? 'text-[#f4e6cb]' : ''
                } ${lang === 'ar' ? 'tracking-normal text-[13px]' : ''}`}
              >
                {t(item.key)}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#c9a96e] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right actions: language switch + Let's Talk + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-full border border-white/15 bg-black/50 p-0.5 text-[10px]"
            role="group"
            aria-label={t('footer.lang')}
          >
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={`min-h-8 rounded-full px-3 uppercase tracking-[0.18em] transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#c9a96e] text-black font-medium'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              en
            </button>
            <button
              type="button"
              aria-pressed={lang === 'ar'}
              onClick={() => setLang('ar')}
              className={`min-h-8 rounded-full px-3 uppercase tracking-[0.18em] transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'ar'
                  ? 'bg-[#c9a96e] text-black font-medium'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              ar
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSectionLink('#contact')}
            className="hidden gold-button md:inline-flex !min-h-10 !px-5 !text-[11px]"
          >
            {t('nav.cta')}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-[#c9a96e]/60 hover:text-[#c9a96e] lg:hidden cursor-pointer"
            aria-label={open ? t('nav.close') : t('nav.menu')}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {open && (
        <div className="glass border-t border-white/10 lg:hidden">
          <nav className="lux-wrap flex flex-col gap-1 py-6">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSectionLink(item.hash)}
                className={`border-b border-white/8 py-3.5 text-start text-sm uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-[#c9a96e] cursor-pointer ${
                  lang === 'ar' ? 'tracking-normal text-base' : ''
                }`}
              >
                {t(item.key)}
              </button>
            ))}
            <div className="pt-5">
              <button
                type="button"
                onClick={() => handleSectionLink('#contact')}
                className="gold-button w-full"
              >
                {t('nav.cta')}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
