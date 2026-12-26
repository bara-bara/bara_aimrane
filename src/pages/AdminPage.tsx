import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/i18n';
import type {
  AdminStatus,
  InquiryItem,
  InquiryStatus,
  LabItem,
  LabItemType,
  ProjectItem,
  ServiceIconName,
  ServiceItem,
  ServiceKey,
  SiteProfile,
  StudioContent,
} from '../lib/types';

interface AdminPageProps {
  content: StudioContent;
  onContentChanged: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'inquiries' | 'projects' | 'services' | 'lab' | 'profile';

export function AdminPage({ content, onContentChanged, onNavigate }: AdminPageProps) {
  const { lang, setLang, isRtl } = useLang();

  // Admin auth token held strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('inquiries');
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  // Editable profile state
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(content.profile);

  // Selected project / service / lab editor drafts
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    content.projects[0]?.id || '',
  );
  const [projectDraft, setProjectDraft] = useState<ProjectItem | null>(
    content.projects[0] || null,
  );
  const [linksText, setLinksText] = useState('');
  const [servicesText, setServicesText] = useState('');

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    content.services[0]?.id || '',
  );
  const [serviceDraft, setServiceDraft] = useState<ServiceItem | null>(
    content.services[0] || null,
  );

  const [selectedLabId, setSelectedLabId] = useState<string>(content.lab[0]?.id || '');
  const [labDraft, setLabDraft] = useState<LabItem | null>(content.lab[0] || null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  useEffect(() => {
    setProfileDraft(content.profile);
  }, [content.profile]);

  useEffect(() => {
    const found = content.projects.find((p) => p.id === selectedProjectId) || content.projects[0] || null;
    if (found) {
      setSelectedProjectId(found.id);
      setProjectDraft({ ...found });
      setLinksText(found.links.map((l) => `${l.label}|${l.url}`).join('\n'));
      setServicesText(found.services.join(', '));
    } else {
      setProjectDraft(null);
    }
  }, [content.projects, selectedProjectId]);

  useEffect(() => {
    const found = content.services.find((s) => s.id === selectedServiceId) || content.services[0] || null;
    setServiceDraft(found ? { ...found } : null);
    if (found) setSelectedServiceId(found.id);
  }, [content.services, selectedServiceId]);

  useEffect(() => {
    const found = content.lab.find((l) => l.id === selectedLabId) || content.lab[0] || null;
    setLabDraft(found ? { ...found } : null);
    if (found) setSelectedLabId(found.id);
  }, [content.lab, selectedLabId]);

  const checkStatus = useCallback(async (currentToken: string | null) => {
    try {
      const next = await api.adminStatus(currentToken);
      setBackendUnavailable(false);
      setStatus(next);
    } catch {
      setBackendUnavailable(true);
      setStatus({ configured: true, envManaged: false, authenticated: false });
    }
  }, []);

  useEffect(() => {
    checkStatus(token);
  }, [checkStatus, token]);

  const loadInquiries = useCallback(async (activeToken: string) => {
    try {
      const res = await api.getInquiries(activeToken);
      setInquiries(res.inquiries);
    } catch {
      setInquiries([]);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadInquiries(token);
    }
  }, [token, loadInquiries]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!password.trim()) return;
    setAuthLoading(true);
    try {
      if (status && !status.configured) {
        const res = await api.adminSetup(password.trim());
        setToken(res.token);
        setPassword('');
        setStatus({ configured: true, envManaged: false, authenticated: true });
      } else {
        const res = await api.adminLogin(password.trim());
        setToken(res.token);
        setPassword('');
        setStatus((prev) => ({
          configured: true,
          envManaged: prev?.envManaged ?? false,
          authenticated: true,
        }));
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    if (token) {
      try {
        await api.adminLogout(token);
      } catch {
        // Ignore network errors on logout
      }
    }
    setToken(null);
    setInquiries([]);
    setStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  }

  async function handleUpdateInquiryStatus(id: string, nextStatus: InquiryStatus) {
    if (!token) return;
    try {
      await api.updateInquiryStatus(token, id, nextStatus);
      await loadInquiries(token);
      showToast(isRtl ? 'تم تحديث الحالة' : 'Inquiry status updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    }
  }

  async function handleDeleteInquiry(id: string) {
    if (!token) return;
    try {
      await api.deleteInquiry(token, id);
      await loadInquiries(token);
      showToast(isRtl ? 'تم حذف الاستفسار' : 'Inquiry deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      await api.updateProfile(token, profileDraft);
      await onContentChanged();
      showToast(isRtl ? 'تم حفظ الملف الشخصي' : 'Profile saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !projectDraft) return;
    setBusy(true);
    try {
      const parsedLinks = linksText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split('|');
          return { label: label.trim(), url: rest.join('|').trim() };
        })
        .filter((l) => l.label && l.url);

      const parsedServices = servicesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.updateProject(token, projectDraft.id, {
        ...projectDraft,
        links: parsedLinks,
        services: parsedServices,
      });
      await onContentChanged();
      showToast(isRtl ? 'تم حفظ المشروع' : 'Project saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddProject() {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.createProject(token, {
        slug: `new-project-${Date.now().toString(36)}`,
        name_en: 'New Project',
        name_ar: 'مشروع جديد',
        category_en: 'Digital · Case Study',
        category_ar: 'رقمي · دراسة حالة',
        summary_en: 'Project overview.',
        summary_ar: 'نظرة عامة على المشروع.',
        role_en: null,
        role_ar: null,
        challenge_en: null,
        challenge_ar: null,
        objective_en: null,
        objective_ar: null,
        strategy_en: null,
        strategy_ar: null,
        execution_en: null,
        execution_ar: null,
        services: [],
        links: [],
        results: [],
        evidence: [],
        order: content.projects.length + 1,
      });
      await onContentChanged();
      setSelectedProjectId(res.project.id);
      showToast(isRtl ? 'تم إضافة مشروع جديد' : 'New project created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteProject(id: string) {
    if (!token) return;
    setBusy(true);
    try {
      await api.deleteProject(token, id);
      await onContentChanged();
      setSelectedProjectId('');
      showToast(isRtl ? 'تم حذف المشروع' : 'Project deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !serviceDraft) return;
    setBusy(true);
    try {
      await api.updateService(token, serviceDraft.id, serviceDraft);
      await onContentChanged();
      showToast(isRtl ? 'تم حفظ الخدمة' : 'Service saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddService() {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.createService(token, {
        key: 'ai',
        icon: 'sparkles',
        title_en: 'New Service',
        title_ar: 'خدمة جديدة',
        desc_en: 'Service description.',
        desc_ar: 'وصف الخدمة.',
        problem_en: 'The problem this service solves.',
        problem_ar: 'المشكلة التي تحلها هذه الخدمة.',
        order: content.services.length + 1,
      });
      await onContentChanged();
      setSelectedServiceId(res.service.id);
      showToast(isRtl ? 'تم إضافة خدمة' : 'Service created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteService(id: string) {
    if (!token) return;
    setBusy(true);
    try {
      await api.deleteService(token, id);
      await onContentChanged();
      setSelectedServiceId('');
      showToast(isRtl ? 'تم حذف الخدمة' : 'Service deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveLab(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !labDraft) return;
    setBusy(true);
    try {
      await api.updateLabItem(token, labDraft.id, labDraft);
      await onContentChanged();
      showToast(isRtl ? 'تم حفظ العنصر' : 'Lab item saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddLab() {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.createLabItem(token, {
        type: 'reel',
        title_en: 'New AI Experiment',
        title_ar: 'تجربة ذكاء اصطناعي جديدة',
        desc_en: 'Experiment description.',
        desc_ar: 'وصف التجربة.',
        url: '',
        order: content.lab.length + 1,
      });
      await onContentChanged();
      setSelectedLabId(res.item.id);
      showToast(isRtl ? 'تم إضافة تجربة' : 'Lab item created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteLab(id: string) {
    if (!token) return;
    setBusy(true);
    try {
      await api.deleteLabItem(token, id);
      await onContentChanged();
      setSelectedLabId('');
      showToast(isRtl ? 'تم حذف التجربة' : 'Lab item deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    if (!token) return;
    setBusy(true);
    try {
      await api.resetContent(token);
      await onContentChanged();
      showToast(isRtl ? 'تمت استعادة البيانات الأصلية' : 'Restored original studio content');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  const filteredInquiries =
    inquiryFilter === 'all' ? inquiries : inquiries.filter((i) => i.status === inquiryFilter);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Admin Header */}
      <header className="glass sticky top-0 z-40 border-b border-white/10">
        <div className="lux-wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-[#c9a96e] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
              {isRtl ? 'العودة للموقع' : 'Back to site'}
            </button>
            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:block" />
            <span className="hidden font-display text-lg tracking-[0.16em] text-white uppercase sm:block">
              {isRtl ? 'إدارة المحتوى' : 'Content Admin'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-white/15 bg-black/50 p-0.5 text-[10px]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-7 rounded-full px-2.5 uppercase tracking-[0.16em] cursor-pointer ${
                  lang === 'en' ? 'bg-[#c9a96e] text-black font-medium' : 'text-white/60'
                }`}
              >
                en
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`min-h-7 rounded-full px-2.5 uppercase tracking-[0.16em] cursor-pointer ${
                  lang === 'ar' ? 'bg-[#c9a96e] text-black font-medium' : 'text-white/60'
                }`}
              >
                ar
              </button>
            </div>

            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 text-xs text-white/75 transition-colors hover:border-[#c9a96e]/50 hover:text-[#c9a96e] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                {isRtl ? 'خروج' : 'Sign out'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="lux-wrap py-12">
        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-6 end-6 z-50 flex items-center gap-2 border border-[#c9a96e]/45 bg-[#12100c] px-4 py-3 text-xs text-[#f4e6cb] shadow-xl">
            <Check className="h-4 w-4 text-[#c9a96e]" />
            <span>{toast}</span>
          </div>
        )}

        {!token ? (
          /* First-run admin setup or login gate */
          <div className="mx-auto mt-12 max-w-md border border-white/12 bg-[#0d0d0d] p-8 sm:p-10">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a96e]/35 bg-[#c9a96e]/10 text-[#c9a96e]">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="display mt-6 text-3xl text-white">
              {status && !status.configured
                ? isRtl
                  ? 'إعداد كلمة مرور الإدارة'
                  : 'Set Up Admin Access'
                : isRtl
                  ? 'تسجيل دخول الإدارة'
                  : 'Admin Sign In'}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-white/55">
              {status && !status.configured
                ? isRtl
                  ? 'أنشئ كلمة مرور لمرة واحدة لحماية لوحة إدارة المحتوى والرسائل الواردة.'
                  : 'Create your one-time admin password to protect content editing and client inquiries.'
                : isRtl
                  ? 'أدخل كلمة المرور للوصول إلى المشاريع والخدمات ومختبر الذكاء الاصطناعي والرسائل.'
                  : 'Enter your password to manage projects, services, AI Lab reels, profile, and inquiries.'}
            </p>

            {backendUnavailable && (
              <div className="mt-6 border border-[#c9a96e]/35 bg-[#c9a96e]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#f4e6cb]">
                {isRtl
                  ? 'السيرفر الخلفي (/api/admin) غير شغال على هذه الاستضافة. إذا كنت فتحت الموقع على Vercel الثابت، لوحة الإدارة تشتغل حالياً على رابط AI Studio أو أي استضافة تشغّل server.ts.'
                  : 'The backend API (/api/admin) is not running on this host. On static Vercel hosting, server.ts is not executed—use the AI Studio app URL or a Node.js host.'}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-xs text-white/70" htmlFor="admin-password">
                  {isRtl ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    minLength={status && !status.configured ? 6 : 1}
                    required
                    className="lux-input pe-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={status && !status.configured ? 'Minimum 6 characters' : '••••••••'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 flex items-center px-3 text-white/45 transition-colors hover:text-[#c9a96e] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {authError}
                </p>
              )}

              <button type="submit" disabled={authLoading} className="gold-button w-full">
                {authLoading ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : status && !status.configured ? (
                  isRtl ? 'حفظ والدخول' : 'Claim & Enter'
                ) : isRtl ? (
                  'دخول'
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Studio CMS */
          <div>
            <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="eyebrow">{isRtl ? 'استوديو عمران بارا' : 'Aimrane Bara Studio'}</span>
                <h1 className="display mt-3 text-3xl text-white md:text-5xl">
                  {isRtl ? 'لوحة إدارة المحتوى' : 'Content Management'}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleReset}
                disabled={busy}
                className="inline-flex items-center gap-2 self-start border border-white/15 px-4 py-2 text-xs text-white/60 transition-colors hover:border-[#c9a96e]/50 hover:text-[#c9a96e] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isRtl ? 'استعادة البيانات الأصلية' : 'Restore original content'}
              </button>
            </div>

            {/* Real overview metrics */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                {
                  label: isRtl ? 'إجمالي الاستفسارات' : 'Total Inquiries',
                  value: inquiries.length,
                },
                {
                  label: isRtl ? 'استفسارات جديدة' : 'New Inquiries',
                  value: inquiries.filter((i) => i.status === 'new').length,
                },
                {
                  label: isRtl ? 'المشاريع' : 'Projects',
                  value: content.projects.length,
                },
                {
                  label: isRtl ? 'الخدمات' : 'Services',
                  value: content.services.length,
                },
                {
                  label: isRtl ? 'مختبر AI' : 'AI Lab Items',
                  value: content.lab.length,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="border border-white/10 bg-[#0d0d0d] px-5 py-4"
                >
                  <p className="text-[11px] text-white/45">{stat.label}</p>
                  <p className="mt-1.5 font-display tabular-nums text-3xl text-[#f4e6cb]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
              {(
                [
                  ['inquiries', isRtl ? `الاستفسارات (${inquiries.length})` : `Inquiries (${inquiries.length})`],
                  ['projects', isRtl ? `المشاريع (${content.projects.length})` : `Projects (${content.projects.length})`],
                  ['services', isRtl ? `الخدمات (${content.services.length})` : `Services (${content.services.length})`],
                  ['lab', isRtl ? `مختبر AI (${content.lab.length})` : `AI Lab (${content.lab.length})`],
                  ['profile', isRtl ? 'الملف والروابط' : 'Site Profile'],
                ] as [AdminTab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === key
                      ? 'bg-[#c9a96e] text-black'
                      : 'border border-white/12 text-white/65 hover:border-[#c9a96e]/40 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB: Inquiries */}
            {tab === 'inquiries' && (
              <div className="mt-8">
                <div className="mb-6 flex flex-wrap gap-2">
                  {(['all', 'new', 'contacted', 'archived'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setInquiryFilter(f)}
                      className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        inquiryFilter === f
                          ? 'bg-white/15 text-white'
                          : 'text-white/45 hover:text-white'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="border border-white/10 bg-[#0d0d0d] p-12 text-center text-sm text-white/45">
                    {isRtl ? 'لا توجد استفسارات في هذه الفئة بعد.' : 'No inquiries in this view yet.'}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredInquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="border border-white/10 bg-[#0d0d0d] p-6"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="font-display text-2xl text-white">{inq.name}</h3>
                            <p className="mt-1 text-xs text-white/50">
                              {inq.email} · {inq.company} · {inq.country}
                            </p>
                            <p className="mt-1.5 text-xs text-[#c9a96e]">
                              Service: {inq.service}
                              {inq.budget ? ` · Budget: ${inq.budget}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(inq.email).catch(() => {});
                                showToast(isRtl ? 'تم نسخ البريد الإلكتروني' : 'Email copied');
                              }}
                              className="border border-white/12 p-2 text-white/55 transition-colors hover:border-[#c9a96e]/50 hover:text-[#c9a96e] cursor-pointer"
                              aria-label="Copy email"
                              title={inq.email}
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                              }
                              className="lux-input !w-auto !py-1.5 !text-xs"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="border border-white/12 p-2 text-white/45 transition-colors hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                              aria-label="Delete inquiry"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-white/75">
                          {inq.message}
                        </p>
                        {inq.extra && (
                          <p className="mt-2 whitespace-pre-line text-xs text-white/50">
                            {inq.extra}
                          </p>
                        )}
                        <p className="mt-4 tabular-nums text-[11px] text-white/30">
                          {new Date(inq.created_at).toLocaleString()}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: Projects */}
            {tab === 'projects' && (
              <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
                <aside className="space-y-2">
                  <button
                    type="button"
                    onClick={handleAddProject}
                    disabled={busy}
                    className="mb-3 flex w-full items-center justify-center gap-2 border border-[#c9a96e]/45 py-2.5 text-xs font-medium text-[#c9a96e] transition-colors hover:bg-[#c9a96e]/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {isRtl ? 'إضافة مشروع' : 'Add project'}
                  </button>
                  {content.projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProjectId(p.id)}
                      className={`block w-full border px-4 py-3 text-start text-sm transition-colors cursor-pointer ${
                        selectedProjectId === p.id
                          ? 'border-[#c9a96e] bg-[#c9a96e]/10 text-white'
                          : 'border-white/10 bg-[#0d0d0d] text-white/60 hover:text-white'
                      }`}
                    >
                      <span className="block font-medium">{p.name_en}</span>
                      <span className="block text-xs text-white/40">{p.slug}</span>
                    </button>
                  ))}
                </aside>

                {projectDraft && (
                  <form
                    onSubmit={handleSaveProject}
                    className="space-y-5 border border-white/10 bg-[#0d0d0d] p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                      <h2 className="font-display text-2xl text-white">{projectDraft.name_en}</h2>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(projectDraft.id)}
                          className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-white/55 hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                        <button type="submit" disabled={busy} className="gold-button !min-h-9 !px-5 !text-xs">
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Slug</label>
                        <input
                          className="lux-input"
                          value={projectDraft.slug}
                          onChange={(e) => setProjectDraft({ ...projectDraft, slug: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Name (EN)</label>
                        <input
                          className="lux-input"
                          value={projectDraft.name_en}
                          onChange={(e) => setProjectDraft({ ...projectDraft, name_en: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Name (AR)</label>
                        <input
                          className="lux-input"
                          dir="rtl"
                          value={projectDraft.name_ar}
                          onChange={(e) => setProjectDraft({ ...projectDraft, name_ar: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Category (EN)</label>
                        <input
                          className="lux-input"
                          value={projectDraft.category_en}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, category_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Category (AR)</label>
                        <input
                          className="lux-input"
                          dir="rtl"
                          value={projectDraft.category_ar}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, category_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Summary (EN)</label>
                        <textarea
                          rows={3}
                          className="lux-input"
                          value={projectDraft.summary_en}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, summary_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Summary (AR)</label>
                        <textarea
                          rows={3}
                          dir="rtl"
                          className="lux-input"
                          value={projectDraft.summary_ar}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, summary_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Challenge (EN)</label>
                        <textarea
                          rows={2}
                          className="lux-input"
                          value={projectDraft.challenge_en || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, challenge_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Challenge (AR)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          className="lux-input"
                          value={projectDraft.challenge_ar || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, challenge_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Objective (EN)</label>
                        <textarea
                          rows={2}
                          className="lux-input"
                          value={projectDraft.objective_en || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, objective_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Objective (AR)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          className="lux-input"
                          value={projectDraft.objective_ar || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, objective_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Strategy (EN)</label>
                        <textarea
                          rows={2}
                          className="lux-input"
                          value={projectDraft.strategy_en || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, strategy_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Strategy (AR)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          className="lux-input"
                          value={projectDraft.strategy_ar || ''}
                          onChange={(e) =>
                            setProjectDraft({ ...projectDraft, strategy_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">
                          Links (one per line: Label|https://...)
                        </label>
                        <textarea
                          rows={3}
                          className="lux-input font-mono text-xs"
                          value={linksText}
                          onChange={(e) => setLinksText(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">
                          Services provided (comma-separated)
                        </label>
                        <textarea
                          rows={3}
                          className="lux-input"
                          value={servicesText}
                          onChange={(e) => setServicesText(e.target.value)}
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB: Services */}
            {tab === 'services' && (
              <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
                <aside className="space-y-2">
                  <button
                    type="button"
                    onClick={handleAddService}
                    disabled={busy}
                    className="mb-3 flex w-full items-center justify-center gap-2 border border-[#c9a96e]/45 py-2.5 text-xs font-medium text-[#c9a96e] transition-colors hover:bg-[#c9a96e]/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {isRtl ? 'إضافة خدمة' : 'Add service'}
                  </button>
                  {content.services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedServiceId(s.id)}
                      className={`block w-full border px-4 py-3 text-start text-sm transition-colors cursor-pointer ${
                        selectedServiceId === s.id
                          ? 'border-[#c9a96e] bg-[#c9a96e]/10 text-white'
                          : 'border-white/10 bg-[#0d0d0d] text-white/60 hover:text-white'
                      }`}
                    >
                      {s.title_en}
                    </button>
                  ))}
                </aside>

                {serviceDraft && (
                  <form
                    onSubmit={handleSaveService}
                    className="space-y-5 border border-white/10 bg-[#0d0d0d] p-6 sm:p-8"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <h2 className="font-display text-2xl text-white">{serviceDraft.title_en}</h2>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteService(serviceDraft.id)}
                          className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-white/55 hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                        <button type="submit" disabled={busy} className="gold-button !min-h-9 !px-5 !text-xs">
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Key</label>
                        <select
                          className="lux-input"
                          value={serviceDraft.key}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, key: e.target.value as ServiceKey })
                          }
                        >
                          {(['social', 'ads', 'leads', 'web', 'video', 'ai', 'other'] as ServiceKey[]).map(
                            (k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Icon</label>
                        <select
                          className="lux-input"
                          value={serviceDraft.icon}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              icon: e.target.value as ServiceIconName,
                            })
                          }
                        >
                          {(['share', 'target', 'magnet', 'monitor', 'clapper', 'sparkles'] as ServiceIconName[]).map(
                            (ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Order</label>
                        <input
                          type="number"
                          className="lux-input"
                          value={serviceDraft.order}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, order: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Title (EN)</label>
                        <input
                          className="lux-input"
                          value={serviceDraft.title_en}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, title_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Title (AR)</label>
                        <input
                          className="lux-input"
                          dir="rtl"
                          value={serviceDraft.title_ar}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, title_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Description (EN)</label>
                        <textarea
                          rows={3}
                          className="lux-input"
                          value={serviceDraft.desc_en}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, desc_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Description (AR)</label>
                        <textarea
                          rows={3}
                          dir="rtl"
                          className="lux-input"
                          value={serviceDraft.desc_ar}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, desc_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Problem Solved (EN)</label>
                        <textarea
                          rows={2}
                          className="lux-input"
                          value={serviceDraft.problem_en}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, problem_en: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Problem Solved (AR)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          className="lux-input"
                          value={serviceDraft.problem_ar}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, problem_ar: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB: AI Lab */}
            {tab === 'lab' && (
              <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
                <aside className="space-y-2">
                  <button
                    type="button"
                    onClick={handleAddLab}
                    disabled={busy}
                    className="mb-3 flex w-full items-center justify-center gap-2 border border-[#c9a96e]/45 py-2.5 text-xs font-medium text-[#c9a96e] transition-colors hover:bg-[#c9a96e]/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {isRtl ? 'إضافة عنصر للمختبر' : 'Add lab item'}
                  </button>
                  {content.lab.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setSelectedLabId(l.id)}
                      className={`block w-full border px-4 py-3 text-start text-sm transition-colors cursor-pointer ${
                        selectedLabId === l.id
                          ? 'border-[#c9a96e] bg-[#c9a96e]/10 text-white'
                          : 'border-white/10 bg-[#0d0d0d] text-white/60 hover:text-white'
                      }`}
                    >
                      <span className="block font-medium">{l.title_en}</span>
                      <span className="block text-xs uppercase text-white/40">{l.type}</span>
                    </button>
                  ))}
                </aside>

                {labDraft && (
                  <form
                    onSubmit={handleSaveLab}
                    className="space-y-5 border border-white/10 bg-[#0d0d0d] p-6 sm:p-8"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <h2 className="font-display text-2xl text-white">{labDraft.title_en}</h2>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteLab(labDraft.id)}
                          className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-white/55 hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                        <button type="submit" disabled={busy} className="gold-button !min-h-9 !px-5 !text-xs">
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Type</label>
                        <select
                          className="lux-input"
                          value={labDraft.type}
                          onChange={(e) =>
                            setLabDraft({ ...labDraft, type: e.target.value as LabItemType })
                          }
                        >
                          <option value="reel">Instagram Reel</option>
                          <option value="video">AI Video</option>
                          <option value="concept">Concept Study</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Order</label>
                        <input
                          type="number"
                          className="lux-input"
                          value={labDraft.order}
                          onChange={(e) =>
                            setLabDraft({ ...labDraft, order: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Title (EN)</label>
                        <input
                          className="lux-input"
                          value={labDraft.title_en}
                          onChange={(e) => setLabDraft({ ...labDraft, title_en: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Title (AR)</label>
                        <input
                          className="lux-input"
                          dir="rtl"
                          value={labDraft.title_ar}
                          onChange={(e) => setLabDraft({ ...labDraft, title_ar: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs text-white/60">
                        URL (Instagram Reel URL or external link)
                      </label>
                      <input
                        className="lux-input"
                        value={labDraft.url}
                        onChange={(e) => setLabDraft({ ...labDraft, url: e.target.value })}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Description (EN)</label>
                        <textarea
                          rows={2}
                          className="lux-input"
                          value={labDraft.desc_en}
                          onChange={(e) => setLabDraft({ ...labDraft, desc_en: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-white/60">Description (AR)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          className="lux-input"
                          value={labDraft.desc_ar}
                          onChange={(e) => setLabDraft({ ...labDraft, desc_ar: e.target.value })}
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB: Site Profile */}
            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-8 max-w-3xl space-y-5 border border-white/10 bg-[#0d0d0d] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-2xl text-white">
                    {isRtl ? 'الملف الشخصي وروابط التواصل' : 'Site Profile & Links'}
                  </h2>
                  <button type="submit" disabled={busy} className="gold-button !min-h-9 !px-5 !text-xs">
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">WhatsApp URL</label>
                    <input
                      className="lux-input"
                      value={profileDraft.whatsapp_url}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, whatsapp_url: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">LinkedIn URL</label>
                    <input
                      className="lux-input"
                      value={profileDraft.linkedin_url}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, linkedin_url: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">X (Twitter) URL</label>
                    <input
                      className="lux-input"
                      value={profileDraft.x_url}
                      onChange={(e) => setProfileDraft({ ...profileDraft, x_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">Instagram URL</label>
                    <input
                      className="lux-input"
                      value={profileDraft.instagram_url}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, instagram_url: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">Contact Email</label>
                    <input
                      type="email"
                      className="lux-input"
                      value={profileDraft.email}
                      onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">Portrait URL</label>
                    <input
                      className="lux-input"
                      value={profileDraft.portrait_url}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, portrait_url: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">
                      Custom Bio (EN — optional override)
                    </label>
                    <textarea
                      rows={4}
                      className="lux-input"
                      value={profileDraft.bio_en}
                      onChange={(e) => setProfileDraft({ ...profileDraft, bio_en: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">
                      Custom Bio (AR — optional override)
                    </label>
                    <textarea
                      rows={4}
                      dir="rtl"
                      className="lux-input"
                      value={profileDraft.bio_ar}
                      onChange={(e) => setProfileDraft({ ...profileDraft, bio_ar: e.target.value })}
                    />
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
