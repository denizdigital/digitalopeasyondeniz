import type { ReactNode } from 'react';

// Line glyphs on a 24-unit grid; one stroke weight across the pages.
export const glyphs: Record<string, ReactNode> = {
  manager: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 15l3-4 3 2 4-5"/></>,
  pixel: <><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13v7M13 16.5h7"/></>,
  api: <><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></>,
  suite: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M8 5v14"/></>,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/></>,
  whatsapp: <><path d="M5 19l1.2-3.6A8 8 0 1 1 9 18.6Z"/><path d="M9.5 9.5c.4 2.2 2.3 4.4 5 5"/></>,
  analytics: <><path d="M6 20V12M12 20V6M18 20v-5"/></>,
  facebook: <><path d="M14 21v-7h3l.5-3.5H14V8.6c0-1 .4-1.6 1.7-1.6H18V4a20 20 0 0 0-2.7-.2c-2.8 0-4.3 1.6-4.3 4.4v2.3H8V14h3v7"/></>,
  reels: <><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M4 9h16M9 4l2.5 5M14 4l2.5 5M10.5 12.5v4.5l4-2.25Z"/></>,
  messenger: <><path d="M12 3.5c-4.8 0-8.5 3.5-8.5 8 0 2.5 1.2 4.7 3 6.1v3l2.8-1.6c.9.3 1.8.4 2.7.4 4.8 0 8.5-3.5 8.5-8s-3.7-7.9-8.5-7.9Z"/><path d="M7.5 13.5l3-3 2.5 2 3.5-3"/></>,
  linkedin: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/></>,
  tiktok: <><path d="M13.5 4v10.5a3.5 3.5 0 1 1-3.5-3.5M13.5 4c.4 2.4 2 4 4.5 4.2"/></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4.2-2.5Z"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></>,
  globe: <><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5Z"/></>,
  code: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></>,
  layers: <><path d="M12 4l8.5 4.5L12 13 3.5 8.5Z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/></>,
  shield: <><path d="M12 3.5l7 2.5v5.5c0 4.4-2.9 8-7 9.5-4.1-1.5-7-5.1-7-9.5V6Z"/><path d="M9 12l2 2 4-4"/></>,
  speed: <><path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 16l4-5"/></>,
  cart: <><path d="M3.5 4.5h2.5l2.2 10.5h9.6l2-7.5H7.2"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="17" cy="19" r="1.2"/></>,
  card: <><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 14.5h4"/></>,
  truck: <><path d="M3 6.5h11v9H3ZM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></>,
  camera: <><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></>,
  film: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></>,
  mic: <><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/></>,
  pen: <><path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16Z"/><path d="M14 7l3 3"/></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.3-1.7-1.3-3 0-1 .8-1.8 1.9-1.8H17a3.5 3.5 0 0 0 3.5-3.5c0-3.9-3.8-7-8.5-7Z"/><circle cx="8" cy="11" r=".8"/><circle cx="11" cy="7.5" r=".8"/><circle cx="15.5" cy="8" r=".8"/></>,
  type: <><path d="M5 6.5V5h14v1.5M12 5v14M9 19h6"/></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></>,
  chat: <><path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9.5h8M8 12.5h5"/></>,
  users: <><circle cx="9" cy="8" r="3.5"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c1.7.7 2.8 2.6 3 5.5"/></>,
  audience: <><circle cx="9" cy="8" r="3.5"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c1.7.7 2.8 2.6 3 5.5"/></>,
  creative: <><path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16Z"/><path d="M14 7l3 3"/></>,
  budget: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M15 9.5c-.5-1-1.6-1.6-3-1.6-1.8 0-3 .9-3 2.1 0 2.9 6 1.4 6 4.2 0 1.2-1.3 2.1-3 2.1-1.5 0-2.7-.7-3.1-1.8"/></>,
  measure: <><path d="M4 19h16M6 15l4-5 3 3 5-7"/><circle cx="18" cy="6" r="1.3"/></>,
  target: <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></>,
  doc: <><path d="M6 3.5h8l4 4v13H6Z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/></>,
  spark: <><path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8Z"/><path d="M18.5 16v4M16.5 18h4"/></>,
  check: <><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.6 2.6L16 9.5"/></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  chevron: <><path d="M6 9l6 6 6-6"/></>,
  drone: <><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 8l2.5 2.5M16 8l-2.5 2.5M8 16l2.5-2.5M16 16l-2.5-2.5"/><rect x="10" y="10" width="4" height="4" rx="1"/></>,
  flow: <><rect x="3.5" y="4" width="6" height="5" rx="1.5"/><rect x="14.5" y="10" width="6" height="5" rx="1.5"/><rect x="3.5" y="15" width="6" height="5" rx="1.5"/><path d="M9.5 6.5h2.5a2 2 0 0 1 2 2v4M9.5 17.5h2.5a2 2 0 0 0 2-2v-3"/></>,
};
export const Glyph = ({ name, className }: { name: string; className?: string }) =>
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name] ?? glyphs.spark}</svg>;


// One icon per service, shared by the home page, footer badges and menus.
export const SERVICE_GLYPH: Record<string, string> = { meta: 'audience', ads: 'target', software: 'code', drone: 'drone', creative: 'camera', seo: 'search', commerce: 'cart', automation: 'flow', brand: 'palette' };
