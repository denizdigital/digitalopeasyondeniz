// One-off account setup on the deploy machine:  npm run admin:create -- <kullanıcı-adı> [--reset]
// The password is typed twice without echo (or piped on stdin for automation) and never printed or logged.
import { createInterface } from 'node:readline';
import { hashPassword, passwordProblem } from './auth.ts';
import { dataDir, store } from './store.ts';

const args = process.argv.slice(2);
const username = (args.find(a => !a.startsWith('--')) ?? '').trim().toLowerCase();
const reset = args.includes('--reset');
if (!/^[a-z0-9._-]{3,64}$/.test(username)) {
  console.error('Kullanım: npm run admin:create -- <kullanıcı-adı> [--reset]  (3–64 karakter: a-z 0-9 . _ -)');
  process.exit(1);
}

function ask(prompt: string) {
  return new Promise<string>(done => {
    if (!process.stdin.isTTY) {
      // Piped input: read one line.
      const rl = createInterface({ input: process.stdin });
      rl.once('line', line => { rl.close(); done(line); });
      return;
    }
    process.stdout.write(prompt);
    const stdin = process.stdin; let value = '';
    stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    const onData = (key: string) => {
      for (const ch of key) {
        if (ch === '\r' || ch === '\n') { stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData); process.stdout.write('\n'); done(value); return; }
        if (ch === '\u0003') { process.stdout.write('\n'); process.exit(130); }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1); else value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

const db = store();
const existing = db.prepare('SELECT id FROM admins WHERE username = ?').get(username) as { id: number } | undefined;
if (existing && !reset) { console.error('Bu kullanıcı zaten var. Parolayı değiştirmek için --reset ekleyin.'); process.exit(1); }
const password = await ask('Parola (en az 12 karakter): ');
const problem = passwordProblem(password);
if (problem) { console.error(problem); process.exit(1); }
if (process.stdin.isTTY && await ask('Parola (tekrar): ') !== password) { console.error('Parolalar eşleşmiyor.'); process.exit(1); }
const hash = await hashPassword(password);
if (existing) {
  db.prepare('UPDATE admins SET hash = ? WHERE id = ?').run(hash, existing.id);
  db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(existing.id);
  console.log(`“${username}” parolası güncellendi; açık oturumlar kapatıldı.`);
} else {
  db.prepare('INSERT INTO admins(username, hash, created) VALUES(?, ?, ?)').run(username, hash, new Date().toISOString());
  console.log(`Yönetici “${username}” oluşturuldu. Veri klasörü: ${dataDir}`);
}
