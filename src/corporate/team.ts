// Team cards for the Kurumsal page. Three people are named by the owner (27.11.2026); every other area shows its role
// only, marked as open, until a real name and photo are confirmed. No AI portrait is ever attached to a real name.
// To add a photo: put the file in public/team/ and set `photo` (e.g. '/team/emir-deniz.webp').
export type Member = { name: string | null; role: string; areas: string[]; photo: string | null };
export const TEAM: Member[] = [
  { name: 'Emir Deniz', role: 'Kurucu', areas: ['Strateji', 'Proje yönetimi'], photo: null },
  { name: 'Salih Can', role: 'E-Ticaret Operasyon Uzmanı', areas: ['E-Ticaret'], photo: null },
  { name: 'Umut Gökırmak', role: 'Yazılım Geliştirici', areas: ['UI/UX & Yazılım'], photo: null },
  { name: null, role: 'Reklam Uzmanı', areas: ['Sosyal Medya Reklamları', 'Google Ads'], photo: null },
  { name: null, role: 'SEO & GEO Uzmanı', areas: ['SEO & GEO'], photo: null },
  { name: null, role: 'Kreatif Prodüksiyon', areas: ['Kreatif Prodüksiyon', 'Drone Çekimi'], photo: null },
  { name: null, role: 'Marka Tasarımcısı', areas: ['Marka & Kurumsal Kimlik'], photo: null },
  { name: null, role: 'Otomasyon Uzmanı', areas: ['AI Otomasyon'], photo: null },
];
export const initials = (name: string) => name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toLocaleUpperCase('tr');
