import type { LabItem, ProjectItem, ServiceItem, SiteProfile, StudioContent } from './types.ts';

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: '6b285d70e93b468abdceedb6',
    key: 'social',
    icon: 'share',
    title_en: 'Social Media Management',
    title_ar: 'إدارة وسائل التواصل الاجتماعي',
    desc_en:
      'Accounts that look intentional and speak with one voice — content strategy, publishing calendars and community built around your brand.',
    desc_ar:
      'حسابات منظمة تتحدث بصوت واحد — استراتيجية محتوى، تقويم نشر، وبناء مجتمع حول علامتك التجارية.',
    problem_en:
      'Posting without a plan: an inconsistent presence, low engagement, and a brand that blends into the feed.',
    problem_ar:
      'النشر بدون خطة: حضور غير منتظم، تفاعل ضعيف، وعلامة تجارية تذوب في زحام المنصات.',
    order: 1,
  },
  {
    id: '6b285d70e93b468abdceedb7',
    key: 'ads',
    icon: 'target',
    title_en: 'Paid Advertising',
    title_ar: 'الإعلانات المدفوعة',
    desc_en:
      'Campaigns built on a clear offer and judged by what they return — strategy, creative direction, targeting and continuous optimisation.',
    desc_ar:
      'حملات مبنية على عرض واضح وتُقاس بالنتيجة — استراتيجية، توجيه إبداعي، استهداف وتحسين مستمر.',
    problem_en:
      'Spending on ads without knowing which campaign brings customers and which only consumes budget.',
    problem_ar:
      'إنفاق على الإعلانات دون معرفة الحملة التي تجلب عملاء وتلك التي تستهلك الميزانية فقط.',
    order: 2,
  },
  {
    id: '6b285d70e93b468abdceedb8',
    key: 'leads',
    icon: 'magnet',
    title_en: 'Lead Generation',
    title_ar: 'توليد العملاء المحتملين',
    desc_en:
      'Capture systems and conversion-focused landing pages that turn attention into real conversations with qualified prospects.',
    desc_ar:
      'أنظمة التقاط عملاء وصفحات هبوط تركّز على التحويل، تحوّل الاهتمام إلى محادثات حقيقية مع عملاء مؤهلين.',
    problem_en:
      'Traffic that arrives and leaves: interest exists, but there is no path from visitor to inquiry.',
    problem_ar:
      'زيارات تأتي ثم تختفي: الاهتمام موجود، لكن لا يوجد مسار من الزائر إلى الاستفسار.',
    order: 3,
  },
  {
    id: '6b285d70e93b468abdceedb9',
    key: 'web',
    icon: 'monitor',
    title_en: 'Website Development',
    title_ar: 'تطوير المواقع',
    desc_en:
      'Professional websites and landing pages designed around trust, clarity and conversion — fast, responsive and easy to update.',
    desc_ar:
      'مواقع وصفحات هبوط احترافية مصممة حول الثقة والوضوح والتحويل — سريعة، متجاوبة وسهلة التحديث.',
    problem_en:
      'A website that looks dated or confuses visitors, so credibility is lost before the first conversation.',
    problem_ar:
      'موقع قديم أو مربك يفقد المصداقية قبل أن تبدأ أول محادثة.',
    order: 4,
  },
  {
    id: '6b285d70e93b468abdceedba',
    key: 'video',
    icon: 'clapper',
    title_en: 'AI Video Creation',
    title_ar: 'إنتاج الفيديو بالذكاء الاصطناعي',
    desc_en:
      'AI-generated video concepts and short-form creative that give a brand a distinctive visual voice — from first idea to final cut.',
    desc_ar:
      'مفاهيم فيديو وأعمال قصيرة مولّدة بالذكاء الاصطناعي تمنح العلامة صوتاً بصرياً مميزاً — من الفكرة إلى النسخة النهائية.',
    problem_en:
      'Video is expensive and slow, so brands stop publishing and lose attention.',
    problem_ar:
      'الفيديو مكلف وبطيء، فتتوقف العلامات عن النشر وتفقد الانتباه.',
    order: 5,
  },
  {
    id: '6b285d70e93b468abdceedbb',
    key: 'ai',
    icon: 'sparkles',
    title_en: 'AI & Digital Innovation',
    title_ar: 'الذكاء الاصطناعي والابتكار الرقمي',
    desc_en:
      'Practical AI inside marketing and business workflows: research, content systems, automation and experiments with new tools.',
    desc_ar:
      'ذكاء اصطناعي عملي داخل التسويق وسير العمل: بحث، أنظمة محتوى، أتمتة، وتجارب مع أدوات جديدة.',
    problem_en:
      'Too many new tools and no clear way to use them — time lost on hype instead of measurable improvement.',
    problem_ar:
      'أدوات كثيرة بلا طريقة واضحة لاستخدامها، ووقت يضيع في الضجيج بدل التحسين الملموس.',
    order: 6,
  },
];

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: '6b285d71b363c362b970a28b',
    slug: 'club-ouhinad',
    name_en: 'Club Ouhinad',
    name_ar: 'نادي أوهيناد',
    category_en: 'Sports Club · Social Media',
    category_ar: 'نادٍ رياضي · وسائل التواصل',
    summary_en:
      'Instagram and Facebook presence for Club Ouhinad — a sports club building a connected, engaged community online.',
    summary_ar:
      'حضور على إنستغرام وفيسبوك لنادي أوهيناد — نادٍ رياضي يبني مجتمعاً متفاعلاً على الإنترنت.',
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
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/club_ouhinad' },
      { label: 'Facebook', url: 'https://www.facebook.com/share/1EmGxCkL3c/' },
    ],
    results: [],
    evidence: [],
    order: 1,
  },
  {
    id: '6b285d71b363c362b970a28c',
    slug: 'caftan-morocco-2027',
    name_en: 'Caftan Morocco 2027',
    name_ar: 'قفطان المغرب 2027',
    category_en: 'Fashion Brand · Social Media',
    category_ar: 'علامة أزياء · وسائل التواصل',
    summary_en:
      'Social presence for a Moroccan caftan label presenting modern heritage to a new audience.',
    summary_ar:
      'حضور اجتماعي لعلامة قفطان مغربية تقدّم تراثاً معاصراً لجمهور جديد.',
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
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/caftan.morocco.2027' },
    ],
    results: [],
    evidence: [],
    order: 2,
  },
  {
    id: '6b285d71b363c362b970a28d',
    slug: 'sawt-tata',
    name_en: 'Sawt Tata',
    name_ar: 'صوت طاطا',
    category_en: 'Culture & Media · Social Media',
    category_ar: 'ثقافة وإعلام · وسائل التواصل',
    summary_en:
      'Social channels for Sawt Tata, a cultural media voice with a local identity.',
    summary_ar:
      'قنوات تواصل لصوت طاطا، صوت إعلامي ثقافي بهوية محلية.',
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
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/sawt.tata' },
      { label: 'Facebook', url: 'https://www.facebook.com/share/1Fn7DGUzEc/' },
    ],
    results: [],
    evidence: [],
    order: 3,
  },
  {
    id: '6b285d71b363c362b970a28e',
    slug: 'esso-aroma-luxe',
    name_en: 'Esso Aroma Luxe',
    name_ar: 'إيسو أرومَا لوكس',
    category_en: 'Fragrance & Retail · Social Media',
    category_ar: 'عطور وتجزئة · وسائل التواصل',
    summary_en:
      'Social presence for a fragrance brand built around a premium, sensory identity.',
    summary_ar:
      'حضور اجتماعي لعلامة عطور مبنية على هوية فاخرة وحسّية.',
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
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/esso.aromaluxe' },
      { label: 'Facebook', url: 'https://www.facebook.com/share/1HK4Mzykky/' },
    ],
    results: [],
    evidence: [],
    order: 4,
  },
  {
    id: '6b285d71b363c362b970a28f',
    slug: 'exam-maroc',
    name_en: 'Exam Maroc',
    name_ar: 'إكسام ماروك',
    category_en: 'Education Platform · Website',
    category_ar: 'منصة تعليمية · موقع',
    summary_en:
      'Website for Exam Maroc, an education platform serving students preparing for exams.',
    summary_ar:
      'موقع لمنصة إكسام ماروك التعليمية التي تخدم الطلاب المقبلين على الامتحانات.',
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
    links: [{ label: 'exammaroc.online', url: 'https://exammaroc.online' }],
    results: [],
    evidence: [],
    order: 5,
  },
  {
    id: '6b285d71b363c362b970a290',
    slug: 'sahab-voyages',
    name_en: 'Sahab Voyages',
    name_ar: 'سحاب فوياج',
    category_en: 'Travel & Tourism · Website',
    category_ar: 'سفر وسياحة · موقع',
    summary_en:
      'Website for Sahab Voyages, a travel agency presenting its journeys and offers with clarity.',
    summary_ar:
      'موقع لوكالة سحاب فوياج للسفر، يعرض الرحلات والعروض بوضوح.',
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
    links: [{ label: 'sahabvoyages.ma', url: 'https://sahabvoyages.ma' }],
    results: [],
    evidence: [],
    order: 6,
  },
];

export const SEED_LAB: LabItem[] = [
  {
    id: 'reel-1',
    type: 'reel',
    title_en: 'Instagram reel 01',
    title_ar: 'ريل إنستغرام 01',
    desc_en: 'AI-powered short-form creative showcase.',
    desc_ar: 'عرض إبداعي قصير مدعوم بالذكاء الاصطناعي.',
    url: 'https://www.instagram.com/reel/DZxYamVsMj2/embed/',
    order: 1,
  },
  {
    id: 'reel-2',
    type: 'reel',
    title_en: 'Instagram reel 02',
    title_ar: 'ريل إنستغرام 02',
    desc_en: 'Visual experiment and storytelling concept.',
    desc_ar: 'تجربة بصرية ومفهوم سردي.',
    url: 'https://www.instagram.com/reel/DV_WLd-jGZi/embed/',
    order: 2,
  },
  {
    id: 'reel-3',
    type: 'reel',
    title_en: 'Instagram reel 03',
    title_ar: 'ريل إنستغرام 03',
    desc_en: 'Creative direction and motion study.',
    desc_ar: 'توجيه إبداعي ودراسة حركة.',
    url: 'https://www.instagram.com/reel/DfVhAYXsuJh/embed/',
    order: 3,
  },
];

export const SEED_PROFILE: SiteProfile = {
  bio_en: '',
  bio_ar: '',
  portrait_url: '/src/assets/images/aimrane-portrait.jpg',
  whatsapp_url: 'https://wa.me/212626551379',
  linkedin_url: 'https://www.linkedin.com/in/aimrane-bara-b1839726a',
  x_url: 'https://x.com/aimrane_1',
  instagram_url: 'https://www.instagram.com/club_ouhinad',
  email: '',
};

export function createSeedContent(): StudioContent {
  return {
    services: SEED_SERVICES.map((s) => ({ ...s })),
    projects: SEED_PROJECTS.map((p) => ({
      ...p,
      services: [...p.services],
      links: p.links.map((l) => ({ ...l })),
      results: p.results.map((r) => ({ ...r })),
      evidence: p.evidence.map((e) => ({ ...e })),
    })),
    lab: SEED_LAB.map((l) => ({ ...l })),
    profile: { ...SEED_PROFILE },
  };
}
