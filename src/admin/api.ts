// Panel requests. The session lives in an HttpOnly cookie the page cannot read; writes also carry the per-session
// CSRF token the server returned at sign-in. A 401 anywhere sends the panel back to the sign-in form.
export type Image = { url: string; alt: string };
export type Section = { heading: string; body: string };
export type Reference = {
  id: string; slug: string; title: string; category: string; kind: string; summary: string; sections: Section[]; disciplines: string[];
  cover: Image | null; logo: Image | null; gallery: Image[]; preview: { label: string; href: string } | null;
  status: 'draft' | 'published'; domain: string | null; stage: 'completed' | 'in_progress'; visualNote: string;
  created: string; updated: string; publishedAt: string | null;
};
export type Post = {
  id: string; slug: string; title: string; summary: string; body: string; cover: Image | null; category: string; tags: string[]; service: string;
  author: string; date: string | null; sources: { label: string; url: string }[]; seoTitle: string; seoDescription: string;
  status: 'draft' | 'published'; created: string; updated: string; publishedAt: string | null;
};
export type PostDraft = Omit<Post, 'id' | 'created' | 'updated' | 'publishedAt'>;
export type Redirect = { from: string; to: string; created: string };
export type Draft = Omit<Reference, 'id' | 'created' | 'updated' | 'publishedAt'>;
export type Session = { username: string; csrf: string; expires: number };
export type ProjectRequest = { reference: string; date: string; business: string; service: string; name: string; email: string; message: string; notified?: 'sent' | 'failed' | null };

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
let csrf = '';
export const setCsrf = (token: string) => { csrf = token; };
let onExpired = () => {};
export const whenExpired = (fn: () => void) => { onExpired = fn; };

export async function call<T>(method: string, url: string, body?: unknown, raw?: { data: Blob; type: string }): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (method !== 'GET') headers['X-CSRF-Token'] = csrf;
  if (raw) headers['Content-Type'] = raw.type; else if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response: Response;
  try { response = await fetch(url, { method, headers, credentials: 'same-origin', body: raw ? raw.data : body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new ApiError(0, 'Sunucuya ulaşılamadı. Bağlantıyı kontrol edin.'); }
  const data = response.headers.get('content-type')?.includes('json') ? await response.json() : {};
  if (response.status === 401 && !url.endsWith('/login') && !url.endsWith('/session')) onExpired();
  if (!response.ok) throw new ApiError(response.status, (data as { error?: string }).error ?? 'İşlem tamamlanamadı.');
  return data as T;
}

export const MAX_UPLOAD = 8 * 1024 * 1024;
export async function upload(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new ApiError(415, `${file.name}: yalnızca JPEG, PNG veya WebP yüklenebilir.`);
  if (file.size > MAX_UPLOAD) throw new ApiError(413, `${file.name}: dosya 8 MB sınırını aşıyor.`);
  return call<{ url: string; width: number; height: number }>('POST', '/api/admin/media', undefined, { data: file, type: file.type });
}
