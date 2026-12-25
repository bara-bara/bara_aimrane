import type {
  AdminStatus,
  InquiryItem,
  InquiryStatus,
  LabItem,
  ProjectItem,
  ServiceItem,
  SiteProfile,
  StudioContent,
} from './types';

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const errMessage =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(errMessage);
  }
  return data as T;
}

function authHeaders(token: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  getContent: () => requestJson<StudioContent>('/api/content'),

  getProject: (slug: string) =>
    requestJson<{ project: ProjectItem; nextProject: ProjectItem | null }>(
      `/api/projects/${encodeURIComponent(slug)}`,
    ),

  submitInquiry: (payload: {
    name: string;
    email: string;
    company: string;
    country: string;
    service: string;
    budget: string;
    message: string;
    extra: string;
  }) =>
    requestJson<{ id: string; ok: boolean }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin auth
  adminStatus: (token: string | null) =>
    requestJson<AdminStatus>('/api/admin/status', { headers: authHeaders(token) }),

  adminSetup: (password: string) =>
    requestJson<{ token: string; configured: boolean; authenticated: boolean }>('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  adminLogin: (password: string) =>
    requestJson<{ token: string; authenticated: boolean }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  adminLogout: (token: string) =>
    requestJson<{ ok: boolean }>('/api/admin/logout', {
      method: 'POST',
      headers: authHeaders(token),
    }),

  // Admin inquiries
  getInquiries: (token: string) =>
    requestJson<{ inquiries: InquiryItem[] }>('/api/admin/inquiries', { headers: authHeaders(token) }),

  updateInquiryStatus: (token: string, id: string, status: InquiryStatus) =>
    requestJson<{ inquiry: InquiryItem }>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    }),

  deleteInquiry: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin profile
  updateProfile: (token: string, profile: SiteProfile) =>
    requestJson<{ profile: SiteProfile }>('/api/admin/profile', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(profile),
    }),

  // Admin services
  createService: (token: string, service: Omit<ServiceItem, 'id'>) =>
    requestJson<{ service: ServiceItem }>('/api/admin/services', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(service),
    }),

  updateService: (token: string, id: string, service: Partial<ServiceItem>) =>
    requestJson<{ service: ServiceItem }>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(service),
    }),

  deleteService: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin projects
  createProject: (token: string, project: Omit<ProjectItem, 'id'>) =>
    requestJson<{ project: ProjectItem }>('/api/admin/projects', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(project),
    }),

  updateProject: (token: string, id: string, project: Partial<ProjectItem>) =>
    requestJson<{ project: ProjectItem }>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(project),
    }),

  deleteProject: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin lab
  createLabItem: (token: string, item: Omit<LabItem, 'id'>) =>
    requestJson<{ item: LabItem }>('/api/admin/lab', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(item),
    }),

  updateLabItem: (token: string, id: string, item: Partial<LabItem>) =>
    requestJson<{ item: LabItem }>(`/api/admin/lab/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(item),
    }),

  deleteLabItem: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/lab/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  resetContent: (token: string) =>
    requestJson<{ content: StudioContent }>('/api/admin/reset', {
      method: 'POST',
      headers: authHeaders(token),
    }),
};
