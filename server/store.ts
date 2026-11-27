import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { SEED_REFERENCES, SEED_REFERENCES_2 } from './seed.ts';
import { SEED_POSTS } from './seed-posts.ts';

// Persistent data lives outside the build output so a redeploy never replaces it.
// Production points DDO_DATA_DIR at a mounted disk; the default suits a local preview.
export const dataDir = resolve(process.env.DDO_DATA_DIR || join(process.env.LOCALAPPDATA || homedir(), 'DDO', 'data'));
export const mediaDir = join(dataDir, 'media');

export type Image = { url: string; alt: string };
export type Section = { heading: string; body: string };
export type Reference = {
  id: string; slug: string; title: string; category: string; kind: string; summary: string;
  sections: Section[]; disciplines: string[]; cover: Image | null; logo: Image | null; gallery: Image[];
  preview: { label: string; href: string } | null; status: 'draft' | 'published';
  // The client's domain (duplicate check), whether the work is finished, and a panel-only note on what the visuals are.
  domain: string | null; stage: 'completed' | 'in_progress'; visualNote: string;
  created: string; updated: string; publishedAt: string | null;
};
type Row = Record<string, string | number | null>;

let db: DatabaseSync | null = null;
export function store() {
  if (db) return db;
  mkdirSync(mediaDir, { recursive: true, mode: 0o700 });
  db = new DatabaseSync(join(dataDir, 'ddo.sqlite'));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      csrf TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS refs(id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL, kind TEXT NOT NULL,
      summary TEXT NOT NULL, sections TEXT NOT NULL, disciplines TEXT NOT NULL, cover TEXT, logo TEXT, gallery TEXT NOT NULL, preview TEXT,
      status TEXT NOT NULL CHECK(status IN ('draft','published')), created TEXT NOT NULL, updated TEXT NOT NULL, published_at TEXT);
    CREATE TABLE IF NOT EXISTS home_slots(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 2), ref_id TEXT UNIQUE REFERENCES refs(id) ON DELETE SET NULL);
    CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, file TEXT UNIQUE NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
      width INTEGER NOT NULL, height INTEGER NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
  // The first start imports DDO's existing projects once; afterwards the panel owns the data, deletions included.
  if (!db.prepare(`SELECT 1 FROM meta WHERE key='seeded'`).get()) {
    const now = new Date().toISOString();
    db.exec('BEGIN');
    try {
      SEED_REFERENCES.forEach((r, i) => {
        const id = randomUUID();
        insert({ ...r, id, created: now, updated: now, publishedAt: now }, false);
        db!.prepare('INSERT OR REPLACE INTO home_slots(slot, ref_id) VALUES(?, ?)').run(i, id);
      });
      db.prepare(`INSERT INTO meta(key,value) VALUES('seeded', ?)`).run(now);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  migrate(db);
  return db;
}

// ---------- schema migrations ----------
// Each step runs once, inside a transaction, after a copy of the database is written to DDO_DATA_DIR/backups.
// Restoring a backup: stop the server, replace ddo.sqlite with the copy (delete ddo.sqlite-wal and -shm), start again.
export const SCHEMA = 2;
export const backupDir = () => join(dataDir, 'backups');
const metaValue = (d: DatabaseSync, key: string) => (d.prepare('SELECT value FROM meta WHERE key=?').get(key) as { value: string } | undefined)?.value;
export function backup(label: string, d: DatabaseSync = store()) {
  mkdirSync(backupDir(), { recursive: true, mode: 0o700 });
  const file = join(backupDir(), `ddo-${label}-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`);
  if (!existsSync(file)) d.exec(`VACUUM INTO '${file.replaceAll("'", "''")}'`);
  return file;
}
function migrate(d: DatabaseSync) {
  const version = Number(metaValue(d, 'schema') ?? 1);
  if (version >= SCHEMA) return;
  backup(`schema${version}`, d);
  d.exec('BEGIN');
  try {
    if (version < 2) {
      d.exec(`ALTER TABLE refs ADD COLUMN domain TEXT;
        ALTER TABLE refs ADD COLUMN stage TEXT NOT NULL DEFAULT 'completed' CHECK(stage IN ('completed','in_progress'));
        ALTER TABLE refs ADD COLUMN visual_note TEXT NOT NULL DEFAULT '';
        CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL,
          cover TEXT, category TEXT NOT NULL, tags TEXT NOT NULL, service TEXT NOT NULL, author TEXT NOT NULL, date TEXT, sources TEXT NOT NULL,
          seo_title TEXT NOT NULL, seo_description TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published')),
          created TEXT NOT NULL, updated TEXT NOT NULL, published_at TEXT);
        CREATE TABLE IF NOT EXISTS redirects(from_path TEXT PRIMARY KEY, to_path TEXT NOT NULL, created TEXT NOT NULL);`);
      const now = new Date().toISOString();
      // Client projects: skipped when the slug or the domain already exists, so a hand-made entry is never duplicated.
      const ids: Record<string, string> = {};
      for (const r of SEED_REFERENCES_2) {
        const found = d.prepare('SELECT id FROM refs WHERE slug=? OR (domain IS NOT NULL AND domain=?)').get(r.slug, r.domain ?? '') as { id: string } | undefined;
        if (found) { ids[r.slug] = found.id; continue; }
        const id = randomUUID();
        insert({ ...r, id, created: now, updated: now, publishedAt: r.status === 'published' ? now : null });
        ids[r.slug] = id;
      }
      // Home page: the three finished web projects the owner named.
      d.prepare('DELETE FROM home_slots').run();
      ['nobetci-kepenk', 'lumo-puppies', 'gokirmak-insaat'].forEach((slug, slot) =>
        d.prepare('INSERT INTO home_slots(slot, ref_id) VALUES(?, ?)').run(slot, ids[slug] ?? null));
      for (const p of SEED_POSTS) {
        if (d.prepare('SELECT 1 FROM posts WHERE slug=?').get(p.slug)) continue;
        insertPost({ ...p, id: randomUUID(), seoTitle: '', seoDescription: '', status: 'published', created: now, updated: now,
          publishedAt: p.date ? p.date + 'T09:00:00.000Z' : now });
      }
    }
    d.prepare(`INSERT OR REPLACE INTO meta(key,value) VALUES('schema', ?)`).run(String(SCHEMA));
    d.exec('COMMIT');
  } catch (error) { d.exec('ROLLBACK'); throw error; }
}

// The first seed runs before the schema-2 columns exist, so it writes only the original ones.
function insert(r: Omit<Reference, 'domain' | 'stage' | 'visualNote'> & Partial<Reference>, extended = true) {
  const extra = extended ? ',domain,stage,visual_note' : '';
  db!.prepare(`INSERT INTO refs(id,slug,title,category,kind,summary,sections,disciplines,cover,logo,gallery,preview,status,created,updated,published_at${extra})
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?${extended ? ',?,?,?' : ''})`).run(r.id, r.slug, r.title, r.category, r.kind, r.summary, JSON.stringify(r.sections),
    JSON.stringify(r.disciplines), r.cover ? JSON.stringify(r.cover) : null, r.logo ? JSON.stringify(r.logo) : null,
    JSON.stringify(r.gallery), r.preview ? JSON.stringify(r.preview) : null, r.status, r.created, r.updated, r.publishedAt,
    ...(extended ? [r.domain ?? null, r.stage ?? 'completed', r.visualNote ?? ''] : []));
}
const parse = <T>(value: unknown, fallback: T): T => typeof value === 'string' ? JSON.parse(value) as T : fallback;
function toReference(row: Row): Reference {
  return {
    id: String(row.id), slug: String(row.slug), title: String(row.title), category: String(row.category), kind: String(row.kind),
    summary: String(row.summary), sections: parse(row.sections, []), disciplines: parse(row.disciplines, []),
    cover: parse(row.cover, null), logo: parse(row.logo, null), gallery: parse(row.gallery, []), preview: parse(row.preview, null),
    status: row.status === 'published' ? 'published' : 'draft', created: String(row.created), updated: String(row.updated),
    publishedAt: row.published_at ? String(row.published_at) : null,
    domain: row.domain ? String(row.domain) : null, stage: row.stage === 'in_progress' ? 'in_progress' : 'completed', visualNote: String(row.visual_note ?? ''),
  };
}

export function listReferences(onlyPublished: boolean) {
  const rows = store().prepare(`SELECT * FROM refs ${onlyPublished ? `WHERE status='published'` : ''}
    ORDER BY COALESCE(published_at, created) DESC`).all() as Row[];
  return rows.map(toReference);
}
export function findReference(key: { id?: string; slug?: string }) {
  const row = key.id ? store().prepare('SELECT * FROM refs WHERE id=?').get(key.id) : store().prepare('SELECT * FROM refs WHERE slug=?').get(key.slug ?? '');
  return row ? toReference(row as Row) : null;
}
export function slugTaken(slug: string, exceptId?: string) {
  return Boolean(store().prepare('SELECT 1 FROM refs WHERE slug=? AND id IS NOT ?').get(slug, exceptId ?? null));
}
export function domainTaken(domain: string | null, exceptId?: string) {
  return Boolean(domain && store().prepare('SELECT 1 FROM refs WHERE domain=? AND id IS NOT ?').get(domain, exceptId ?? null));
}
export type ReferenceInput = Omit<Reference, 'id' | 'created' | 'updated' | 'publishedAt'>;
export function createReference(input: ReferenceInput) {
  const now = new Date().toISOString();
  const reference: Reference = { ...input, id: randomUUID(), created: now, updated: now, publishedAt: input.status === 'published' ? now : null };
  store().prepare('DELETE FROM redirects WHERE from_path=?').run('/referanslar/' + reference.slug);
  insert(reference);
  return reference;
}
export function updateReference(id: string, input: ReferenceInput) {
  const old = findReference({ id });
  if (!old) return null;
  const s = store(), now = new Date().toISOString();
  const publishedAt = input.status === 'published' ? old.publishedAt ?? now : old.publishedAt;
  s.exec('BEGIN');
  try {
    s.prepare(`UPDATE refs SET slug=?,title=?,category=?,kind=?,summary=?,sections=?,disciplines=?,cover=?,logo=?,gallery=?,preview=?,status=?,updated=?,published_at=?,domain=?,stage=?,visual_note=? WHERE id=?`)
      .run(input.slug, input.title, input.category, input.kind, input.summary, JSON.stringify(input.sections), JSON.stringify(input.disciplines),
        input.cover ? JSON.stringify(input.cover) : null, input.logo ? JSON.stringify(input.logo) : null, JSON.stringify(input.gallery),
        input.preview ? JSON.stringify(input.preview) : null, input.status, now, publishedAt, input.domain, input.stage, input.visualNote, id);
    // An address that was once public keeps working through a 301 after a rename.
    if (old.slug !== input.slug && old.publishedAt) addRedirect('/referanslar/' + old.slug, '/referanslar/' + input.slug);
    s.exec('COMMIT');
  } catch (error) { s.exec('ROLLBACK'); throw error; }
  return findReference({ id });
}
// The slot foreign key clears itself when a reference is deleted.
export function deleteReference(id: string) {
  return store().prepare('DELETE FROM refs WHERE id=?').run(id).changes > 0;
}

export function homeSlots() {
  const rows = store().prepare('SELECT slot, ref_id FROM home_slots').all() as Row[];
  const slots: (string | null)[] = [null, null, null];
  for (const row of rows) slots[Number(row.slot)] = row.ref_id ? String(row.ref_id) : null;
  return slots;
}
export function setHomeSlots(ids: (string | null)[]) {
  const s = store();
  s.exec('BEGIN');
  try {
    s.prepare('DELETE FROM home_slots').run();
    ids.forEach((id, slot) => s.prepare('INSERT INTO home_slots(slot, ref_id) VALUES(?, ?)').run(slot, id));
    s.exec('COMMIT');
  } catch (error) { s.exec('ROLLBACK'); throw error; }
}

export function addMedia(entry: { id: string; file: string; mime: string; size: number; width: number; height: number }) {
  store().prepare('INSERT INTO media(id,file,mime,size,width,height,created) VALUES(?,?,?,?,?,?,?)')
    .run(entry.id, entry.file, entry.mime, entry.size, entry.width, entry.height, new Date().toISOString());
}
export function mediaByFile(file: string) {
  return store().prepare('SELECT * FROM media WHERE file=?').get(file) as Row | undefined;
}

// ---------- redirects ----------
// Chains collapse, so an address renamed twice still answers with a single 301 to the current one.
export function addRedirect(from: string, to: string) {
  const s = store();
  s.prepare('DELETE FROM redirects WHERE from_path=?').run(to);
  s.prepare('UPDATE redirects SET to_path=? WHERE to_path=?').run(to, from);
  s.prepare('INSERT OR REPLACE INTO redirects(from_path,to_path,created) VALUES(?,?,?)').run(from, to, new Date().toISOString());
}
export const findRedirect = (path: string) => (store().prepare('SELECT to_path FROM redirects WHERE from_path=?').get(path) as { to_path: string } | undefined)?.to_path ?? null;
export const listRedirects = () => store().prepare('SELECT from_path AS "from", to_path AS "to", created FROM redirects ORDER BY created DESC').all() as { from: string; to: string; created: string }[];
export const deleteRedirect = (from: string) => store().prepare('DELETE FROM redirects WHERE from_path=?').run(from).changes > 0;

// ---------- blog ----------
export type Post = {
  id: string; slug: string; title: string; summary: string; body: string; cover: Image | null; category: string; tags: string[];
  service: string; author: string; date: string | null; sources: { label: string; url: string }[]; seoTitle: string; seoDescription: string;
  status: 'draft' | 'published'; created: string; updated: string; publishedAt: string | null;
};
export type PostInput = Omit<Post, 'id' | 'created' | 'updated' | 'publishedAt'>;
function insertPost(p: Post) {
  db!.prepare(`INSERT INTO posts(id,slug,title,summary,body,cover,category,tags,service,author,date,sources,seo_title,seo_description,status,created,updated,published_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(p.id, p.slug, p.title, p.summary, p.body, p.cover ? JSON.stringify(p.cover) : null, p.category,
    JSON.stringify(p.tags), p.service, p.author, p.date, JSON.stringify(p.sources), p.seoTitle, p.seoDescription, p.status, p.created, p.updated, p.publishedAt);
}
const toPost = (row: Row): Post => ({
  id: String(row.id), slug: String(row.slug), title: String(row.title), summary: String(row.summary), body: String(row.body),
  cover: parse(row.cover, null), category: String(row.category), tags: parse(row.tags, []), service: String(row.service), author: String(row.author),
  date: row.date ? String(row.date) : null, sources: parse(row.sources, []), seoTitle: String(row.seo_title), seoDescription: String(row.seo_description),
  status: row.status === 'published' ? 'published' : 'draft', created: String(row.created), updated: String(row.updated),
  publishedAt: row.published_at ? String(row.published_at) : null,
});
export const listPosts = (onlyPublished: boolean) => (store().prepare(`SELECT * FROM posts ${onlyPublished ? `WHERE status='published'` : ''}
  ORDER BY COALESCE(date, substr(published_at,1,10), substr(created,1,10)) DESC, COALESCE(published_at, created) DESC`).all() as Row[]).map(toPost);
export function findPost(key: { id?: string; slug?: string }) {
  const row = key.id ? store().prepare('SELECT * FROM posts WHERE id=?').get(key.id) : store().prepare('SELECT * FROM posts WHERE slug=?').get(key.slug ?? '');
  return row ? toPost(row as Row) : null;
}
export const postSlugTaken = (slug: string, exceptId?: string) => Boolean(store().prepare('SELECT 1 FROM posts WHERE slug=? AND id IS NOT ?').get(slug, exceptId ?? null));
export function createPost(input: PostInput) {
  const now = new Date().toISOString();
  const post: Post = { ...input, id: randomUUID(), created: now, updated: now, publishedAt: input.status === 'published' ? now : null };
  store().prepare('DELETE FROM redirects WHERE from_path=?').run('/blog/' + post.slug);
  insertPost(post);
  return post;
}
export function updatePost(id: string, input: PostInput) {
  const old = findPost({ id });
  if (!old) return null;
  const s = store(), now = new Date().toISOString();
  const publishedAt = input.status === 'published' ? old.publishedAt ?? now : old.publishedAt;
  s.exec('BEGIN');
  try {
    s.prepare(`UPDATE posts SET slug=?,title=?,summary=?,body=?,cover=?,category=?,tags=?,service=?,author=?,date=?,sources=?,seo_title=?,seo_description=?,status=?,updated=?,published_at=? WHERE id=?`)
      .run(input.slug, input.title, input.summary, input.body, input.cover ? JSON.stringify(input.cover) : null, input.category, JSON.stringify(input.tags),
        input.service, input.author, input.date, JSON.stringify(input.sources), input.seoTitle, input.seoDescription, input.status, now, publishedAt, id);
    if (old.slug !== input.slug && old.publishedAt) addRedirect('/blog/' + old.slug, '/blog/' + input.slug);
    s.exec('COMMIT');
  } catch (error) { s.exec('ROLLBACK'); throw error; }
  return findPost({ id });
}
export const deletePost = (id: string) => store().prepare('DELETE FROM posts WHERE id=?').run(id).changes > 0;
