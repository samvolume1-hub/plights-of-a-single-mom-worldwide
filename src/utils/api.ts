import type {
  AuthStatusPayload,
  CampaignSong,
  EnquiryStatus,
  EnquirySubmission,
  GalleryItem,
  MediaSlot,
  MediaSlotId,
  PublicSitePayload,
  SiteContent,
} from '../types';

// Session token lives strictly in JS memory — never localStorage or sessionStorage
let adminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.toLowerCase().includes('application/json');
  const data = isJson ? ((await res.json().catch(() => null)) as (T & { error?: string }) | null) : null;
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!isJson || data === null) {
    throw new Error(
      'Backend API did not return JSON. Ensure the API server is running or configure Supabase.',
    );
  }
  return data;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  return headers;
}

export async function fetchPublicSite(): Promise<PublicSitePayload> {
  const res = await fetch('/api/site', { cache: 'no-store' });
  return parseJson<PublicSitePayload>(res);
}

export async function submitEnquiry(payload: {
  fullName: string;
  email: string;
  country: string;
  organisation: string;
  interest: string;
  message: string;
  consent: boolean;
}): Promise<{ ok: boolean; referenceId: string; notificationSent: boolean; createdAt: string }> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchAuthStatus(): Promise<AuthStatusPayload> {
  const res = await fetch('/api/auth/status', {
    headers: authHeaders(),
    cache: 'no-store',
  });
  return parseJson<AuthStatusPayload>(res);
}

export async function setupAdminPassword(password: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<{ token: string; authenticated: boolean }>(res);
  setAdminToken(data.token);
  return data;
}

export async function loginAdmin(password: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<{ token: string; authenticated: boolean }>(res);
  setAdminToken(data.token);
  return data;
}

export async function logoutAdmin(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: authHeaders(),
  }).catch(() => {});
  setAdminToken(null);
}

export async function uploadMediaSlotFile(slotId: MediaSlotId, file: File): Promise<{ slot: MediaSlot }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`/api/admin/media-slots/${slotId}/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  return parseJson(res);
}

export async function updateMediaSlotMeta(
  slotId: MediaSlotId,
  payload: Partial<Pick<MediaSlot, 'title' | 'caption' | 'alt' | 'focalX' | 'focalY' | 'zoom'>>,
): Promise<{ slot: MediaSlot }> {
  const res = await fetch(`/api/admin/media-slots/${slotId}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function resetMediaSlot(slotId: MediaSlotId): Promise<{ slot: MediaSlot }> {
  const res = await fetch(`/api/admin/media-slots/${slotId}/reset`, {
    method: 'POST',
    headers: authHeaders(),
  });
  return parseJson(res);
}

export async function uploadGalleryFiles(
  files: File[],
  meta?: { title?: string; caption?: string; alt?: string },
): Promise<{ added: GalleryItem[]; gallery: GalleryItem[] }> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  if (meta?.title) formData.append('title', meta.title);
  if (meta?.caption) formData.append('caption', meta.caption);
  if (meta?.alt) formData.append('alt', meta.alt);
  const res = await fetch('/api/admin/gallery/upload', {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  return parseJson(res);
}

export async function replaceGalleryFile(id: string, file: File): Promise<{ item: GalleryItem; gallery: GalleryItem[] }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}/replace`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  return parseJson(res);
}

export async function updateGalleryMeta(
  id: string,
  payload: Partial<Pick<GalleryItem, 'title' | 'caption' | 'alt' | 'focalX' | 'focalY' | 'zoom'>>,
): Promise<{ item: GalleryItem; gallery: GalleryItem[] }> {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function reorderGalleryItems(orderedIds: string[]): Promise<{ gallery: GalleryItem[] }> {
  const res = await fetch('/api/admin/gallery/reorder', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ orderedIds }),
  });
  return parseJson(res);
}

export async function deleteGalleryItem(id: string): Promise<{ gallery: GalleryItem[] }> {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return parseJson(res);
}

export async function updateCampaignSong(
  payload: Partial<Pick<CampaignSong, 'title' | 'artist' | 'subtitle' | 'tagline' | 'lyrics'>>,
): Promise<{ song: CampaignSong }> {
  const res = await fetch('/api/admin/song', {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function uploadSongAudio(file: File): Promise<{ song: CampaignSong }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/admin/song/audio', {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  return parseJson(res);
}

export async function deleteSongAudio(): Promise<{ song: CampaignSong }> {
  const res = await fetch('/api/admin/song/audio', {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return parseJson(res);
}

export async function updateSiteContent(payload: Partial<SiteContent>): Promise<{ content: SiteContent }> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchEnquiries(): Promise<{ enquiries: EnquirySubmission[] }> {
  const res = await fetch('/api/admin/enquiries', {
    headers: authHeaders(),
    cache: 'no-store',
  });
  return parseJson(res);
}

export async function updateEnquiry(
  id: string,
  payload: { status?: EnquiryStatus; notes?: string },
): Promise<{ enquiry: EnquirySubmission }> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteEnquiry(id: string): Promise<void> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  await parseJson(res);
}

export async function changeAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await parseJson<{ ok: boolean; token?: string }>(res);
  if (data.token) {
    setAdminToken(data.token);
  }
}
