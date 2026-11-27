import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer, type Server } from 'node:http';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

// Blog panel and the schema-2 migration, over real HTTP against throwaway data directories.
const dataDir = mkdtempSync(join(tmpdir(), 'ddo-blog-test-'));
process.env.DDO_DATA_DIR = dataDir;
process.env.DDO_COOKIE_SECURE = '0';
let server: Server, base = '';
const PASSWORD = 'dogru-parola-2026!';
const node = (dir: string, code: string) => execFileSync(process.execPath, ['--no-warnings', '--experimental-strip-types', '-e', code],
  { env: { ...process.env, DDO_DATA_DIR: dir }, encoding: 'utf8' }).trim();

before(async () => {
  const { handleApi } = await import('../server/api.ts');
  const { store } = await import('../server/store.ts');
  const { hashPassword } = await import('../server/auth.ts');
  store().prepare('INSERT INTO admins(username, hash, created) VALUES(?, ?, ?)').run('editor', await hashPassword(PASSWORD), new Date().toISOString());
  server = createServer((req, res) => { void handleApi(req, res).then(done => { if (!done) { res.writeHead(404); res.end(); } }); });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
after(() => { server?.close(); try { rmSync(dataDir, { recursive: true, force: true }); } catch { /* OS temp cleanup */ } });

type Session = { cookie: string; csrf: string };
async function call(path: string, o: { method?: string; body?: unknown; session?: Session; csrf?: string | null; origin?: string } = {}) {
  const headers: Record<string, string> = { Origin: o.origin ?? base };
  if (o.session) headers.Cookie = o.session.cookie;
  const csrf = o.csrf === undefined ? o.session?.csrf : o.csrf;
  if (csrf) headers['X-CSRF-Token'] = csrf;
  if (o.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + path, { method: o.method ?? 'GET', headers, body: o.body === undefined ? undefined : JSON.stringify(o.body) });
  const text = await res.text();
  let json: any = null; try { json = JSON.parse(text); } catch { json = null; }
  return { status: res.status, json };
}
async function login(): Promise<Session> {
  const res = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify({ username: 'editor', password: PASSWORD }) });
  const json = await res.json();
  return { cookie: res.headers.get('set-cookie')!.split(';')[0], csrf: json.csrf };
}
const post = (over: Record<string, unknown> = {}) => ({
  title: 'Deneme yazısı', slug: 'deneme-yazisi', summary: 'Kısa özet.', category: 'Rehber', tags: ['test'], service: 'seo', author: '', date: '2026-11-27',
  body: '## Başlık\n\nİlk paragraf **kalın** ve [bağlantı](https://developers.google.com/search).\n\n- bir\n- iki', sources: [],
  seoTitle: '', seoDescription: '', cover: { url: '/services/seo.webp', alt: '' }, status: 'draft', ...over,
});

test('the existing blog posts are migrated, published and keep their addresses', async () => {
  const list = await call('/api/posts');
  assert.equal(list.status, 200);
  const slugs = list.json.posts.map((p: { slug: string }) => p.slug);
  for (const slug of ['sosyal-medya-reklamlarinda-ilk-30-gun', 'google-ads-gecersiz-tiklama-ve-supheli-trafik', 'reklamdan-sayfaya', 'cekim-listesi', 'otomasyonda-ilk-adim'])
    assert.ok(slugs.includes(slug), slug);
  assert.equal(slugs.length, 8);
  const one = await call('/api/posts/google-ads-gecersiz-tiklama-ve-supheli-trafik');
  assert.equal(one.json.sources.length, 2, 'official sources survive the migration');
  assert.match(one.json.body, /^## Google’ın kendi filtresi/);
});

test('blog admin endpoints refuse requests without a session, origin or CSRF token', async () => {
  for (const [method, path] of [['GET', '/api/admin/posts'], ['POST', '/api/admin/posts'], ['PUT', '/api/admin/posts/00000000-0000-0000-0000-000000000000'], ['DELETE', '/api/admin/posts/00000000-0000-0000-0000-000000000000']] as const)
    assert.equal((await call(path, { method, body: method === 'GET' || method === 'DELETE' ? undefined : post() })).status, 401, `${method} ${path}`);
  const session = await login();
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post(), session, csrf: null })).status, 403);
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post(), session, origin: 'https://evil.example' })).status, 403);
});

test('create a draft, keep it private, publish, rename with a redirect, delete', async () => {
  const session = await login();
  const created = await call('/api/admin/posts', { method: 'POST', body: post(), session });
  assert.equal(created.status, 201);
  assert.equal((await call('/api/posts/deneme-yazisi')).status, 404, 'a draft is not public');
  assert.ok(!(await call('/api/posts')).json.posts.some((p: { slug: string }) => p.slug === 'deneme-yazisi'));
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post(), session })).status, 409, 'duplicate slug');
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'Kötü Adres' }), session })).status, 422);
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'bos', body: '', status: 'published' }), session })).status, 422, 'published needs content');
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'x1', cover: { url: 'https://evil.example/a.png', alt: '' } }), session })).status, 422, 'foreign cover');
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'x2', body: '![a](/media/00000000-0000-0000-0000-000000000000.png)' }), session })).status, 422, 'unknown upload in body');
  assert.equal((await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'x3', sources: [{ label: 'a', url: 'javascript:alert(1)' }] }), session })).status, 422, 'script source');

  const id = created.json.id;
  const published = await call(`/api/admin/posts/${id}`, { method: 'PUT', body: post({ status: 'published' }), session });
  assert.equal(published.status, 200);
  assert.ok(published.json.publishedAt);
  assert.equal((await call('/api/posts/deneme-yazisi')).status, 200);
  const renamed = await call(`/api/admin/posts/${id}`, { method: 'PUT', body: post({ slug: 'yeni-adres', status: 'published' }), session });
  assert.equal(renamed.json.slug, 'yeni-adres');
  const { findRedirect } = await import('../server/store.ts');
  assert.equal(findRedirect('/blog/deneme-yazisi'), '/blog/yeni-adres', 'old public address redirects');
  await call(`/api/admin/posts/${id}`, { method: 'PUT', body: post({ slug: 'ucuncu-adres', status: 'published' }), session });
  assert.equal(findRedirect('/blog/deneme-yazisi'), '/blog/ucuncu-adres', 'redirect chains collapse');
  await call(`/api/admin/posts/${id}`, { method: 'PUT', body: post({ slug: 'ucuncu-adres', status: 'draft' }), session });
  assert.equal((await call('/api/posts/ucuncu-adres')).status, 404, 'unpublishing removes it from the public API');
  assert.equal((await call(`/api/admin/posts/${id}`, { method: 'DELETE', session })).status, 200);
  assert.equal((await call(`/api/admin/posts/${id}`, { method: 'DELETE', session })).status, 404);
});

test('markup in the content is never passed through as HTML', async () => {
  const { parse, toHtml } = await import('../server/markdown.ts');
  const html = toHtml(parse('<script>alert(1)</script>\n\n[tık](javascript:alert(1))\n\n![x](https://evil.example/x.png)\n\n## <img src=x onerror=alert(1)>'));
  assert.ok(!html.includes('<script'), html);
  assert.ok(!html.includes('javascript:'), html);
  assert.ok(!html.includes('evil.example'), html);
  assert.ok(!html.includes('<img src=x'), html);
  const session = await login();
  const saved = await call('/api/admin/posts', { method: 'POST', body: post({ slug: 'xss', title: '<img src=x onerror=alert(1)>', status: 'published' }), session });
  assert.equal(saved.status, 201, 'text is stored as text');
  assert.equal((await call('/api/posts/xss')).json.title, '<img src=x onerror=alert(1)>');
});

test('blog data survives a restart and a restart does not re-import deleted seed posts', async () => {
  const session = await login();
  const all = (await call('/api/admin/posts', { session })).json.posts;
  const target = all.find((p: { slug: string }) => p.slug === 'cekim-listesi');
  assert.equal((await call(`/api/admin/posts/${target.id}`, { method: 'DELETE', session })).status, 200);
  const slugs = JSON.parse(node(dataDir, "import('./server/store.ts').then(s => console.log(JSON.stringify(s.listPosts(false).map(p => p.slug))))"));
  assert.ok(!slugs.includes('cekim-listesi'), 'a deleted seed post stays deleted');
  assert.ok(slugs.includes('xss'));
});

test('migration from schema 1: backup first, keep existing data, no duplicates, idempotent', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ddo-migrate-test-'));
  // A schema-1 database as the 24.11 release left it, plus a project the owner already entered by hand.
  const v1 = new DatabaseSync(join(dir, 'ddo.sqlite'));
  v1.exec(`CREATE TABLE admins(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE refs(id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL, kind TEXT NOT NULL,
      summary TEXT NOT NULL, sections TEXT NOT NULL, disciplines TEXT NOT NULL, cover TEXT, logo TEXT, gallery TEXT NOT NULL, preview TEXT,
      status TEXT NOT NULL CHECK(status IN ('draft','published')), created TEXT NOT NULL, updated TEXT NOT NULL, published_at TEXT);
    CREATE TABLE home_slots(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 2), ref_id TEXT UNIQUE REFERENCES refs(id) ON DELETE SET NULL);
    CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT INTO meta VALUES('seeded','2026-11-24');
    INSERT INTO admins(username,hash,created) VALUES('owner','scrypt$keep','2026-11-24');
    INSERT INTO refs VALUES('a1','nobetci-kepenk','Elle girilen kayıt','software','Web','Sahibinin metni','[]','[]',NULL,NULL,'[]',NULL,'published','2026-11-24','2026-11-24','2026-11-24');`);
  v1.close();
  const read = "import('./server/store.ts').then(s => console.log(JSON.stringify({ refs: s.listReferences(false).map(r => [r.slug, r.title]), posts: s.listPosts(false).length, admins: s.store().prepare('SELECT username, hash FROM admins').all() })))";
  const first = JSON.parse(node(dir, read));
  assert.ok(readdirSync(join(dir, 'backups')).some(f => f.startsWith('ddo-schema1-')), 'a backup is written before migrating');
  assert.deepEqual(first.refs.filter(([slug]: [string]) => slug === 'nobetci-kepenk'), [['nobetci-kepenk', 'Elle girilen kayıt']], 'the hand-made entry is kept, not duplicated');
  assert.equal(first.refs.length, 7);
  assert.equal(first.posts, 8);
  assert.deepEqual(first.admins, [{ username: 'owner', hash: 'scrypt$keep' }], 'admins are untouched');
  const second = JSON.parse(node(dir, read));
  assert.deepEqual(second, first, 'a second start changes nothing');
  assert.equal(readdirSync(join(dir, 'backups')).length, 1, 'no new backup once migrated');
  assert.ok(existsSync(join(dir, 'ddo.sqlite')));
  try { rmSync(dir, { recursive: true, force: true }); } catch { /* OS temp cleanup */ }
});
