export type Language = 'en' | 'ar';

export type ServiceKey = 'social' | 'ads' | 'leads' | 'web' | 'video' | 'ai' | 'other';

export type ServiceIconName = 'share' | 'target' | 'magnet' | 'monitor' | 'clapper' | 'sparkles';

export interface ServiceItem {
  id: string;
  key: ServiceKey;
  icon: ServiceIconName;
  title_en: string;
  title_ar: string;
  desc_en: string;
  desc_ar: string;
  problem_en: string;
  problem_ar: string;
  order: number;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectResult {
  label_en: string;
  label_ar: string;
  value: string;
}

export interface ProjectEvidence {
  caption_en: string;
  caption_ar: string;
  url: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  category_en: string;
  category_ar: string;
  summary_en: string;
  summary_ar: string;
  role_en: string | null;
  role_ar: string | null;
  challenge_en: string | null;
  challenge_ar: string | null;
  objective_en: string | null;
  objective_ar: string | null;
  strategy_en: string | null;
  strategy_ar: string | null;
  execution_en: string | null;
  execution_ar: string | null;
  services: string[];
  links: ProjectLink[];
  results: ProjectResult[];
  evidence: ProjectEvidence[];
  order: number;
}

export type LabItemType = 'reel' | 'video' | 'concept';

export interface LabItem {
  id: string;
  type: LabItemType;
  title_en: string;
  title_ar: string;
  desc_en: string;
  desc_ar: string;
  url: string;
  thumbnail_url?: string;
  order: number;
}

export interface SiteProfile {
  bio_en: string;
  bio_ar: string;
  portrait_url: string;
  whatsapp_url: string;
  linkedin_url: string;
  x_url: string;
  instagram_url: string;
  email: string;
}

export type InquiryStatus = 'new' | 'contacted' | 'archived';

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  service: string;
  budget: string;
  message: string;
  extra: string;
  status: InquiryStatus;
  created_at: string;
}

export interface StudioContent {
  services: ServiceItem[];
  projects: ProjectItem[];
  lab: LabItem[];
  profile: SiteProfile;
}

export interface AdminStatus {
  configured: boolean;
  envManaged: boolean;
  authenticated: boolean;
}
