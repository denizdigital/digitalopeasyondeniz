import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { store } from './store.ts';

// scrypt with a per-password salt; parameters travel with the hash so they can be raised later.
const COST = { N: 1 << 15, r: 8, p: 1, maxmem: 96 * 1024 * 1024 };
const derive = (password: string, salt: Buffer, o: ScryptOptions & { N: number }) =>
  new Promise<Buffer>((done, fail) => scrypt(password.normalize('NFKC'), salt, 64, o, (error, key) => error ? fail(error) : done(key)));
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [kind, N, r, p, salt, key] = stored.split('$');
  if (kind !== 'scrypt') return false;
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'), { N: Number(N), r: Number(r), p: Number(p), maxmem: COST.maxmem });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
// Unknown usernames still pay for one hash so response time does not reveal which accounts exist.
let decoy: Promise<string> | null = null;
export const decoyHash = () => (decoy ??= hashPassword(randomBytes(18).toString('base64')));

export const PASSWORD_MIN = 12;
export function passwordProblem(password: string) {
  if (password.length < PASSWORD_MIN) return `Parola en az ${PASSWORD_MIN} karakter olmalı.`;
  if (password.length > 256) return 'Parola çok uzun.';
  if (new Set(password).size < 6) return 'Parola çok az farklı karakter içeriyor.';
  return '';
}

// Sessions: random token in an HttpOnly cookie, only its hash in the database. Idle and absolute limits.
export const IDLE_MS = 60 * 60 * 1000, MAX_MS = 12 * 60 * 60 * 1000;
const secure = () => process.env.DDO_COOKIE_SECURE ? process.env.DDO_COOKIE_SECURE !== '0' : process.env.NODE_ENV === 'production';
// The __Host- prefix makes browsers refuse the cookie unless it is Secure, host-only and on path /.
export const cookieName = () => secure() ? '__Host-ddo_admin' : 'ddo_admin';
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

export function readCookie(req: IncomingMessage, name: string) {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const at = part.indexOf('=');
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return '';
}
function setCookie(res: ServerResponse, value: string, maxAge: number) {
  res.setHeader('Set-Cookie', `${cookieName()}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure() ? '; Secure' : ''}`);
}
export function startSession(res: ServerResponse, adminId: number) {
  const token = randomBytes(32).toString('base64url'), csrf = randomBytes(24).toString('base64url'), now = Date.now();
  const db = store();
  db.prepare('DELETE FROM sessions WHERE seen < ? OR created < ?').run(now - IDLE_MS, now - MAX_MS);
  db.prepare('INSERT INTO sessions(token, admin_id, csrf, created, seen) VALUES(?,?,?,?,?)').run(digest(token), adminId, csrf, now, now);
  setCookie(res, token, MAX_MS / 1000);
  return { csrf, expires: now + IDLE_MS };
}
export type Session = { adminId: number; username: string; csrf: string; expires: number };
export function readSession(req: IncomingMessage): Session | null {
  const token = readCookie(req, cookieName());
  if (!token || token.length > 100) return null;
  const db = store(), now = Date.now();
  const row = db.prepare(`SELECT s.token, s.admin_id, s.csrf, s.created, s.seen, a.username FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ?`)
    .get(digest(token)) as Record<string, string | number> | undefined;
  if (!row) return null;
  if (Number(row.seen) < now - IDLE_MS || Number(row.created) < now - MAX_MS) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(row.token);
    return null;
  }
  db.prepare('UPDATE sessions SET seen = ? WHERE token = ?').run(now, row.token);
  return { adminId: Number(row.admin_id), username: String(row.username), csrf: String(row.csrf), expires: Math.min(now + IDLE_MS, Number(row.created) + MAX_MS) };
}
export function endSession(req: IncomingMessage, res: ServerResponse) {
  const token = readCookie(req, cookieName());
  if (token) store().prepare('DELETE FROM sessions WHERE token = ?').run(digest(token));
  setCookie(res, '', 0);
}
export const sameToken = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// Failed sign-ins are limited per address and per username; a success clears the address.
const failures = new Map<string, { until: number; count: number }>();
const WINDOW = 15 * 60 * 1000;
export function loginBlocked(keys: string[]) {
  const now = Date.now();
  for (const [key, bucket] of failures) if (bucket.until <= now) failures.delete(key);
  return keys.some(key => (failures.get(key)?.count ?? 0) >= (key.startsWith('user:') ? 10 : 5));
}
export function loginFailed(keys: string[]) {
  const now = Date.now();
  for (const key of keys) {
    const bucket = failures.get(key) ?? { until: now + WINDOW, count: 0 };
    bucket.count++; failures.set(key, bucket);
  }
}
export const loginSucceeded = (keys: string[]) => keys.forEach(key => failures.delete(key));
export const resetLoginLimits = () => failures.clear();
