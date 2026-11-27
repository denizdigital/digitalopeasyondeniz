import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { contact, inbox } from './contact.ts';
import { notifyConfigured } from './notify.ts';
import { IMAGE_TYPES, MAX_UPLOAD, inspectImage } from './media.ts';
import {
  addMedia, createPost, createReference, deletePost, deleteRedirect, deleteReference, domainTaken, findPost, findReference, homeSlots,
  listPosts, listRedirects, listReferences, mediaByFile, mediaDir, postSlugTaken, setHomeSlots, slugTaken, store, updatePost, updateReference,
  type Image, type Post, type PostInput, type Reference, type ReferenceInput,
} from './store.ts';
import { MEDIA_IMAGE, SITE_IMAGE, images, parse as parseMarkdown, safeHref } from './markdown.ts';
import {
  decoyHash, endSession, loginBlocked, loginFailed, loginSucceeded, readSession, sameToken, startSession, verifyPassword, type Session,
} from './auth.ts';

type Res = ServerResponse;
const json = (res: Res, code: number, value: unknown, extra: Record<string, string> = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(JSON.stringify(value));
};
class HttpError extends Error { code: number; constructor(code: number, message: string) { super(message); this.code = code; } }

async function body(req: IncomingMessage, limit: number) {
  const chunks: Buffer[] = []; let size = 0;
  for await (const chunk of req) {
    const data = Buffer.from(chunk); size += data.length;
    if (size > limit) throw new HttpError(413, 'İstek çok büyük.');
    chunks.push(data);
  }
  return Buffer.concat(chunks);
}
async function readJson(req: IncomingMessage, limit = 256 * 1024) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'JSON gerekli.');
  try { return JSON.parse((await body(req, limit)).toString('utf8')) as unknown; }
  catch (error) { if (error instanceof HttpError) throw error; throw new HttpError(400, 'Geçersiz JSON.'); }
}

// Requests that change state must come from this origin. Browsers always send Origin on POST/PUT/DELETE fetches.
function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin;
  if (!origin) return req.headers['sec-fetch-site'] === 'same-origin';
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
function guard(req: IncomingMessage, write: boolean): Session {
  const session = readSession(req);
  if (!session) throw new HttpError(401, 'Oturum gerekli.');
  if (write) {
    if (!sameOrigin(req)) throw new HttpError(403, 'Geçersiz kaynak.');
    const token = String(req.headers['x-csrf-token'] ?? '');
    if (!token || !sameToken(token, session.csrf)) throw new HttpError(403, 'Geçersiz güvenlik belirteci.');
  }
  return session;
}

// ---------- input validation ----------
const clean = (value: unknown, max: number, field: string, required = true) => {
  if (value === undefined || value === null || value === '') { if (required) throw new HttpError(422, `${field} gerekli.`); return ''; }
  if (typeof value !== 'string') throw new HttpError(422, `${field} metin olmalı.`);
  // Control characters other than line breaks and tabs are dropped.
  const text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (required && !text) throw new HttpError(422, `${field} gerekli.`);
  if (text.length > max) throw new HttpError(422, `${field} en fazla ${max} karakter olabilir.`);
  return text;
};
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function image(value: unknown, field: string, required: boolean, altRequired = true): Image | null {
  if (value === null || value === undefined) { if (required) throw new HttpError(422, `${field} gerekli.`); return null; }
  if (typeof value !== 'object' || Array.isArray(value)) throw new HttpError(422, `${field} geçersiz.`);
  const v = value as Record<string, unknown>;
  const url = clean(v.url, 200, field);
  if (!MEDIA_IMAGE.test(url) && !SITE_IMAGE.test(url)) throw new HttpError(422, `${field} adresi kabul edilmiyor.`);
  if (MEDIA_IMAGE.test(url) && !mediaByFile(url.slice(7))) throw new HttpError(422, `${field} yüklenen dosyalar arasında yok.`);
  return { url, alt: clean(v.alt, 200, `${field} alternatif metni`, altRequired) };
}
// A bare host name (no scheme or path), stored lower-case so the duplicate check is reliable.
function domain(value: unknown) {
  const text = clean(value, 120, 'Alan adı', false).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  if (!text) return null;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(text)) throw new HttpError(422, 'Alan adı geçersiz (ör. ornek.com).');
  return text;
}
const CATEGORIES = ['meta', 'ads', 'software', 'drone', 'creative', 'seo', 'commerce', 'automation', 'brand', 'other'];
export function validateReference(raw: unknown): ReferenceInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new HttpError(422, 'Geçersiz kayıt.');
  const v = raw as Record<string, unknown>;
  const status = v.status === 'published' ? 'published' : v.status === 'draft' ? 'draft' : null;
  if (!status) throw new HttpError(422, 'Durum taslak veya yayında olmalı.');
  const slug = clean(v.slug, 80, 'Adres (slug)');
  if (!SLUG.test(slug)) throw new HttpError(422, 'Adres yalnızca küçük harf, rakam ve tire içerebilir.');
  const category = clean(v.category, 20, 'Hizmet');
  if (!CATEGORIES.includes(category)) throw new HttpError(422, 'Hizmet listeden seçilmeli.');
  if (!Array.isArray(v.sections) || v.sections.length > 12) throw new HttpError(422, 'Detay bölümleri en fazla 12 olabilir.');
  const sections = v.sections.map((s, i) => {
    const x = (s ?? {}) as Record<string, unknown>;
    return { heading: clean(x.heading, 120, `${i + 1}. bölüm başlığı`), body: clean(x.body, 4000, `${i + 1}. bölüm metni`) };
  });
  if (!Array.isArray(v.disciplines) || v.disciplines.length > 8) throw new HttpError(422, 'En fazla 8 disiplin etiketi eklenebilir.');
  const disciplines = [...new Set(v.disciplines.map(d => clean(d, 40, 'Disiplin')))];
  if (!Array.isArray(v.gallery) || v.gallery.length > 24) throw new HttpError(422, 'Galeri en fazla 24 görsel içerebilir.');
  const gallery = v.gallery.map((g, i) => image(g, `${i + 1}. galeri görseli`, true)!);
  let preview: ReferenceInput['preview'] = null;
  if (v.preview) {
    const p = v.preview as Record<string, unknown>;
    const href = clean(p.href, 200, 'Bağlantı adresi', false);
    if (href) {
      // Internal paths only, or a plain https address; no protocol-relative or script URLs.
      if (!safeHref(href)) throw new HttpError(422, 'Bağlantı / ile başlamalı veya https:// adresi olmalı.');
      preview = { href, label: clean(p.label, 40, 'Bağlantı metni') };
    }
  }
  const input: ReferenceInput = {
    title: clean(v.title, 120, 'Başlık'), slug, category, kind: clean(v.kind, 80, 'Proje türü', false),
    summary: clean(v.summary, 400, 'Kısa açıklama', status === 'published'), sections, disciplines,
    cover: image(v.cover, 'Kapak görseli', status === 'published'), logo: image(v.logo, 'Logo', false), gallery, preview, status,
    domain: domain(v.domain), stage: v.stage === 'in_progress' ? 'in_progress' : 'completed', visualNote: clean(v.visualNote, 400, 'Görsel notu', false),
  };
  if (status === 'published' && !sections.length) throw new HttpError(422, 'Yayındaki projenin en az bir detay bölümü olmalı.');
  return input;
}

// Public shape: no internal ids or timestamps beyond the publish date.
const publicCard = (r: Reference) => ({ slug: r.slug, title: r.title, category: r.category, kind: r.kind, summary: r.summary, disciplines: r.disciplines, cover: r.cover, logo: r.logo, stage: r.stage, publishedAt: r.publishedAt });
const publicDetail = (r: Reference) => ({ ...publicCard(r), sections: r.sections, gallery: r.gallery, preview: r.preview });

function publishedHome() {
  return homeSlots().map(id => {
    const r = id ? findReference({ id }) : null;
    return r && r.status === 'published' ? publicCard(r) : null;
  });
}

// ---------- blog ----------
const SERVICE_IDS = ['', 'meta', 'ads', 'software', 'drone', 'creative', 'seo', 'commerce', 'automation', 'brand'];
const list = (value: unknown, max: number, field: string) => {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > max) throw new HttpError(422, `${field} en fazla ${max} öğe olabilir.`);
  return value as unknown[];
};
export function validatePost(raw: unknown): PostInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new HttpError(422, 'Geçersiz kayıt.');
  const v = raw as Record<string, unknown>;
  const status = v.status === 'published' ? 'published' : v.status === 'draft' ? 'draft' : null;
  if (!status) throw new HttpError(422, 'Durum taslak veya yayında olmalı.');
  const live = status === 'published';
  const slug = clean(v.slug, 80, 'Adres (slug)');
  if (!SLUG.test(slug)) throw new HttpError(422, 'Adres yalnızca küçük harf, rakam ve tire içerebilir.');
  const body = clean(v.body, 60000, 'İçerik', live);
  for (const url of images(body)) {
    if (!MEDIA_IMAGE.test(url) && !SITE_IMAGE.test(url)) throw new HttpError(422, `İçerikteki görsel adresi kabul edilmiyor: ${url.slice(0, 60)}`);
    if (MEDIA_IMAGE.test(url) && !mediaByFile(url.slice(7))) throw new HttpError(422, 'İçerikteki bir görsel yüklenen dosyalar arasında yok.');
  }
  if (live && !parseMarkdown(body).length) throw new HttpError(422, 'Yayındaki yazının içeriği boş olamaz.');
  const date = clean(v.date, 10, 'Yayın tarihi', false);
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) throw new HttpError(422, 'Tarih YYYY-AA-GG biçiminde olmalı.');
  const service = clean(v.service, 20, 'İlgili hizmet', false);
  if (!SERVICE_IDS.includes(service)) throw new HttpError(422, 'İlgili hizmet listeden seçilmeli.');
  const tags = [...new Set(list(v.tags, 8, 'Etiketler').map(t => clean(t, 40, 'Etiket')))];
  const sources = list(v.sources, 12, 'Kaynaklar').map((s, i) => {
    const x = (s ?? {}) as Record<string, unknown>;
    const url = clean(x.url, 300, `${i + 1}. kaynak adresi`);
    let https = false;
    try { https = new URL(url).protocol === 'https:'; } catch { https = false; }
    if (!https) throw new HttpError(422, `${i + 1}. kaynak https:// ile başlamalı.`);
    return { label: clean(x.label, 160, `${i + 1}. kaynak adı`), url };
  });
  return {
    title: clean(v.title, 160, 'Başlık'), slug, summary: clean(v.summary, 400, 'Kısa özet', live), body,
    cover: image(v.cover, 'Kapak görseli', live, false), category: clean(v.category, 60, 'Kategori', live), tags, service,
    author: clean(v.author, 80, 'Yazar', false), date: date || null, sources,
    seoTitle: clean(v.seoTitle, 70, 'SEO başlığı', false), seoDescription: clean(v.seoDescription, 170, 'SEO açıklaması', false), status,
  };
}
const postCard = (p: Post) => ({ slug: p.slug, title: p.title, summary: p.summary, cover: p.cover, category: p.category, tags: p.tags, service: p.service, date: p.date ?? p.publishedAt?.slice(0, 10) ?? null });
const postDetail = (p: Post) => ({ ...postCard(p), body: p.body, author: p.author, sources: p.sources, seoTitle: p.seoTitle, seoDescription: p.seoDescription, updated: p.updated.slice(0, 10) });

async function admin(req: IncomingMessage, res: Res, path: string) {
  const method = req.method ?? 'GET';
  if (path === '/api/admin/login' && method === 'POST') {
    if (!sameOrigin(req)) throw new HttpError(403, 'Geçersiz kaynak.');
    const v = (await readJson(req, 4096)) as Record<string, unknown>;
    const username = typeof v?.username === 'string' ? v.username.trim().toLowerCase().slice(0, 64) : '';
    const password = typeof v?.password === 'string' ? v.password.slice(0, 256) : '';
    // Behind a reverse proxy (DDO_TRUST_PROXY=1) the client address is the first X-Forwarded-For entry.
    const forwarded = process.env.DDO_TRUST_PROXY === '1' ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() : '';
    const keys = ['ip:' + (forwarded || req.socket.remoteAddress || 'local'), 'user:' + username];
    if (loginBlocked(keys)) throw new HttpError(429, 'Çok fazla deneme. 15 dakika sonra yeniden deneyin.');
    const row = store().prepare('SELECT id, hash FROM admins WHERE username = ?').get(username) as { id: number; hash: string } | undefined;
    const ok = await verifyPassword(password, row?.hash ?? await decoyHash()) && Boolean(row);
    if (!ok) { loginFailed(keys); throw new HttpError(401, 'Kullanıcı adı veya parola hatalı.'); }
    loginSucceeded(keys.slice(0, 1));
    const session = startSession(res, row!.id);
    return json(res, 200, { username, csrf: session.csrf, expires: session.expires });
  }
  if (path === '/api/admin/logout' && method === 'POST') {
    if (!sameOrigin(req)) throw new HttpError(403, 'Geçersiz kaynak.');
    endSession(req, res);
    return json(res, 200, { ok: true });
  }
  if (path === '/api/admin/session' && method === 'GET') {
    const session = readSession(req);
    if (!session) return json(res, 401, { error: 'Oturum yok.' });
    return json(res, 200, { username: session.username, csrf: session.csrf, expires: session.expires });
  }

  const write = method !== 'GET';
  guard(req, write);
  if (path === '/api/admin/references' && method === 'GET') return json(res, 200, { references: listReferences(false), slots: homeSlots() });
  if (path === '/api/admin/references' && method === 'POST') {
    const input = validateReference(await readJson(req));
    if (slugTaken(input.slug)) throw new HttpError(409, 'Bu adres (slug) başka bir projede kullanılıyor.');
    if (domainTaken(input.domain)) throw new HttpError(409, 'Bu alan adıyla kayıtlı bir proje zaten var.');
    return json(res, 201, createReference(input));
  }
  const one = path.match(/^\/api\/admin\/references\/([0-9a-f-]{36})$/);
  if (one && method === 'PUT') {
    const input = validateReference(await readJson(req));
    if (slugTaken(input.slug, one[1])) throw new HttpError(409, 'Bu adres (slug) başka bir projede kullanılıyor.');
    if (domainTaken(input.domain, one[1])) throw new HttpError(409, 'Bu alan adıyla kayıtlı bir proje zaten var.');
    const updated = updateReference(one[1], input);
    if (!updated) throw new HttpError(404, 'Proje bulunamadı.');
    return json(res, 200, updated);
  }
  if (one && method === 'DELETE') {
    if (!deleteReference(one[1])) throw new HttpError(404, 'Proje bulunamadı.');
    return json(res, 200, { ok: true, slots: homeSlots() });
  }
  if (path === '/api/admin/home-slots' && method === 'PUT') {
    const v = (await readJson(req, 4096)) as { slots?: unknown };
    if (!Array.isArray(v?.slots) || v.slots.length !== 3) throw new HttpError(422, 'Üç alan gönderilmeli.');
    const ids = v.slots.map(id => (typeof id === 'string' && id ? id : null));
    const chosen = ids.filter(Boolean);
    if (new Set(chosen).size !== chosen.length) throw new HttpError(422, 'Aynı proje birden fazla alanda seçilemez.');
    for (const id of chosen) {
      const r = findReference({ id: id! });
      if (!r) throw new HttpError(422, 'Seçilen proje bulunamadı.');
      if (r.status !== 'published') throw new HttpError(422, `“${r.title}” taslakta; ana sayfaya yalnızca yayındaki projeler seçilebilir.`);
    }
    setHomeSlots(ids);
    return json(res, 200, { slots: homeSlots() });
  }
  if (path === '/api/admin/media' && method === 'POST') {
    const type = String(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    if (!Object.hasOwn(IMAGE_TYPES, type)) throw new HttpError(415, 'Yalnızca JPEG, PNG veya WebP yüklenebilir.');
    const declared = Number(req.headers['content-length'] ?? 0);
    if (declared > MAX_UPLOAD) throw new HttpError(413, 'Dosya 8 MB sınırını aşıyor.');
    const bytes = await body(req, MAX_UPLOAD);
    const info = inspectImage(type, bytes);
    if ('error' in info) throw new HttpError(422, info.error!);
    const id = randomUUID(), file = `${id}.${IMAGE_TYPES[info.type]}`;
    const temp = join(mediaDir, `.${id}.part`);
    await writeFile(temp, bytes, { mode: 0o600, flag: 'wx' });
    await rename(temp, join(mediaDir, file));
    addMedia({ id, file, mime: info.type, size: bytes.length, width: info.width, height: info.height });
    return json(res, 201, { url: '/media/' + file, width: info.width, height: info.height });
  }
  if (path === '/api/admin/posts' && method === 'GET') return json(res, 200, { posts: listPosts(false), redirects: listRedirects() });
  if (path === '/api/admin/posts' && method === 'POST') {
    const input = validatePost(await readJson(req, 512 * 1024));
    if (postSlugTaken(input.slug)) throw new HttpError(409, 'Bu adres (slug) başka bir yazıda kullanılıyor.');
    return json(res, 201, createPost(input));
  }
  const post = path.match(/^\/api\/admin\/posts\/([0-9a-f-]{36})$/);
  if (post && method === 'PUT') {
    const input = validatePost(await readJson(req, 512 * 1024));
    if (postSlugTaken(input.slug, post[1])) throw new HttpError(409, 'Bu adres (slug) başka bir yazıda kullanılıyor.');
    const updated = updatePost(post[1], input);
    if (!updated) throw new HttpError(404, 'Yazı bulunamadı.');
    return json(res, 200, updated);
  }
  if (post && method === 'DELETE') {
    if (!deletePost(post[1])) throw new HttpError(404, 'Yazı bulunamadı.');
    return json(res, 200, { ok: true });
  }
  if (path === '/api/admin/redirects' && method === 'DELETE') {
    const v = (await readJson(req, 4096)) as { from?: unknown };
    if (typeof v?.from !== 'string' || !deleteRedirect(v.from)) throw new HttpError(404, 'Yönlendirme bulunamadı.');
    return json(res, 200, { redirects: listRedirects() });
  }
  if (path === '/api/admin/requests' && method === 'GET') {
    // Project requests from the contact form, newest first; read-only.
    let lines: string[] = [];
    try { lines = (await readFile(join(inbox, 'proje-talepleri.ndjson'), 'utf8')).trim().split('\n').filter(Boolean); } catch { lines = []; }
    const items = lines.slice(-200).reverse().flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
    let notes: string[] = [];
    try { notes = (await readFile(join(inbox, 'bildirimler.ndjson'), 'utf8')).trim().split(String.fromCharCode(10)).filter(Boolean); } catch { notes = []; }
    const status = new Map(notes.flatMap(line => { try { const n = JSON.parse(line); return [[n.reference, n.notified] as const]; } catch { return []; } }));
    return json(res, 200, { requests: items.map(r => ({ ...r, notified: status.get(r.reference) ?? null })), notifications: notifyConfigured() });
  }
  throw new HttpError(404, 'Bulunamadı.');
}

// Returns true when the request was answered here.
export async function handleApi(req: IncomingMessage, res: Res): Promise<boolean> {
  const url = new URL(req.url || '/', 'http://localhost');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  try {
    if (path === '/api/proje-talebi') { await contact(req, res); return true; }
    if (path.startsWith('/media/')) { await serveMedia(req, res, path.slice(7)); return true; }
    if (!path.startsWith('/api/')) return false;
    if (path.startsWith('/api/admin/')) { await admin(req, res, path); return true; }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Yalnızca okuma.');
    if (path === '/api/references') { json(res, 200, { references: listReferences(true).map(publicCard) }); return true; }
    if (path === '/api/home-references') { json(res, 200, { slots: publishedHome() }); return true; }
    if (path === '/api/posts') { json(res, 200, { posts: listPosts(true).map(postCard) }); return true; }
    const article = path.match(/^\/api\/posts\/([a-z0-9-]{1,80})$/);
    if (article) {
      const p = findPost({ slug: article[1] });
      if (!p || p.status !== 'published') throw new HttpError(404, 'Yazı bulunamadı.');
      json(res, 200, postDetail(p)); return true;
    }
    const one = path.match(/^\/api\/references\/([a-z0-9-]{1,80})$/);
    if (one) {
      const r = findReference({ slug: one[1] });
      if (!r || r.status !== 'published') throw new HttpError(404, 'Proje bulunamadı.');
      json(res, 200, publicDetail(r)); return true;
    }
    throw new HttpError(404, 'Bulunamadı.');
  } catch (error) {
    if (res.headersSent) { res.end(); return true; }
    if (error instanceof HttpError) json(res, error.code, { error: error.message });
    else { console.error('API hatası:', error instanceof Error ? error.message : 'bilinmiyor'); json(res, 500, { error: 'Sunucu hatası.' }); }
    return true;
  }
}

async function serveMedia(req: IncomingMessage, res: Res, file: string) {
  if (!/^[0-9a-f-]{36}\.(webp|png|jpg)$/.test(file) || !mediaByFile(file)) throw new HttpError(404, 'Bulunamadı.');
  const target = join(mediaDir, file);
  const info = await stat(target).catch(() => null);
  if (!info?.isFile()) throw new HttpError(404, 'Bulunamadı.');
  const type = file.endsWith('.png') ? 'image/png' : file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp';
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size, 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox", 'Cache-Control': 'public, max-age=31536000, immutable' });
  res.end(req.method === 'HEAD' ? undefined : await readFile(target));
}

// Published slugs, for the server's 404 decision and the sitemap.
export const publishedSlugs = () => listReferences(true).map(r => r.slug);