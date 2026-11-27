// Optional notification for new project requests. The request is always saved first (inbox file, admin panel);
// a notification is extra and its failure never loses the request.
// Set DDO_NOTIFY_WEBHOOK to an https endpoint (for example a Zapier/Make/n8n webhook that sends e-mail or creates a
// CRM record) and optionally DDO_NOTIFY_SECRET, sent as the X-DDO-Signature HMAC-SHA256 of the body so the receiver
// can verify the sender. Without DDO_NOTIFY_WEBHOOK nothing is sent and the panel says notifications are off.
// Secrets and message bodies are never written to the log.
import { createHmac } from 'node:crypto';

export const notifyConfigured = () => {
  const url = process.env.DDO_NOTIFY_WEBHOOK ?? '';
  try { return new URL(url).protocol === 'https:'; } catch { return false; }
};

export async function notifyRequest(entry: Record<string, string>): Promise<'sent' | 'failed' | 'off'> {
  if (!notifyConfigured()) return 'off';
  const body = JSON.stringify({ type: 'proje-talebi', ...entry });
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (process.env.DDO_NOTIFY_SECRET) headers['X-DDO-Signature'] = createHmac('sha256', process.env.DDO_NOTIFY_SECRET).update(body).digest('hex');
  try {
    const res = await fetch(process.env.DDO_NOTIFY_WEBHOOK!, { method: 'POST', headers, body, signal: AbortSignal.timeout(8000) });
    if (!res.ok) { console.error('Bildirim gönderilemedi: HTTP', res.status); return 'failed'; }
    return 'sent';
  } catch { console.error('Bildirim gönderilemedi: bağlantı hatası'); return 'failed'; }
}
