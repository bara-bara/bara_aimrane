import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Linkedin,
  LoaderCircle,
  Mail,
  MessageCircle,
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { api } from '../../lib/api';
import { useLang } from '../../lib/i18n';
import type { SiteProfile } from '../../lib/types';
import { safeHref } from '../../lib/url';

interface ContactProps {
  profile: SiteProfile;
  preselectedService: string;
}

const SERVICE_OPTIONS = [
  { value: 'social', labelKey: 'form.social' },
  { value: 'ads', labelKey: 'form.ads' },
  { value: 'leads', labelKey: 'form.leads' },
  { value: 'web', labelKey: 'form.web' },
  { value: 'video', labelKey: 'form.video' },
  { value: 'ai', labelKey: 'form.ai' },
  { value: 'other', labelKey: 'form.other' },
];

const BUDGET_OPTIONS = [
  { value: 'under_1k', labelKey: 'form.b1' },
  { value: '1k_3k', labelKey: 'form.b2' },
  { value: '3k_7k', labelKey: 'form.b3' },
  { value: '7k_plus', labelKey: 'form.b4' },
  { value: 'unsure', labelKey: 'form.b5' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({ profile, preselectedService }: ContactProps) {
  const { t, isRtl } = useLang();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [service, setService] = useState(preselectedService || '');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [extra, setExtra] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
      setSubmitted(false);
    }
  }, [preselectedService]);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t('form.required');
    if (!email.trim()) {
      next.email = t('form.required');
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = t('form.invalidEmail');
    }
    if (!company.trim()) next.company = t('form.required');
    if (!country.trim()) next.country = t('form.required');
    if (!service.trim()) next.service = t('form.required');
    if (!message.trim()) {
      next.message = t('form.required');
    } else if (message.trim().length < 10) {
      next.message = t('form.tooShort');
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.submitInquiry({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        country: country.trim(),
        service,
        budget,
        message: message.trim(),
        extra: extra.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setCompany('');
      setCountry('');
      setService('');
      setBudget('');
      setMessage('');
      setExtra('');
      setErrors({});
    } catch {
      setServerError(t('form.error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 border-t border-white/8 py-24 md:py-32"
    >
      <div className="lux-wrap grid gap-14 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20">
        {/* Left column: partnership & direct contact */}
        <div>
          <Reveal>
            <span className="eyebrow">{t('contact.eyebrow')}</span>
            <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.4rem)] text-white">
              {t('contact.title')}
            </h2>
            <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-[#a1a1aa]">
              {t('contact.sub')}
            </p>
          </Reveal>

          <Reveal delay={80}>
            <div className="mt-10 border border-[#c9a96e]/25 bg-[#c9a96e]/[0.04] p-6">
              <p className="eyebrow text-[10px]">{t('contact.partnershipEyebrow')}</p>
              <h3 className="mt-2 font-display text-2xl text-white">
                {t('contact.partnershipTitle')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                {t('contact.partnershipText')}
              </p>
              <p className="mt-4 text-xs text-[#c9a96e]/90">{t('contact.bestFit')}</p>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-10">
              <p className="eyebrow text-[10px]">{t('contact.direct')}</p>
              <p className="mt-2 text-xs text-white/45">{t('contact.directNote')}</p>

              <div className="mt-5 flex flex-col divide-y divide-white/10 border-y border-white/10">
                {profile.whatsapp_url && (
                  <a
                    href={safeHref(profile.whatsapp_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-4 text-sm text-white/85 transition-colors hover:text-[#c9a96e]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <MessageCircle className="h-4 w-4 text-[#c9a96e]" />
                      {t('contact.whatsapp')}
                    </span>
                    <ArrowUpRight className={`h-4 w-4 text-white/35 group-hover:text-[#c9a96e] ${isRtl ? '-scale-x-100' : ''}`} />
                  </a>
                )}

                {profile.linkedin_url && (
                  <a
                    href={safeHref(profile.linkedin_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-4 text-sm text-white/85 transition-colors hover:text-[#c9a96e]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Linkedin className="h-4 w-4 text-[#c9a96e]" />
                      {t('contact.linkedin')}
                    </span>
                    <ArrowUpRight className={`h-4 w-4 text-white/35 group-hover:text-[#c9a96e] ${isRtl ? '-scale-x-100' : ''}`} />
                  </a>
                )}

                {profile.x_url && (
                  <a
                    href={safeHref(profile.x_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-4 text-sm text-white/85 transition-colors hover:text-[#c9a96e]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <X className="h-4 w-4 text-[#c9a96e]" />
                      {t('contact.x')}
                    </span>
                    <ArrowUpRight className={`h-4 w-4 text-white/35 group-hover:text-[#c9a96e] ${isRtl ? '-scale-x-100' : ''}`} />
                  </a>
                )}

                {profile.email && (
                  <a
                    href={safeHref(`mailto:${profile.email}`)}
                    className="group flex items-center justify-between py-4 text-sm text-white/85 transition-colors hover:text-[#c9a96e]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Mail className="h-4 w-4 text-[#c9a96e]" />
                      {profile.email}
                    </span>
                    <ArrowUpRight className={`h-4 w-4 text-white/35 group-hover:text-[#c9a96e] ${isRtl ? '-scale-x-100' : ''}`} />
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right column: inquiry form */}
        <Reveal delay={100}>
          <div className="border border-white/12 bg-[#0d0d0d] p-7 sm:p-10">
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h3 className="font-display text-2xl text-white md:text-3xl">
                  {t('contact.formTitle')}
                </h3>
                <p className="mt-1.5 text-xs text-white/45">{t('contact.formNote')}</p>
              </div>
              <span className="tabular-nums text-[11px] tracking-[0.22em] text-[#c9a96e]/75 shrink-0">
                01 / 01
              </span>
            </div>

            {submitted ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/10 text-[#c9a96e]">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="mt-6 font-display text-3xl text-white">
                  {t('form.successTitle')}
                </h4>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/60">
                  {t('form.success')}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="ghost-button mt-8"
                >
                  {t('form.again')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-name">
                      {t('form.name')} *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      className="lux-input"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                      }}
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-email">
                      {t('form.email')} *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      className="lux-input"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                      }}
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-company">
                      {t('form.company')} *
                    </label>
                    <input
                      id="inq-company"
                      type="text"
                      className="lux-input"
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        if (errors.company) setErrors((p) => ({ ...p, company: '' }));
                      }}
                    />
                    {errors.company && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.company}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-country">
                      {t('form.country')} *
                    </label>
                    <input
                      id="inq-country"
                      type="text"
                      className="lux-input"
                      value={country}
                      onChange={(e) => {
                        setCountry(e.target.value);
                        if (errors.country) setErrors((p) => ({ ...p, country: '' }));
                      }}
                    />
                    {errors.country && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.country}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-service">
                      {t('form.service')} *
                    </label>
                    <select
                      id="inq-service"
                      className="lux-input"
                      value={service}
                      onChange={(e) => {
                        setService(e.target.value);
                        if (errors.service) setErrors((p) => ({ ...p, service: '' }));
                      }}
                    >
                      <option value="">{t('form.select')}</option>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.service}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-white/70" htmlFor="inq-budget">
                      {t('form.budget')}
                    </label>
                    <select
                      id="inq-budget"
                      className="lux-input"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    >
                      <option value="">{t('form.selectBudget')}</option>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs text-white/70" htmlFor="inq-message">
                    {t('form.message')} *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    className="lux-input resize-y"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: '' }));
                    }}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs text-white/70" htmlFor="inq-extra">
                    {t('form.extra')}
                  </label>
                  <textarea
                    id="inq-extra"
                    rows={2}
                    className="lux-input resize-y"
                    value={extra}
                    onChange={(e) => setExtra(e.target.value)}
                  />
                </div>

                {serverError && (
                  <p className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                    {serverError}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="gold-button w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      {t('form.sending')}
                    </>
                  ) : (
                    t('form.submit')
                  )}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
