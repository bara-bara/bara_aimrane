import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createSeedContent } from './src/lib/seed.ts';
import type {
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
} from './src/lib/types.ts';

dotenv.config();

interface StoredAdminHash {
  salt: string;
  hash: string;
}

interface StudioStore {
  content: StudioContent;
  inquiries: InquiryItem[];
  adminHash: StoredAdminHash | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path');
}

function ensureStore(): StudioStore {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StudioStore = {
      content: createSeedContent(),
      inquiries: [],
      adminHash: null,
    };
    writeStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    const seed = createSeedContent();
    return {
      content: {
        services: Array.isArray(parsed.content?.services) ? parsed.content.services : seed.services,
        projects: Array.isArray(parsed.content?.projects) ? parsed.content.projects : seed.projects,
        lab: Array.isArray(parsed.content?.lab) ? parsed.content.lab : seed.lab,
        profile: parsed.content?.profile ? { ...seed.profile, ...parsed.content.profile } : seed.profile,
      },
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      adminHash:
        parsed.adminHash &&
        typeof parsed.adminHash.salt === 'string' &&
        typeof parsed.adminHash.hash === 'string'
          ? parsed.adminHash
          : null,
    };
  } catch {
    const fallback: StudioStore = {
      content: createSeedContent(),
      inquiries: [],
      adminHash: null,
    };
    writeStore(fallback);
    return fallback;
  }
}

function writeStore(data: StudioStore): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(DATA_DIR, `studio-store.${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

let store: StudioStore = ensureStore();

// In-memory Bearer session tokens (never stored in localStorage)
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map<string, number>();

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function verifyBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const expiresAt = sessions.get(token);
  if (!expiresAt || Date.now() > expiresAt) {
    sessions.delete(token);
    return null;
  }
  return token;
}

function hashPassword(password: string): StoredAdminHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyScrypt(password: string, stored: StoredAdminHash): boolean {
  const candidate = crypto.scryptSync(password, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyEnvPassword(password: string, envPass: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPass).digest();
  return crypto.timingSafeEqual(a, b);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || store.adminHash !== null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = verifyBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

// Validation helpers
function str(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function nullableStr(value: unknown, maxLen: number): string | null {
  const s = str(value, maxLen);
  return s.length > 0 ? s : null;
}

function isSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function safeUrl(value: unknown, maxLen = 500): string {
  const s = str(value, maxLen);
  return isSafeUrl(s) ? s : '';
}

function sanitizeSlug(value: unknown): string {
  return str(value, 100)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const VALID_SERVICES: ServiceKey[] = ['social', 'ads', 'leads', 'web', 'video', 'ai', 'other'];
const VALID_ICONS: ServiceIconName[] = ['share', 'target', 'magnet', 'monitor', 'clapper', 'sparkles'];
const VALID_LAB_TYPES: LabItemType[] = ['reel', 'video', 'concept'];
const VALID_INQUIRY_STATUS: InquiryStatus[] = ['new', 'contacted', 'archived'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sortByOrder<T extends { order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order - b.order);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (compatible with iframe preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public content endpoints
  app.get('/api/content', (_req, res) => {
    res.json({
      services: sortByOrder(store.content.services),
      projects: sortByOrder(store.content.projects),
      lab: sortByOrder(store.content.lab),
      profile: store.content.profile,
    });
  });

  app.get('/api/projects/:slug', (req, res) => {
    const slug = sanitizeSlug(req.params.slug);
    const ordered = sortByOrder(store.content.projects);
    const idx = ordered.findIndex((p) => p.slug === slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const project = ordered[idx];
    const nextProject = ordered.length > 1 ? ordered[(idx + 1) % ordered.length] : null;
    res.json({ project, nextProject });
  });

  // Public inquiry submission
  app.post('/api/inquiries', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const name = str(body.name, 140);
    const email = str(body.email, 180);
    const company = str(body.company, 160);
    const country = str(body.country, 120);
    const serviceRaw = str(body.service, 60);
    const budget = str(body.budget, 80);
    const message = str(body.message, 4000);
    const extra = str(body.extra, 2000);

    if (!name || !email || !EMAIL_RE.test(email) || !company || !country || !serviceRaw || message.length < 10) {
      res.status(400).json({ error: 'Please fill in all required fields accurately.' });
      return;
    }

    const service = VALID_SERVICES.includes(serviceRaw as ServiceKey) ? serviceRaw : 'other';

    const inquiry: InquiryItem = {
      id: crypto.randomUUID(),
      name,
      email,
      company,
      country,
      service,
      budget,
      message,
      extra,
      status: 'new',
      created_at: new Date().toISOString(),
    };

    store.inquiries = [inquiry, ...store.inquiries].slice(0, 500);
    writeStore(store);

    res.status(201).json({ id: inquiry.id, ok: true });
  });

  // Admin auth endpoints
  app.get('/api/admin/status', (req, res) => {
    const envPass = getEnvAdminPassword();
    res.json({
      configured: isAdminConfigured(),
      envManaged: envPass.length > 0,
      authenticated: verifyBearerToken(req) !== null,
    });
  });

  // One-time bootstrap setup when ADMIN_PASSWORD is unset and no hash exists yet
  app.post('/api/admin/setup', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    store.adminHash = hashPassword(password);
    writeStore(store);
    const token = createSessionToken();
    res.status(201).json({ token, configured: true, authenticated: true });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'Admin password has not been set up yet.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = getEnvAdminPassword();
    const valid = envPass
      ? verifyEnvPassword(password, envPass)
      : store.adminHash
        ? verifyScrypt(password, store.adminHash)
        : false;

    if (!valid) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token, authenticated: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = verifyBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Protected Admin Inquiries
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    res.json({ inquiries: store.inquiries });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    const status = str((req.body as Record<string, unknown>)?.status, 30) as InquiryStatus;
    if (!VALID_INQUIRY_STATUS.includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    const target = store.inquiries.find((i) => i.id === id);
    if (!target) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    target.status = status;
    writeStore(store);
    res.json({ inquiry: target });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    const before = store.inquiries.length;
    store.inquiries = store.inquiries.filter((i) => i.id !== id);
    if (store.inquiries.length === before) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  // Protected Admin Profile
  app.put('/api/admin/profile', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid body' });
      return;
    }
    const updated: SiteProfile = {
      bio_en: str(body.bio_en, 2000),
      bio_ar: str(body.bio_ar, 2000),
      portrait_url: safeUrl(body.portrait_url) || '/src/assets/images/aimrane-portrait.jpg',
      whatsapp_url: safeUrl(body.whatsapp_url),
      linkedin_url: safeUrl(body.linkedin_url),
      x_url: safeUrl(body.x_url),
      instagram_url: safeUrl(body.instagram_url),
      email: str(body.email, 180),
    };
    store.content.profile = updated;
    writeStore(store);
    res.json({ profile: updated });
  });

  // Protected Admin Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const keyRaw = str(body?.key, 40) as ServiceKey;
    const iconRaw = str(body?.icon, 40) as ServiceIconName;
    const item: ServiceItem = {
      id: crypto.randomUUID(),
      key: VALID_SERVICES.includes(keyRaw) ? keyRaw : 'other',
      icon: VALID_ICONS.includes(iconRaw) ? iconRaw : 'sparkles',
      title_en: str(body?.title_en, 160) || 'New Service',
      title_ar: str(body?.title_ar, 160) || 'خدمة جديدة',
      desc_en: str(body?.desc_en, 800),
      desc_ar: str(body?.desc_ar, 800),
      problem_en: str(body?.problem_en, 600),
      problem_ar: str(body?.problem_ar, 600),
      order: Number.isFinite(Number(body?.order)) ? Number(body.order) : store.content.services.length + 1,
    };
    store.content.services = [...store.content.services, item];
    writeStore(store);
    res.status(201).json({ service: item });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    const idx = store.content.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const keyRaw = str(body?.key, 40) as ServiceKey;
    const iconRaw = str(body?.icon, 40) as ServiceIconName;
    const current = store.content.services[idx];
    const updated: ServiceItem = {
      ...current,
      key: VALID_SERVICES.includes(keyRaw) ? keyRaw : current.key,
      icon: VALID_ICONS.includes(iconRaw) ? iconRaw : current.icon,
      title_en: str(body?.title_en, 160) || current.title_en,
      title_ar: str(body?.title_ar, 160) || current.title_ar,
      desc_en: str(body?.desc_en, 800),
      desc_ar: str(body?.desc_ar, 800),
      problem_en: str(body?.problem_en, 600),
      problem_ar: str(body?.problem_ar, 600),
      order: Number.isFinite(Number(body?.order)) ? Number(body.order) : current.order,
    };
    store.content.services[idx] = updated;
    writeStore(store);
    res.json({ service: updated });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    store.content.services = store.content.services.filter((s) => s.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  // Protected Admin Projects CRUD
  function parseProjectPayload(body: Record<string, unknown>, existing?: ProjectItem): ProjectItem {
    const rawLinks = Array.isArray(body.links) ? body.links : [];
    const links = rawLinks
      .slice(0, 12)
      .map((l) => {
        const obj = (l && typeof l === 'object' ? l : {}) as Record<string, unknown>;
        return { label: str(obj.label, 80), url: safeUrl(obj.url) };
      })
      .filter((l) => l.label && l.url);

    const rawResults = Array.isArray(body.results) ? body.results : [];
    const results = rawResults
      .slice(0, 12)
      .map((r) => {
        const obj = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
        return {
          label_en: str(obj.label_en, 120),
          label_ar: str(obj.label_ar, 120),
          value: str(obj.value, 80),
        };
      })
      .filter((r) => (r.label_en || r.label_ar) && r.value);

    const rawEvidence = Array.isArray(body.evidence) ? body.evidence : [];
    const evidence = rawEvidence
      .slice(0, 12)
      .map((ev) => {
        const obj = (ev && typeof ev === 'object' ? ev : {}) as Record<string, unknown>;
        return {
          caption_en: str(obj.caption_en, 180),
          caption_ar: str(obj.caption_ar, 180),
          url: safeUrl(obj.url),
        };
      })
      .filter((ev) => ev.url);

    const rawServices = Array.isArray(body.services) ? body.services : [];
    const services = rawServices.slice(0, 12).map((s) => str(s, 80)).filter(Boolean);

    const slug =
      sanitizeSlug(body.slug) ||
      sanitizeSlug(body.name_en) ||
      existing?.slug ||
      `project-${crypto.randomBytes(3).toString('hex')}`;

    return {
      id: existing?.id || crypto.randomUUID(),
      slug,
      name_en: str(body.name_en, 160) || existing?.name_en || 'Untitled project',
      name_ar: str(body.name_ar, 160) || existing?.name_ar || 'مشروع جديد',
      category_en: str(body.category_en, 160),
      category_ar: str(body.category_ar, 160),
      summary_en: str(body.summary_en, 800),
      summary_ar: str(body.summary_ar, 800),
      role_en: nullableStr(body.role_en, 2000),
      role_ar: nullableStr(body.role_ar, 2000),
      challenge_en: nullableStr(body.challenge_en, 2000),
      challenge_ar: nullableStr(body.challenge_ar, 2000),
      objective_en: nullableStr(body.objective_en, 2000),
      objective_ar: nullableStr(body.objective_ar, 2000),
      strategy_en: nullableStr(body.strategy_en, 2500),
      strategy_ar: nullableStr(body.strategy_ar, 2500),
      execution_en: nullableStr(body.execution_en, 2500),
      execution_ar: nullableStr(body.execution_ar, 2500),
      services,
      links,
      results,
      evidence,
      order: Number.isFinite(Number(body.order))
        ? Number(body.order)
        : existing?.order ?? store.content.projects.length + 1,
    };
  }

  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const project = parseProjectPayload((req.body || {}) as Record<string, unknown>);
    store.content.projects = [...store.content.projects, project];
    writeStore(store);
    res.status(201).json({ project });
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    const idx = store.content.projects.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const updated = parseProjectPayload((req.body || {}) as Record<string, unknown>, store.content.projects[idx]);
    store.content.projects[idx] = updated;
    writeStore(store);
    res.json({ project: updated });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    store.content.projects = store.content.projects.filter((p) => p.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  // Protected Admin Lab CRUD
  app.post('/api/admin/lab', requireAdmin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const typeRaw = str(body.type, 20) as LabItemType;
    const item: LabItem = {
      id: crypto.randomUUID(),
      type: VALID_LAB_TYPES.includes(typeRaw) ? typeRaw : 'concept',
      title_en: str(body.title_en, 160) || 'New Experiment',
      title_ar: str(body.title_ar, 160) || 'تجربة جديدة',
      desc_en: str(body.desc_en, 800),
      desc_ar: str(body.desc_ar, 800),
      url: safeUrl(body.url),
      thumbnail_url: safeUrl(body.thumbnail_url) || undefined,
      order: Number.isFinite(Number(body.order)) ? Number(body.order) : store.content.lab.length + 1,
    };
    store.content.lab = [...store.content.lab, item];
    writeStore(store);
    res.status(201).json({ item });
  });

  app.put('/api/admin/lab/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    const idx = store.content.lab.findIndex((l) => l.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Lab item not found' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const typeRaw = str(body.type, 20) as LabItemType;
    const current = store.content.lab[idx];
    const updated: LabItem = {
      ...current,
      type: VALID_LAB_TYPES.includes(typeRaw) ? typeRaw : current.type,
      title_en: str(body.title_en, 160) || current.title_en,
      title_ar: str(body.title_ar, 160) || current.title_ar,
      desc_en: str(body.desc_en, 800),
      desc_ar: str(body.desc_ar, 800),
      url: safeUrl(body.url),
      thumbnail_url: safeUrl(body.thumbnail_url) || undefined,
      order: Number.isFinite(Number(body.order)) ? Number(body.order) : current.order,
    };
    store.content.lab[idx] = updated;
    writeStore(store);
    res.json({ item: updated });
  });

  app.delete('/api/admin/lab/:id', requireAdmin, (req, res) => {
    const id = str(req.params.id, 100);
    store.content.lab = store.content.lab.filter((l) => l.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  // Reset public content back to original migrated snapshot (keeps inquiries and admin hash)
  app.post('/api/admin/reset', requireAdmin, (_req, res) => {
    store.content = createSeedContent();
    writeStore(store);
    res.json({ content: store.content });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Aimrane Bara Studio running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
