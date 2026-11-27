import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { handleApi } from './server/api';
import { originals, services } from './src/corporate/content';

// The same API the production server runs (server/start.ts), mounted in development and `vite preview`.
const api: Connect.NextHandleFunction = (req, res, next) => { handleApi(req, res).then(done => { if (!done) next(); }, next); };
// The admin shell is its own page in development too.
const adminPage: Connect.NextHandleFunction = (req, _res, next) => { if (/^\/admin(\/|$)/.test(req.url ?? '')) req.url = '/admin.html'; next(); };

// Known pages with their titles and descriptions, written next to the build for the server's metadata and 404 decisions.
function routes() {
  const site = ' · DDO';
  const r: Record<string, { title: string; description: string; image?: string; h1?: string; body?: string[]; kind?: 'service' }> = {
    '/': { title: 'DDO — Deniz Digital Operate', description: 'Reklam, yazılım, kreatif ve otomasyonu bir arada yöneten dijital operasyon ortağınız.' },
    '/referanslar': { title: 'Referanslar' + site, description: 'DDO’nun tasarım, yazılım ve prodüksiyon projeleri.' },
    '/blog': { title: 'Blog' + site, description: 'Reklamdan üretime, dijital bir operasyonun gündelik kararları.' },
    '/ddo-originals': { title: 'DDO Originals' + site, description: 'Işık, mekân ve kurgu üzerine görsel çalışmalar.' },
    '/hakkimizda': { title: 'Kurumsal' + site, description: 'Bir reklamın vaadi, açıldığı sayfa ve arkasındaki operasyon aynı işi anlatmalı. DDO bu parçaları birlikte tasarlar.' },
    '/iletisim': { title: 'İletişim' + site, description: 'Projenizi anlatın; işletmenizi ve önceliğinizi seçerek DDO’ya proje talebi gönderin.' },
    '/hizmetler/sosyal-medya-yonetimi': { title: 'Sosyal Medya Yönetimi' + site, description: 'Planlı içerik, topluluk yönetimi ve raporlama.' },
  };
  for (const s of services) r['/hizmetler/' + s.slug] = { title: s.name + site, description: s.intro, h1: s.name, kind: 'service',
    body: s.work.map(([heading, text]) => heading + ': ' + text) };
  for (const o of originals) r['/ddo-originals/' + o.slug] = { title: o.title + site, description: o.intro };
  return r;
}

export default defineConfig({
  plugins: [react(), {
    name: 'ddo-server',
    configureServer(server) { server.middlewares.use(api); server.middlewares.use(adminPage); },
    configurePreviewServer(server) { server.middlewares.use(api); server.middlewares.use(adminPage); },
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'routes.json', source: JSON.stringify(routes(), null, 1) }); },
  }],
  build: { rollupOptions: {
    input: { main: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin.html') },
    output: {
      onlyExplicitManualChunks: true,
      manualChunks(id) {
        const path = id.replaceAll('\\', '/');
        if (/\/node_modules\/(react|react-dom|scheduler)\//.test(path)) return 'react-core';
        if (/\/node_modules\/(three|@react-three\/fiber)\//.test(path)) return 'three-engine';
        if (path.includes('/node_modules/gsap/')) return 'motion';
      },
    },
  } },
});
