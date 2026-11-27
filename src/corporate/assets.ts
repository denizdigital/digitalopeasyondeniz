// Image slots waiting for produced assets (work/visual-requests.json). Each line names the request id;
// when Codex delivers the file to its targetPath, replace the temporary path here.
export const HOME_IMAGES = {
  whyTeam: '/services/workspace.webp', // home-why-backgrounds → /home/generated/why-team.webp
  // One background per service square (home-service-hover → /home/generated/why-{software,seo,creative,automation}.webp).
  whyServices: { software: '/services/software.webp', seo: '/services/seo.webp', creative: '/worlds/camera.webp', automation: '/services/automation.webp' } as Record<string, string>,
  // "Yayından sonra": its own pair, different from the section above (home-after-hover → /home/generated/after-launch{,-hover}.webp).
  whyAfter: '/services/ads.webp',
  whyAfterHover: '/services/social/why-content.webp',
};

// Creative production. `loop` stays null until real footage is delivered (request: creative-loop); a still is never shown as video.
export const CREATIVE: { poster: string; loop: { desktop: string; mobile?: string } | null; solutions: string[]; process: string[] } = {
  // Licensed stock clip (Mixkit, Stock Video Free License; public/services/video/SOURCES.txt) until DDO's own film arrives.
  poster: '/services/video/creative-loop-poster.webp',
  loop: { desktop: '/services/video/creative-loop.mp4' },
  // Temporary production-context photos (creative-process-photos); one per item, in list order.
  solutions: ['/services/print.webp', '/services/type.webp', '/services/lens.webp', '/services/workspace.webp', '/worlds/camera.webp', '/services/editor.webp', '/services/meta/box-video.webp', '/services/social/why-content.webp'],
  process: ['/services/print.webp', '/services/social/why-planning.webp', '/worlds/camera.webp', '/services/editor.webp', '/services/social/why-content.webp'],
};

// SEO & GEO hero: separately art-directed desktop/mobile images generated on 2026-11-24.
export const SEO_HERO = {
  desktop: '/services/generated/seo-geo-hero-desktop.webp',
  mobile: '/services/generated/seo-geo-hero-mobile.webp',
};

// Google Ads (request google-ads-visuals). Temporary existing stills.
export const GOOGLE_ADS = {
  assurance: '/services/ads.webp', // → /services/generated/ads-assurance.webp
  invalid: '/services/circuit.webp', // → /services/generated/ads-invalid-traffic.webp
};

// UI/UX & Yazılım (requests software-difference-4, software-security-docs). One different still per stage/document.
export const SOFTWARE = {
  difference: ['/services/print.webp', '/services/software.webp', '/services/editor.webp', '/services/desktop.webp'], // → /services/generated/software-step-0{1..4}.webp
  security: ['/services/circuit.webp', '/concepts/intelligence.webp', '/services/social/why-planning.webp'], // → /services/generated/security-*.webp
  // Hero laptop screens: real page captures of DDO's own web references (27.11.2026, scripts/capture-reference-sites.mjs).
  heroSites: [
    { src: '/references/sites/nobetci-kepenk/scroll.webp', label: 'Nöbetçi Kepenk' },
    { src: '/references/sites/lumo-puppies/scroll.webp', label: 'Lumo Puppies' },
    { src: '/references/sites/medcezir-cicekcilik/scroll.webp', label: 'Medcezir Çiçekçilik' },
    { src: '/references/sites/sessiz-teknoloji/scroll.webp', label: 'Sessiz Teknoloji' },
  ],
  // Process 01–06 (software-process-6) → /services/software/process-0{1..6}-*.webp. Temporary: six different existing stills.
  process: ['/services/social/why-planning.webp', '/services/type.webp', '/services/software.webp', '/services/editor.webp', '/services/circuit.webp', '/references/sites/gokirmak-insaat/desktop.webp'],
};

// E-Ticaret (request commerce-cards). Temporary existing stills, one per card in list order.
export const COMMERCE = {
  services: ['/services/workspace.webp', '/services/software.webp', '/services/desktop.webp', '/services/editor.webp', '/services/meta/box-catalog.webp'],
  solutions: ['/services/architecture.webp', '/services/meta/box-lead.webp', '/services/ads.webp', '/services/print.webp', '/services/meta/box-catalog.webp', '/brand/identity-table.webp', '/worlds/product.webp', '/services/seo.webp'],
};

// Growth scene (27.11: the black folder was cancelled). Card pictures in order Tasarlanır / Yönetilir / Geliştirilir
// (request growth-cards-3 → /home/generated/growth-{designed,managed,developed}.webp). Temporary: the nearest existing stills.
export const GROWTH_CARDS = ['/services/software.webp', '/services/social/why-planning.webp', '/services/ads.webp'];
// Studio backdrop plate (growth-studio-background). null → the CSS studio (floor, paper sweep, drifting light) carries the scene alone.
export const GROWTH_STUDIO: { desktop: string | null; mobile: string | null } = { desktop: null, mobile: null };

// Brand identity hero (request brand-studio-route): one continuous camera route through one studio, scrubbed by the scroll.
// `video` stays null until the footage exists; meanwhile the route frames points of one coherent studio still.
// Chapter focus points are [x %, y %, scale] inside that still.
export const BRAND_STUDIO: { video: { desktop: string; mobile?: string; poster: string } | null; layers: { src: string; alt: string }[] } = {
  video: null, // → { desktop: '/brand/studio-route-desktop.mp4', mobile: '/brand/studio-route-mobile.mp4', poster: '/brand/studio-route-poster.webp' }
  layers: [{ src: '/brand/identity-table.webp', alt: 'Kartvizit, antetli kâğıt, çanta, dizüstü bilgisayar, kutu ve telefondan oluşan kurumsal kimlik uygulamaları bir stüdyo masasında' }],
};
// "Uygulamadan Seçtiklerimiz" (request brand-applications → /brand/applications/*.webp). Sample applications, not client work.
export const BRAND_APPLICATIONS = ['/brand/identity-table.webp', '/brand/identity-studio.webp', '/services/print.webp', '/services/type.webp',
  '/brand/identity-studio-mobile.webp', '/services/social/why-content.webp', '/services/meta/box-catalog.webp', '/services/social/why-planning.webp'];

// Drone page (requests drone-flight, drone-model). Licensed stock clips until DDO's own flights arrive (public/drone/SOURCES.txt).
// Each layer: poster still + clip scrubbed by the scroll. `kinds`: one picture per "Ne çekiyoruz?" card.
export const DRONE = {
  layers: [
    { src: '/drone/flight-land.webp', video: '/drone/flight-land.mp4', alt: 'Tarım arazisi üzerinde drone kamerasından ileri uçuş' },
    { src: '/drone/flight-city.webp', video: '/drone/flight-city.mp4', alt: 'Şehir üzerinde drone kamerasından görünüm' },
    { src: '/drone/flight-interior.webp', video: '/drone/flight-interior.mp4', alt: 'Bir restoranın içinde yavaş kamera geçişi' },
  ],
  kinds: ['/drone/flight-land.webp', '/drone/flight-city.webp', '/drone/flight-interior.webp'],
};

// AI Otomasyon (request automation-scenarios → /services/automation/*.webp). Temporary existing stills, one per scenario.
export const AUTOMATION = {
  hero: '/services/automation.webp',
  scenarios: ['/services/print.webp', '/services/meta/box-catalog.webp', '/services/social/why-content.webp', '/services/social/why-planning.webp'],
};

// Interim pages (request temporary-pages). Existing stills until produced images arrive.
export const INTERIM = {
  drone: { hero: '/worlds/drone.webp', steps: ['/services/architecture.webp', '/services/social/why-planning.webp', '/services/editor.webp'] },
  automation: { hero: '/services/automation.webp', steps: ['/services/print.webp', '/services/circuit.webp', '/concepts/manage.webp'] },
  about: { hero: '/services/workspace.webp' },
  contact: { hero: '/brand/identity-table.webp' },
};
