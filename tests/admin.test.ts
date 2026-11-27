import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer, type Server } from 'node:http';
import { execFileSync } from 'node:child_process';
import { crc32, deflateSync } from 'node:zlib';

// The reference panel's server side, exercised over real HTTP against a throwaway data directory.
const dataDir = mkdtempSync(join(tmpdir(), 'ddo-admin-test-'));
process.env.DDO_DATA_DIR = dataDir;
process.env.DDO_COOKIE_SECURE = '0';
let server: Server, base = '', origin = '';
const PASSWORD = 'dogru-parola-2026!';

before(async () => {
  const { handleApi } = await import('../server/api.ts');
  const { store } = await import('../server/store.ts');
  const { hashPassword } = await import('../server/auth.ts');
  store().prepare('INSERT INTO admins(username, hash, created) VALUES(?, ?, ?)').run('editor', await hashPassword(PASSWORD), new Date().toISOString());
  server = createServer((req, res) => { void handleApi(req, res).then(done => { if (!done) { res.writeHead(404); res.end(); } }); });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const port = (server.address() as { port: number }).port;
  base = `http://127.0.0.1:${port}`; origin = base;
});
// The SQLite handle stays open until the process exits, so Windows may refuse the cleanup; the folder is in the temp directory.
after(() => { server?.close(); try { rmSync(dataDir, { recursive: true, force: true }); } catch { /* removed by the OS temp cleanup */ } });

type Session = { cookie: string; csrf: string };
async function call(path: string, o: { method?: string; body?: unknown; raw?: Buffer; type?: string; session?: Session; csrf?: string | null; origin?: string | null } = {}) {
  const headers: Record<string, string> = {};
  if (o.origin !== null) headers.Origin = o.origin ?? origin;
  if (o.session) headers.Cookie = o.session.cookie;
  const csrf = o.csrf === undefined ? o.session?.csrf : o.csrf;
  if (csrf) headers['X-CSRF-Token'] = csrf;
  if (o.raw) headers['Content-Type'] = o.type ?? 'application/octet-stream';
  else if (o.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + path, { method: o.method ?? 'GET', headers, body: o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body)) });
  const text = await res.text();
  let json: any = null; try { json = JSON.parse(text); } catch { json = null; }
  return { status: res.status, json, headers: res.headers };
}
async function login(password = PASSWORD, ip?: string): Promise<{ status: number; session?: Session; setCookie?: string | null }> {
  const res = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, ...(ip ? { 'X-Test': ip } : {}) }, body: JSON.stringify({ username: 'editor', password }) });
  const setCookie = res.headers.get('set-cookie');
  const json = await res.json();
  if (res.status !== 200) return { status: res.status, setCookie };
  return { status: 200, setCookie, session: { cookie: setCookie!.split(';')[0], csrf: json.csrf } };
}
function png(w = 16, h = 16) {
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const rows = Buffer.alloc((w * 3 + 1) * h, 40);
  for (let y = 0; y < h; y++) rows[y * (w * 3 + 1)] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
const draft = (over: Record<string, unknown> = {}) => ({
  title: 'Test projesi', slug: 'test-projesi', category: 'software', kind: 'Web sitesi', summary: 'Kısa açıklama metni.',
  sections: [{ heading: 'Soru', body: 'Gövde metni.' }], disciplines: ['Web tasarım'], cover: null, logo: null, gallery: [], preview: null, status: 'draft', ...over,
});

const SEEDED = ['ddo-acilis', 'eva-iklimlendirme', 'form-urun-sunumu', 'fzt-busra-secilmis-erdogan', 'gokirmak-insaat', 'lumo-puppies', 'medcezir-cicekcilik', 'nobetci-kepenk', 'sessiz-teknoloji'];
test('the seeded projects are public except the unsigned draft; nothing private leaks', async () => {
  const list = await call('/api/references');
  assert.equal(list.status, 200);
  assert.deepEqual(list.json.references.map((r: { slug: string }) => r.slug).sort(), SEEDED.filter(s => s !== 'fzt-busra-secilmis-erdogan'));
  assert.ok(list.json.references.every((r: Record<string, unknown>) => !('id' in r) && !('status' in r) && !('visualNote' in r) && !('domain' in r)));
  assert.equal((await call('/api/references/fzt-busra-secilmis-erdogan')).status, 404, 'the draft has no public page');
  const eva = list.json.references.find((r: { slug: string }) => r.slug === 'eva-iklimlendirme');
  assert.equal(eva.stage, 'in_progress', 'EVA is shown as work in progress');
  const home = await call('/api/home-references');
  assert.deepEqual(home.json.slots.map((r: { slug: string } | null) => r?.slug), ['nobetci-kepenk', 'lumo-puppies', 'gokirmak-insaat']);
});

test('every admin endpoint refuses requests without a session', async () => {
  for (const [method, path] of [['GET', '/api/admin/references'], ['POST', '/api/admin/references'], ['PUT', '/api/admin/home-slots'], ['GET', '/api/admin/requests'], ['DELETE', '/api/admin/references/00000000-0000-0000-0000-000000000000']] as const) {
    const res = await call(path, { method, body: method === 'GET' || method === 'DELETE' ? undefined : {} });
    assert.equal(res.status, 401, `${method} ${path}`);
  }
  const upload = await call('/api/admin/media', { method: 'POST', raw: png(), type: 'image/png' });
  assert.equal(upload.status, 401);
  const forged = await call('/api/admin/references', { session: { cookie: 'ddo_admin=forged-token', csrf: 'x' } });
  assert.equal(forged.status, 401);
});

test('sign-in: wrong password fails, the right one sets an HttpOnly SameSite=Strict cookie', async () => {
  const wrong = await login('yanlis-parola-0000');
  assert.equal(wrong.status, 401);
  const ok = await login();
  assert.equal(ok.status, 200);
  assert.match(ok.setCookie!, /HttpOnly/);
  assert.match(ok.setCookie!, /SameSite=Strict/);
  assert.match(ok.setCookie!, /Path=\//);
  const session = await call('/api/admin/session', { session: ok.session });
  assert.equal(session.status, 200);
  assert.equal(session.json.username, 'editor');
});

test('writes need the same origin and the session CSRF token', async () => {
  const { session } = await login();
  assert.equal((await call('/api/admin/references', { method: 'POST', body: draft(), session, csrf: null })).status, 403);
  assert.equal((await call('/api/admin/references', { method: 'POST', body: draft(), session, csrf: 'wrong' })).status, 403);
  assert.equal((await call('/api/admin/references', { method: 'POST', body: draft(), session, origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('/api/admin/login', { method: 'POST', body: { username: 'editor', password: PASSWORD }, origin: 'https://evil.example' })).status, 403);
});

test('create, publish, conflict, validation and delete', async () => {
  const { session } = await login();
  const created = await call('/api/admin/references', { method: 'POST', body: draft(), session });
  assert.equal(created.status, 201);
  const id = created.json.id;
  // Drafts never reach the public API.
  assert.equal((await call('/api/references/test-projesi')).status, 404);
  assert.equal((await call('/api/admin/references', { method: 'POST', body: draft({ title: 'Başka' }), session })).status, 409);
  // Publishing needs a cover; script URLs and unknown images are refused; markup stays plain text.
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'PUT', body: draft({ status: 'published' }), session })).status, 422);
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'PUT', body: draft({ preview: { label: 'x', href: 'javascript:alert(1)' } }), session })).status, 422);
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'PUT', body: draft({ cover: { url: '/media/../../etc/passwd', alt: 'x' } }), session })).status, 422);
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'PUT', body: draft({ slug: 'Kötü Slug' }), session })).status, 422);
  const published = await call(`/api/admin/references/${id}`, { method: 'PUT', session,
    body: draft({ status: 'published', title: '<img src=x onerror=alert(1)>', cover: { url: '/worlds/product.webp', alt: 'Ürün' } }) });
  assert.equal(published.status, 200);
  const detail = await call('/api/references/test-projesi');
  assert.equal(detail.status, 200);
  assert.equal(detail.json.title, '<img src=x onerror=alert(1)>', 'stored as text; React renders it escaped');
  assert.ok((await call('/api/references')).json.references.some((r: { slug: string }) => r.slug === 'test-projesi'));
  // Unpublish hides it again.
  await call(`/api/admin/references/${id}`, { method: 'PUT', body: draft({ cover: { url: '/worlds/product.webp', alt: 'Ürün' } }), session });
  assert.equal((await call('/api/references/test-projesi')).status, 404);
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'DELETE', session })).status, 200);
  assert.equal((await call(`/api/admin/references/${id}`, { method: 'DELETE', session })).status, 404);
});

test('uploads: only real JPEG/PNG/WebP under 8 MB; served with a sandboxing policy', async () => {
  const { session } = await login();
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  assert.equal((await call('/api/admin/media', { method: 'POST', raw: svg, type: 'image/svg+xml', session })).status, 415);
  assert.equal((await call('/api/admin/media', { method: 'POST', raw: Buffer.from('MZ\x90\x00 not an image at all, really'), type: 'image/png', session })).status, 422);
  assert.equal((await call('/api/admin/media', { method: 'POST', raw: png(), type: 'image/jpeg', session })).status, 422, 'bytes must match the declared type');
  assert.equal((await call('/api/admin/media', { method: 'POST', raw: Buffer.alloc(9 * 1024 * 1024), type: 'image/png', session })).status, 413);
  const ok = await call('/api/admin/media', { method: 'POST', raw: png(32, 20), type: 'image/png', session });
  assert.equal(ok.status, 201);
  assert.match(ok.json.url, /^\/media\/[0-9a-f-]{36}\.png$/);
  assert.equal(ok.json.width, 32);
  const served = await fetch(base + ok.json.url);
  assert.equal(served.status, 200);
  assert.equal(served.headers.get('content-type'), 'image/png');
  assert.match(served.headers.get('content-security-policy') ?? '', /sandbox/);
  assert.equal((await fetch(base + '/media/..%2F..%2Fddo.sqlite')).status, 404);
  assert.equal((await fetch(base + '/media/ddo.sqlite')).status, 404);
  // An uploaded image can be used as a cover.
  const created = await call('/api/admin/references', { method: 'POST', session, body: draft({ slug: 'yuklemeli', status: 'published', cover: { url: ok.json.url, alt: 'Kapak' } }) });
  assert.equal(created.status, 201);
  await call(`/api/admin/references/${created.json.id}`, { method: 'DELETE', session });
});

test('home slots: no duplicates, no drafts; deleting a project empties its slot', async () => {
  const { session } = await login();
  const admin = (await call('/api/admin/references', { session })).json;
  const [a, b] = admin.references.map((r: { id: string }) => r.id);
  assert.equal((await call('/api/admin/home-slots', { method: 'PUT', session, body: { slots: [a, a, null] } })).status, 422);
  const d = await call('/api/admin/references', { method: 'POST', session, body: draft({ slug: 'taslak' }) });
  assert.equal((await call('/api/admin/home-slots', { method: 'PUT', session, body: { slots: [a, d.json.id, null] } })).status, 422);
  const third = await call('/api/admin/references', { method: 'POST', session, body: draft({ slug: 'ucuncu', status: 'published', cover: { url: '/worlds/camera.webp', alt: 'Kamera' } }) });
  assert.equal((await call('/api/admin/home-slots', { method: 'PUT', session, body: { slots: [third.json.id, b, a] } })).status, 200);
  let home = (await call('/api/home-references')).json.slots;
  assert.equal(home[0].slug, 'ucuncu');
  await call(`/api/admin/references/${third.json.id}`, { method: 'DELETE', session });
  home = (await call('/api/home-references')).json.slots;
  assert.equal(home[0], null);
  assert.deepEqual((await call('/api/admin/references', { session })).json.slots[0], null);
  await call(`/api/admin/references/${d.json.id}`, { method: 'DELETE', session });
});

test('logout ends the session', async () => {
  const { session } = await login();
  assert.equal((await call('/api/admin/logout', { method: 'POST', session })).status, 200);
  assert.equal((await call('/api/admin/references', { session })).status, 401);
});

test('data survives a restart (a fresh process reads the same database)', () => {
  const out = execFileSync(process.execPath, ['--no-warnings', '--experimental-strip-types', '-e',
    "import('./server/store.ts').then(s => console.log(JSON.stringify(s.listReferences(false).map(r => r.slug).sort())))"],
    { env: { ...process.env, DDO_DATA_DIR: dataDir }, encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out.trim()), SEEDED);
});

test('repeated failed sign-ins are rate limited', async () => {
  const { resetLoginLimits } = await import('../server/auth.ts');
  resetLoginLimits();
  for (let i = 0; i < 5; i++) assert.equal((await login('yanlis-parola-0000')).status, 401);
  assert.equal((await login()).status, 429, 'even the right password waits once the address is limited');
  resetLoginLimits();
});
