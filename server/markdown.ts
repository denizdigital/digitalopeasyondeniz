// The blog's content format: a small Markdown subset parsed into blocks. Nothing in it is ever
// passed through as HTML, so an author cannot run script or inject markup; the client renders
// the blocks as React elements and the server renders them with every character escaped.
//   ## Başlık / ### Alt başlık, paragraphs, - list / 1. list, > alıntı, ![alt](/media/…), **kalın**, [metin](https://…)

export type Inline = { t: 'text' | 'b'; v: string } | { t: 'link'; v: string; href: string };
export type Block =
  | { t: 'h2' | 'h3'; text: string }
  | { t: 'p' | 'quote'; parts: Inline[] }
  | { t: 'ul' | 'ol'; items: Inline[][] }
  | { t: 'img'; url: string; alt: string };

export const SITE_IMAGE = /^\/(references|worlds|services|brand|concepts|home)\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\.(webp|png|jpg)$/i;
export const MEDIA_IMAGE = /^\/media\/[0-9a-f-]{36}\.(webp|png|jpg)$/;

/** Internal paths and https addresses only; no protocol-relative, javascript: or data: links. */
export function safeHref(href: string) {
  if (/^\/(?!\/)[^\s<>"']*$/.test(href)) return true;
  try { return new URL(href).protocol === 'https:'; } catch { return false; }
}

export function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index! > last) parts.push({ t: 'text', v: text.slice(last, m.index) });
    if (m[1]) parts.push({ t: 'b', v: m[1] });
    else if (safeHref(m[3])) parts.push({ t: 'link', v: m[2], href: m[3] });
    else parts.push({ t: 'text', v: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push({ t: 'text', v: text.slice(last) });
  return parts;
}

export function parse(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  let para: string[] = [];
  const flush = () => { if (para.length) blocks.push({ t: 'p', parts: inline(para.join(' ')) }); para = []; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { flush(); continue; }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{2,3})\s+(.+)$/))) { flush(); blocks.push({ t: m[1].length === 2 ? 'h2' : 'h3', text: m[2].trim() }); continue; }
    if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      flush();
      if (SITE_IMAGE.test(m[2]) || MEDIA_IMAGE.test(m[2])) blocks.push({ t: 'img', url: m[2], alt: m[1].trim() });
      continue;
    }
    if (/^>\s?/.test(line)) { flush(); blocks.push({ t: 'quote', parts: inline(line.replace(/^>\s?/, '')) }); continue; }
    const bullet = /^[-*]\s+/, numbered = /^\d+[.)]\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      flush();
      const kind = bullet.test(line) ? bullet : numbered, items: Inline[][] = [];
      while (i < lines.length && kind.test(lines[i].trim())) { items.push(inline(lines[i].trim().replace(kind, ''))); i++; }
      i--;
      blocks.push({ t: kind === bullet ? 'ul' : 'ol', items });
      continue;
    }
    para.push(line);
  }
  flush();
  return blocks;
}

/** Images referenced in the text, so the server can reject unknown uploads. */
export const images = (source: string) => [...source.matchAll(/^\s*!\[[^\]]*\]\(([^)\s]+)\)\s*$/gm)].map(m => m[1]);

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const inlineHtml = (parts: Inline[]) => parts.map(p => p.t === 'b' ? `<strong>${escapeHtml(p.v)}</strong>`
  : p.t === 'link' ? `<a href="${escapeHtml(p.href)}"${p.href.startsWith('/') ? '' : ' rel="noopener noreferrer"'}>${escapeHtml(p.v)}</a>` : escapeHtml(p.v)).join('');
export function toHtml(blocks: Block[]) {
  return blocks.map(b => {
    if ('text' in b) return `<${b.t}>${escapeHtml(b.text)}</${b.t}>`;
    if ('parts' in b) return b.t === 'p' ? `<p>${inlineHtml(b.parts)}</p>` : `<blockquote>${inlineHtml(b.parts)}</blockquote>`;
    if ('url' in b) return `<img src="${escapeHtml(b.url)}" alt="${escapeHtml(b.alt)}" loading="lazy"/>`;
    return `<${b.t}>${b.items.map(item => `<li>${inlineHtml(item)}</li>`).join('')}</${b.t}>`;
  }).join('\n');
}
/** Plain text for descriptions and reading time. */
export const plain = (blocks: Block[]) => blocks.map(b => 'text' in b ? b.text : 'parts' in b ? b.parts.map(p => p.v).join('')
  : 'items' in b ? b.items.map(i => i.map(p => p.v).join('')).join(' ') : '').join(' ');
