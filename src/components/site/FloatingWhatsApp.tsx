import { MessageCircle } from 'lucide-react';
import { useLang } from '../../lib/i18n';
import { safeHref } from '../../lib/url';

interface FloatingWhatsAppProps {
  whatsappUrl: string;
}

export function FloatingWhatsApp({ whatsappUrl }: FloatingWhatsAppProps) {
  const { t } = useLang();
  if (!whatsappUrl) return null;

  return (
    <a
      href={safeHref(whatsappUrl)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('contact.whatsapp')}
      className="fixed bottom-5 end-5 z-40 inline-flex h-12 items-center gap-2.5 rounded-full border border-[#c9a96e]/45 bg-[#101010]/95 px-4 text-xs font-medium tracking-[0.12em] uppercase text-[#f4e6cb] shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c9a96e] hover:bg-[#c9a96e] hover:text-black"
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">{t('contact.whatsapp')}</span>
    </a>
  );
}
