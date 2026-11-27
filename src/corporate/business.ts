// Single source for DDO's business details and contact channels: footer, menu, contact page and the server's structured data.
// Only verified values are filled in. Phone, e-mail and address stay null until the owner confirms them
// (27.11.2026: none found for DDO; the number in 2026-11-21/meta belongs to the client Best Metal).
export const BUSINESS = {
  name: 'Deniz Digital Operate',
  short: 'DDO',
  area: 'İstanbul genelinde hizmet veriyoruz.',
  phone: null as null | { display: string; e164: string },      // e.g. { display: '0… … .. ..', e164: '+90…' } → tel:
  email: null as null | string,                                  // → mailto:
  address: null as null | string,                                // no physical office address is published
};

// Contact shortcuts. `verified: false` channels point at the platform's own home page at the owner's request
// (27.11.2026) until DDO's account or number is known; they are labelled as such and never shown as DDO's account.
// To go live: set href to the real account (WhatsApp: https://wa.me/<number>) and verified: true.
export type Channel = { id: 'instagram' | 'linkedin' | 'tiktok' | 'whatsapp' | 'form'; label: string; href: string; verified: boolean; handle?: string; external: boolean };
export const CHANNELS: Channel[] = [
  { id: 'instagram', label: 'Instagram', handle: '@denizdigitaloperate', href: 'https://www.instagram.com/denizdigitaloperate/', verified: true, external: true },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/', verified: false, external: true },
  { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/', verified: false, external: true },
  { id: 'whatsapp', label: 'WhatsApp', href: 'https://www.whatsapp.com/', verified: false, external: true },
  { id: 'form', label: 'Form', href: '/iletisim#proje-formu', verified: true, external: false },
];
/** Accessible name that says where the link really goes. */
export const channelLabel = (c: Channel) => c.id === 'form' ? 'İletişim formuna git'
  : c.verified ? `DDO ${c.label} hesabı (yeni sekmede açılır)` : `${c.label} platformunu aç — DDO hesabı henüz eklenmedi (yeni sekmede açılır)`;
/** Verified public profiles, for Organization.sameAs. */
export const verifiedProfiles = () => CHANNELS.filter(c => c.verified && c.external).map(c => c.href);
export const phoneHref = (p: { e164: string }) => 'tel:' + p.e164;
