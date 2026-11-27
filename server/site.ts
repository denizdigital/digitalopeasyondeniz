// Page metadata on the server: titles, descriptions, canonical links, robots, the sitemap, structured data,
// and a plain HTML rendering of each page's content inside #root, so crawlers and readers without JavaScript get
// the text in the first response. React replaces that markup when it starts. Blog and reference pages are read
// from the database on every request, so a post published in /admin needs no rebuild.
// Without SITE_URL and DDO_INDEXING=1 the deployment is a preview: noindex everywhere, no canonical, no sitemap.
import { escapeHtml as escape, parse, toHtml } from './markdown.ts';
import { BUSINESS, verifiedProfiles } from '../src/corporate/business.ts';

export type Meta = { title: string; description: string; image?: string; h1?: string; body?: string[]; kind?: 'service' };
export type Routes = Record<string, Meta>;
export type PostView = { slug: string; title: string; summary: string; body: string; cover: { url: string; alt: string } | null; date: string | null;
  updated: string; author: string; category: string; seoTitle: string; seoDescription: string; sources: { label: string; url: string }[] };
export type RefView = { slug: string; title: string; summary: string; kind: string; cover: { url: string; alt: string } | null;
  sections: { heading: string; body: string }[]; disciplines: string[]; stage: string; preview: { label: string; href: string } | null };
export type Data = {
  post: (slug: string) => PostView | null; posts: () => PostView[];
  reference: (slug: string) => RefView | null; references: () => RefView[];
  services: { name: string; path: string }[];
};

// Old addresses that moved when services were renamed. Renamed blog/reference slugs live in the database.
const moved: Record<string, string> = {
  '/hizmetler/meta': '/hizmetler/sosyal-medya-reklamlari',
  '/hizmetler/seo': '/hizmetler/seo-geo',
  '/anasayfa': '/',
};
export function REDIRECTS(path: string) {
  if (moved[path]) return moved[path];
  const project = path.match(/^\/projeler(\/[a-z0-9-]+)?$/);
  if (project) return '/referanslar' + (project[1] ?? '');
  return null;
}

const SITE = ' · DDO';
export type Page = { meta: Meta; html: string; schema: object[] };
const crumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: path })) });

/** Everything the server knows about a path, or null for a 404. */
export function page(path: string, routes: Routes, data: Data): Page | null {
  const post = path.match(/^\/blog\/([a-z0-9-]{1,80})$/);
  if (post) {
    const p = data.post(post[1]);
    if (!p) return null;
    const meta = { title: (p.seoTitle || p.title) + SITE, description: p.seoDescription || p.summary, image: p.cover?.url };
    const html = `<article><p><a href="/blog">Blog</a></p><h1>${escape(p.title)}</h1><p>${escape(p.summary)}</p>`
      + `${p.date ? `<p><time datetime="${p.date}">${p.date}</time></p>` : ''}${toHtml(parse(p.body))}`
      + (p.sources.length ? `<h2>Kaynaklar</h2><ul>${p.sources.map(s => `<li><a href="${escape(s.url)}" rel="noopener noreferrer">${escape(s.label)}</a></li>`).join('')}</ul>` : '') + '</article>';
    const article: Record<string, unknown> = { '@type': 'BlogPosting', headline: p.title, description: p.summary, dateModified: p.updated,
      mainEntityOfPage: path, publisher: { '@id': '#organization' }, ...(p.date ? { datePublished: p.date } : {}),
      ...(p.cover ? { image: p.cover.url } : {}), author: p.author ? { '@type': 'Person', name: p.author } : { '@id': '#organization' } };
    return { meta, html, schema: [article, crumbs([['Ana sayfa', '/'], ['Blog', '/blog'], [p.title, path]])] };
  }
  const ref = path.match(/^\/referanslar\/([a-z0-9-]{1,80})$/);
  if (ref) {
    const r = data.reference(ref[1]);
    if (!r) return null;
    const html = `<article><p><a href="/referanslar">Referanslar</a></p><h1>${escape(r.title)}</h1><p>${escape(r.kind)}</p><p>${escape(r.summary)}</p>`
      + r.sections.map(s => `<h2>${escape(s.heading)}</h2><p>${escape(s.body)}</p>`).join('')
      + (r.preview && /^https:/.test(r.preview.href) ? `<p><a href="${escape(r.preview.href)}" rel="noopener noreferrer">${escape(r.preview.label)}</a></p>` : '') + '</article>';
    return { meta: { title: r.title + ' · Referanslar' + SITE, description: r.summary, image: r.cover?.url }, html,
      schema: [crumbs([['Ana sayfa', '/'], ['Referanslar', '/referanslar'], [r.title, path]])] };
  }
  if (!Object.hasOwn(routes, path)) return null;
  const meta = routes[path];
  let html = `<h1>${escape(meta.h1 ?? meta.title.replace(SITE, ''))}</h1><p>${escape(meta.description)}</p>` + (meta.body ?? []).map(p => `<p>${escape(p)}</p>`).join('');
  const schema: object[] = [];
  if (path === '/blog') html += `<ul>${data.posts().map(p => `<li><a href="/blog/${p.slug}">${escape(p.title)}</a> — ${escape(p.summary)}</li>`).join('')}</ul>`;
  if (path === '/referanslar') html += `<ul>${data.references().map(r => `<li><a href="/referanslar/${r.slug}">${escape(r.title)}</a> — ${escape(r.kind)}</li>`).join('')}</ul>`;
  if (meta.kind === 'service') {
    const name = meta.h1 ?? meta.title.replace(SITE, '');
    schema.push({ '@type': 'Service', name, description: meta.description, provider: { '@id': '#organization' }, areaServed: { '@type': 'City', name: 'İstanbul' } },
      crumbs([['Ana sayfa', '/'], [name, path]]));
  }
  return { meta, html, schema };
}

/** Links every page carries in its server HTML: the nine services and the company pages. */
const nav = (data: Data) => `<nav aria-label="Site"><ul>${[...data.services.map(s => [s.name, s.path]), ['Referanslar', '/referanslar'], ['Blog', '/blog'], ['Kurumsal', '/hakkimizda'], ['İletişim', '/iletisim']]
  .map(([name, href]) => `<li><a href="${href}">${escape(name)}</a></li>`).join('')}</ul></nav>`;

export function renderHead(shell: string, meta: Meta, o: { path: string; indexing: boolean; site?: string }) {
  const site = o.site?.replace(/\/+$/, '');
  // Pages without their own cover share the brand card.
  const own = meta.image ?? '/og-default.png';
  const image = site ? site + own : own;
  const tags = [
    `<meta property="og:type" content="${o.path.startsWith('/blog/') ? 'article' : 'website'}"/>`, `<meta property="og:site_name" content="DDO — Deniz Digital Operate"/>`,
    `<meta property="og:locale" content="tr_TR"/>`,
    `<meta property="og:title" content="${escape(meta.title)}"/>`, `<meta property="og:description" content="${escape(meta.description)}"/>`,
    image ? `<meta property="og:image" content="${escape(image)}"/>` : '', `<meta name="twitter:card" content="summary_large_image"/>`,
    o.indexing && site ? `<link rel="canonical" href="${escape(site + (o.path === '/' ? '/' : o.path))}"/>` : '',
    o.indexing && site ? `<meta property="og:url" content="${escape(site + (o.path === '/' ? '/' : o.path))}"/>` : '',
    o.indexing ? '' : `<meta name="robots" content="noindex, nofollow"/>`,
  ].filter(Boolean).join('');
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${escape(meta.description)}"/>`)
    .replace('</head>', tags + '</head>');
}

/** Full page: head, structured data and the server-rendered content inside #root. */
export function renderPage(shell: string, found: Page | null, o: { path: string; indexing: boolean; site?: string; data: Data }) {
  const meta = found?.meta ?? { title: 'Sayfa bulunamadı · DDO', description: 'Aradığınız sayfa bulunamadı.' };
  const site = o.site?.replace(/\/+$/, '') ?? '';
  const absolute = (value: unknown): unknown => typeof value === 'string' && value.startsWith('/') ? site + value
    : Array.isArray(value) ? value.map(absolute) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === '@id' ? site + '/' + String(v) : absolute(v)])) : value;
  const organization = { '@type': 'Organization', '@id': '#organization', name: BUSINESS.name, alternateName: BUSINESS.short, url: '/', logo: '/icon-512.png',
    sameAs: verifiedProfiles(), areaServed: { '@type': 'City', name: 'İstanbul' } };
  const graph = found ? [organization, ...found.schema] : [];
  const ld = graph.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': absolute(graph) }).replace(/</g, '\\u003c')}</script>` : '';
  const body = found ? `<div class="ssr">${nav(o.data)}<main>${found.html}</main></div>`
    : `<div class="ssr"><main><h1>Bu sayfa bulunamadı.</h1><p><a href="/">Ana sayfaya dön</a></p></main></div>`;
  return renderHead(shell, meta, o).replace('</head>', ld + '</head>').replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export const robotsTxt = (indexing: boolean) => indexing && process.env.SITE_URL
  ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${process.env.SITE_URL.replace(/\/+$/, '')}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n';

export function sitemapXml(routes: Routes, entries: { path: string; updated: string }[]) {
  const site = (process.env.SITE_URL ?? '').replace(/\/+$/, '');
  const urls = [...Object.keys(routes).map(path => ({ path, updated: '' })), ...entries];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u =>
    `  <url><loc>${escape(site + (u.path === '/' ? '/' : u.path))}</loc>${u.updated ? `<lastmod>${u.updated.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}
