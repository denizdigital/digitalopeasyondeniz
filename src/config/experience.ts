import { FINALE_START, SEPARATION_START, STORY_DISTANCE, TILES_START } from './timing';
// Opening chapters. `stop` is the scroll fraction the scene navigation returns to.
export const SCENES = [
  { id: '01', label: 'Başlangıç', title: 'Deniz Digital Operate', description: 'Reklam, yazılım, kreatif ve otomasyon. Tek bir dijital operasyon.', stop: 0 },
  { id: '02', label: 'Yüzey', title: 'Birlikte, daha güçlü.', description: 'Farklı uzmanlıklar. Aynı hedef.', stop: .25 * SEPARATION_START / STORY_DISTANCE },
  { id: '03', label: 'Bağlantı', title: 'Her birleşimde aynı ışık.', description: 'Reklam, yazılım, kreatif ve otomasyon tek bir sistemde buluşur.', stop: .97 * SEPARATION_START / STORY_DISTANCE },
  { id: '04', label: 'Ayrışma', title: 'Dokuz uzmanlık. Tek sistem.', description: 'Her parça kendi alanında güçlü. Birlikte daha fazlası.', stop: (TILES_START - .05) / STORY_DISTANCE },
  { id: '05', label: 'Hizmetler', title: 'Dokuz hizmet.', description: 'Bir kareye dokunun, hizmete geçin.', stop: (FINALE_START - .1) / STORY_DISTANCE },
  { id: '08', label: 'Büyüme', title: 'Büyüme tesadüf değildir.', description: 'Tasarlanır. Yönetilir. Geliştirilir.', stop: 1 },
] as const;
export const SERVICES = [
  { id: 'meta', slug: 'sosyal-medya-reklamlari', short: 'SOSYAL MEDYA', name: 'Sosyal Medya Reklamları' },
  { id: 'ads', slug: 'ads', short: 'GOOGLE ADS', name: 'Google Ads & Reklam Yönetimi' },
  { id: 'software', slug: 'software', short: 'UI/UX', name: 'UI/UX & Yazılım' },
  { id: 'drone', slug: 'drone', short: 'DRONE', name: 'Drone Çekimi' },
  { id: 'creative', slug: 'creative', short: 'KREATİF', name: 'Kreatif Prodüksiyon' },
  { id: 'seo', slug: 'seo-geo', short: 'SEO & GEO', name: 'SEO & GEO' },
  { id: 'commerce', slug: 'commerce', short: 'E-TİCARET', name: 'E-Ticaret' },
  { id: 'automation', slug: 'automation', short: 'AI OTOMASYON', name: 'AI Otomasyon' },
  { id: 'brand', slug: 'brand', short: 'MARKA', name: 'Marka & Kurumsal Kimlik' },
] as const;
export type ServiceId = typeof SERVICES[number]['id'];
// Public address of a service page. Renamed services moved to descriptive slugs; the old ids redirect.
export const servicePath = (id: string) => '/hizmetler/' + (SERVICES.find(s => s.id === id)?.slug ?? id);
// The first screen is sticky; the rest maps native scroll to the opening timeline.
export const VIEWPORT = { breakpoint: 768, mobileDpr: 1.5, desktopDpr: 1.75, lowPowerDpr: 1, scrollScreens: 1 + STORY_DISTANCE * .5 };
export const REVEAL = { logoHold: .55, logoFade: .5, descent: 1.35, scrub: .35 };
export interface MotionState { progress: number; arrival: number; turn: number; opening: number; bridge: number; presentation: number; logoOpacity: number; integration: number; finale: number; growth: number }
export const initialMotion = (): MotionState => ({ progress: 0, arrival: 0, turn: 0, opening: 0, bridge: 0, presentation: 0, logoOpacity: 1, integration: 0, finale: 0, growth: 0 });



