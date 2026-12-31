import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Language } from './types';

type Dictionary = Record<string, string>;

const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    'nav.about': 'About',
    'nav.services': 'Services',
    'nav.work': 'Work',
    'nav.cases': 'Case Studies',
    'nav.lab': 'AI Lab',
    'nav.contact': 'Contact',
    'nav.cta': "Let's Talk",
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'hero.eyebrow': 'Digital Marketing · AI · Technology',
    'hero.name': 'Aimrane Bara',
    'hero.role': 'Digital Marketer · Entrepreneur · AI & Digital Solutions',
    'hero.h1a': 'Your Business Deserves',
    'hero.h1b': 'More Than Just',
    'hero.h1c': 'an Online Presence.',
    'hero.sub': 'It deserves attention. Trust. Growth.',
    'hero.desc':
      'I combine marketing, technology and artificial intelligence to help businesses build stronger digital experiences and create new opportunities.',
    'hero.cta1': 'Explore My Work',
    'hero.cta2': "Let's Work Together",
    'hero.scroll': 'Scroll',
    'hero.status': 'Available for selected projects',
    'about.eyebrow': 'About',
    'about.title': 'Where marketing meets technology and intelligence.',
    'about.p1':
      "I'm Aimrane Bara — a digital marketer and technology enthusiast working across marketing, digital projects and AI-powered creative solutions.",
    'about.p2':
      'My work sits where strategy, design and automation meet: helping brands communicate with clarity, reach the right people, and build digital experiences that earn trust.',
    'about.p3':
      "I'm drawn to the practical side of innovation — the tools and ideas that make a business measurably better, not just louder.",
    'about.focusTitle': 'What I focus on',
    'about.problemEyebrow': 'The problem I hear most',
    'about.problemTitle': 'An inconsistent flow of leads.',
    'about.problemText':
      "Great months followed by quiet ones. The fix is rarely one campaign — it's a system: a clear offer, a page built to convert, and a channel that keeps producing.",
    'about.f1': 'Digital marketing',
    'about.f2': 'Artificial intelligence',
    'about.f3': 'Business growth',
    'about.f4': 'Technology & innovation',
    'about.f5': 'Useful digital experiences',
    'about.portrait': 'Portrait',
    'about.location': 'Tata / Agadir, Morocco · Worldwide',
    'services.eyebrow': 'Services',
    'services.title': 'Six ways I help businesses grow',
    'services.sub':
      'Strategy, creative work and technology — delivered as one system, not as disconnected services.',
    'services.problem': 'The problem it solves',
    'services.cta': 'Inquire about this service',
    'work.eyebrow': 'Selected Work',
    'work.title': 'Brands and platforms I have worked with',
    'work.sub':
      'A selection of projects I have worked on or been involved in — social platforms, brands and websites.',
    'work.view': 'View project',
    'work.visit': 'Visit',
    'work.pending': 'Case study in progress',
    'work.role': 'Role & scope',
    'work.services': 'Services provided',
    'work.links': 'Links',
    'work.back': 'Back to all work',
    'work.pendingNote':
      'This case study is being documented. Verified role details, strategy and results are published only once confirmed — nothing here is estimated.',
    'work.next': 'Next project',
    'cases.eyebrow': 'Case Studies',
    'cases.title': 'The thinking behind the work',
    'cases.sub':
      'Not claims — documented work. Each case study shows the challenge, my role and exactly what was built.',
    'cases.note':
      'Three documented projects: the challenge, my role, what I built — and a live link to verify it yourself.',
    'cases.overview': 'Project overview',
    'cases.challenge': 'The challenge',
    'cases.objective': 'The objective',
    'cases.role': 'My role',
    'cases.strategy': 'Strategy',
    'cases.execution': 'Execution',
    'cases.results': 'Results',
    'cases.evidence': 'Visual evidence',
    'cases.pending': 'Documentation in progress — verified details will be published here.',
    'cases.resultsPending': 'Verified performance figures will be published once confirmed.',
    'cases.statusDone': 'Documented',
    'cases.statusPending': 'In progress',
    'cases.open': 'Open case study',
    'lab.eyebrow': 'AI Lab',
    'lab.title': 'Creative experiments in AI',
    'lab.sub':
      'A living gallery of AI-generated video, visual experiments and new tools — tested, refined and applied to real marketing work.',
    'lab.empty': 'New experiments are being produced. Check back soon.',
    'lab.concept': 'Concept study',
    'lab.video': 'AI video',
    'lab.reel': 'Instagram reel',
    'lab.play': 'Play',
    'reels.eyebrow': 'Recent reels',
    'reels.title': 'Instagram reel',
    'reels.note': 'Tap to play',
    'contact.eyebrow': "Let's Work Together",
    'contact.title': "Have a project in mind? Let's build something exceptional.",
    'contact.sub':
      "Whether you want to grow your business, generate more leads, improve your digital presence, or explore AI-powered solutions, let's talk.",
    'contact.direct': 'Direct contact',
    'contact.directNote': 'Fastest reply on WhatsApp — usually within a few hours.',
    'contact.whatsapp': 'WhatsApp',
    'contact.linkedin': 'LinkedIn',
    'contact.x': 'X (Twitter)',
    'contact.email': 'Email',
    'contact.formTitle': 'Service inquiry',
    'contact.formNote': "Tell me about the project and I'll reply within 1–2 business days.",
    'contact.partnershipEyebrow': 'How we work together',
    'contact.partnershipTitle': 'Ongoing growth partnerships',
    'contact.partnershipText':
      'Most of my work is a monthly partnership — strategy, content, campaigns and continuous improvement, instead of a one-off deliverable.',
    'contact.bestFit': 'Best fit: established professional-services firms ready to grow.',
    'form.name': 'Full name',
    'form.email': 'Email address',
    'form.company': 'Company / business name',
    'form.country': 'Country',
    'form.service': 'Service required',
    'form.message': 'Project description',
    'form.budget': 'Estimated budget (optional)',
    'form.extra': 'Additional information (optional)',
    'form.submit': 'Send inquiry',
    'form.sending': 'Sending…',
    'form.select': 'Select a service',
    'form.selectBudget': 'Select a range',
    'form.successTitle': 'Inquiry received',
    'form.success':
      "Thank you — your message has been saved and I'll get back to you within 1–2 business days.",
    'form.again': 'Send another inquiry',
    'form.error': 'Something went wrong. Please try again, or message me on WhatsApp.',
    'form.required': 'This field is required',
    'form.invalidEmail': 'Enter a valid email address',
    'form.tooShort': 'Please add a little more detail',
    'form.social': 'Social Media Management',
    'form.ads': 'Paid Advertising',
    'form.leads': 'Lead Generation',
    'form.web': 'Website Development',
    'form.video': 'AI Video Creation',
    'form.ai': 'AI & Digital Innovation',
    'form.other': 'Other',
    'form.b1': 'Under $1,000',
    'form.b2': '$1,000 – $3,000',
    'form.b3': '$3,000 – $7,000',
    'form.b4': '$7,000+',
    'form.b5': 'Not sure yet',
    'footer.tagline': 'Turning ideas into digital experiences.',
    'footer.explore': 'Explore',
    'footer.connect': 'Connect',
    'footer.rights': 'All rights reserved.',
    'footer.top': 'Back to top',
    'footer.lang': 'Language',
    'footer.admin': 'Content admin',
  },
  ar: {
    'nav.about': 'نبذة',
    'nav.services': 'الخدمات',
    'nav.work': 'الأعمال',
    'nav.cases': 'دراسات الحالة',
    'nav.lab': 'مختبر الذكاء الاصطناعي',
    'nav.contact': 'تواصل',
    'nav.cta': 'لنتحدث',
    'nav.menu': 'القائمة',
    'nav.close': 'إغلاق',
    'hero.eyebrow': 'تسويق رقمي · ذكاء اصطناعي · تقنية',
    'hero.name': 'عمران بارا',
    'hero.role': 'مسوّق رقمي · رائد أعمال · حلول رقمية بالذكاء الاصطناعي',
    'hero.h1a': 'عملك يستحق',
    'hero.h1b': 'أكثر من مجرد',
    'hero.h1c': 'حضور رقمي.',
    'hero.sub': 'يستحق الانتباه. الثقة. النمو.',
    'hero.desc':
      'أدمج التسويق والتقنية والذكاء الاصطناعي لمساعدة الشركات على بناء تجارب رقمية أقوى وخلق فرص جديدة.',
    'hero.cta1': 'استكشف أعمالي',
    'hero.cta2': 'لنعمل معاً',
    'hero.scroll': 'تابع',
    'hero.status': 'متاح لمشاريع مختارة',
    'about.eyebrow': 'نبذة',
    'about.title': 'حيث يلتقي التسويق بالتقنية والذكاء.',
    'about.p1':
      'أنا عمران بارا — مسوّق رقمي ومهتم بالتقنية، أعمل في التسويق والمشاريع الرقمية والحلول الإبداعية المدعومة بالذكاء الاصطناعي.',
    'about.p2':
      'عملي يقع عند تقاطع الاستراتيجية والتصميم والأتمتة: أساعد العلامات التجارية على التواصل بوضوح، والوصول إلى الجمهور المناسب، وبناء تجارب رقمية تكسب الثقة.',
    'about.p3':
      'أنجذب إلى الجانب العملي من الابتكار — الأدوات والأفكار التي تجعل العمل أفضل بشكل ملموس، لا أكثر ضجيجاً فقط.',
    'about.focusTitle': 'ما أركّز عليه',
    'about.problemEyebrow': 'المشكلة الأكثر تكراراً',
    'about.problemTitle': 'تدفّق غير منتظم للعملاء المحتملين.',
    'about.problemText':
      'أشهر قوية تتبعها أشهر هادئة. الحل نادراً ما يكون حملة واحدة — بل منظومة: عرض واضح، صفحة مصممة للتحويل، وقناة تستمر في الإنتاج.',
    'about.f1': 'التسويق الرقمي',
    'about.f2': 'الذكاء الاصطناعي',
    'about.f3': 'نمو الأعمال',
    'about.f4': 'التقنية والابتكار',
    'about.f5': 'تجارب رقمية مفيدة',
    'about.portrait': 'الصورة الشخصية',
    'about.location': 'طاطا / أكادير، المغرب · حول العالم',
    'services.eyebrow': 'الخدمات',
    'services.title': 'ست طرق أساعد بها الشركات على النمو',
    'services.sub': 'استراتيجية وعمل إبداعي وتقنية — كمنظومة واحدة، لا كخدمات منفصلة.',
    'services.problem': 'المشكلة التي تحلّها',
    'services.cta': 'استفسر عن هذه الخدمة',
    'work.eyebrow': 'أعمال مختارة',
    'work.title': 'علامات ومنصات عملت معها',
    'work.sub': 'مجموعة من المشاريع التي عملت عليها أو شاركت فيها — منصات تواصل وعلامات ومواقع.',
    'work.view': 'عرض المشروع',
    'work.visit': 'زيارة',
    'work.pending': 'دراسة الحالة قيد الإعداد',
    'work.role': 'دوري ومسؤولياتي',
    'work.services': 'الخدمات المقدّمة',
    'work.links': 'روابط',
    'work.back': 'العودة إلى كل الأعمال',
    'work.pendingNote':
      'دراسة الحالة قيد التوثيق. يُنشر الدور والاستراتيجية والنتائج فقط بعد تأكيدها — لا شيء هنا تقديري.',
    'work.next': 'المشروع التالي',
    'cases.eyebrow': 'دراسات الحالة',
    'cases.title': 'التفكير وراء العمل',
    'cases.sub':
      'تتبع كل دراسة حالة البنية نفسها: التحدي، الهدف، الدور، الاستراتيجية، التنفيذ، النتائج، والدليل البصري.',
    'cases.note': 'تُنشر الأرقام الموثّقة فقط. تظهر دراسات الحالة عند تأكيد بيانات كل مشروع.',
    'cases.overview': 'نظرة عامة',
    'cases.challenge': 'التحدي',
    'cases.objective': 'الهدف',
    'cases.role': 'دوري',
    'cases.strategy': 'الاستراتيجية',
    'cases.execution': 'التنفيذ',
    'cases.results': 'النتائج',
    'cases.evidence': 'الدليل البصري',
    'cases.pending': 'التوثيق قيد الإعداد — ستُنشر التفاصيل الموثّقة هنا.',
    'cases.resultsPending': 'ستُنشر نتائج الأداء الموثّقة بعد تأكيدها.',
    'cases.statusDone': 'موثّقة',
    'cases.statusPending': 'قيد الإعداد',
    'cases.open': 'افتح دراسة الحالة',
    'lab.eyebrow': 'مختبر الذكاء الاصطناعي',
    'lab.title': 'تجارب إبداعية بالذكاء الاصطناعي',
    'lab.sub':
      'معرض متجدد لفيديوهات وأعمال بصرية وأدوات جديدة مولّدة بالذكاء الاصطناعي — تُختبر وتُصقل وتُطبّق في عمل تسويقي حقيقي.',
    'lab.empty': 'هناك تجارب جديدة قيد الإنتاج. عد قريباً.',
    'lab.concept': 'دراسة تصوّرية',
    'lab.video': 'فيديو بالذكاء الاصطناعي',
    'lab.reel': 'ريل إنستغرام',
    'lab.play': 'تشغيل',
    'reels.eyebrow': 'ريلز حديثة',
    'reels.title': 'ريل إنستغرام',
    'reels.note': 'اضغط للتشغيل',
    'contact.eyebrow': 'لنعمل معاً',
    'contact.title': 'لديك مشروع في ذهنك؟ لنبنِ شيئاً استثنائياً.',
    'contact.sub':
      'سواء أردت تنمية عملك، أو جذب عملاء أكثر، أو تحسين حضورك الرقمي، أو استكشاف حلول بالذكاء الاصطناعي — لنتحدث.',
    'contact.direct': 'تواصل مباشر',
    'contact.directNote': 'أسرع رد على واتساب — عادةً خلال ساعات قليلة.',
    'contact.whatsapp': 'واتساب',
    'contact.linkedin': 'لينكدإن',
    'contact.x': 'إكس (تويتر)',
    'contact.email': 'البريد الإلكتروني',
    'contact.formTitle': 'استفسار عن خدمة',
    'contact.formNote': 'أخبرني عن المشروع وسأرد خلال يوم إلى يومين عمل.',
    'contact.partnershipEyebrow': 'كيف نعمل معاً',
    'contact.partnershipTitle': 'شراكات نمو مستمرة',
    'contact.partnershipText':
      'معظم عملي شراكة شهرية — استراتيجية ومحتوى وحملات وتحسين مستمر، بدل تسليم لمرة واحدة.',
    'contact.bestFit': 'الأنسب: شركات الخدمات المهنية الراسخة والجاهزة للنمو.',
    'form.name': 'الاسم الكامل',
    'form.email': 'البريد الإلكتروني',
    'form.company': 'اسم الشركة / العمل',
    'form.country': 'الدولة',
    'form.service': 'الخدمة المطلوبة',
    'form.message': 'وصف المشروع',
    'form.budget': 'الميزانية التقديرية (اختياري)',
    'form.extra': 'معلومات إضافية (اختياري)',
    'form.submit': 'إرسال الاستفسار',
    'form.sending': 'جارٍ الإرسال…',
    'form.select': 'اختر خدمة',
    'form.selectBudget': 'اختر نطاقاً',
    'form.successTitle': 'تم استلام استفسارك',
    'form.success': 'شكراً لك — تم حفظ رسالتك وسأعود إليك خلال يوم إلى يومين عمل.',
    'form.again': 'إرسال استفسار آخر',
    'form.error': 'حدث خطأ ما. حاول مرة أخرى أو راسلني على واتساب.',
    'form.required': 'هذا الحقل مطلوب',
    'form.invalidEmail': 'أدخل بريداً إلكترونياً صحيحاً',
    'form.tooShort': 'أضف مزيداً من التفاصيل',
    'form.social': 'إدارة وسائل التواصل الاجتماعي',
    'form.ads': 'الإعلانات المدفوعة',
    'form.leads': 'توليد العملاء المحتملين',
    'form.web': 'تطوير المواقع',
    'form.video': 'إنتاج الفيديو بالذكاء الاصطناعي',
    'form.ai': 'الذكاء الاصطناعي والابتكار الرقمي',
    'form.other': 'أخرى',
    'form.b1': 'أقل من 1000 دولار',
    'form.b2': '1000 – 3000 دولار',
    'form.b3': '3000 – 7000 دولار',
    'form.b4': 'أكثر من 7000 دولار',
    'form.b5': 'لم أحدد بعد',
    'footer.tagline': 'نحوّل الأفكار إلى تجارب رقمية.',
    'footer.explore': 'استكشف',
    'footer.connect': 'تواصل',
    'footer.rights': 'جميع الحقوق محفوظة.',
    'footer.top': 'إلى الأعلى',
    'footer.lang': 'اللغة',
    'footer.admin': 'إدارة المحتوى',
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  t: (key: string) => string;
  pick: (record: Record<string, unknown> | null | undefined, field: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'aimrane-lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in private contexts
    }
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const dict = DICTIONARIES[lang] || DICTIONARIES.en;
    return {
      lang,
      setLang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRtl: lang === 'ar',
      t: (key: string) => dict[key] ?? DICTIONARIES.en[key] ?? key,
      pick: (record, field) => {
        if (!record) return '';
        const localized = record[`${field}_${lang}`];
        if (typeof localized === 'string' && localized.trim()) return localized;
        const fallback = record[`${field}_en`];
        return typeof fallback === 'string' ? fallback : '';
      },
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}
