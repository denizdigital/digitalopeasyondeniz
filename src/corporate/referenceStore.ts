import { useEffect, useState } from 'react';
import { SEED_REFERENCES, SEED_REFERENCES_2 } from '../../server/seed';

// References come from the server (managed in /admin). Only published records are ever returned by the public API.
// When the site runs without its server (a static-only preview), the projects that existed before the panel are shown instead.
export type RefImage = { url: string; alt: string };
export type RefCard = { slug: string; title: string; category: string; kind: string; summary: string; disciplines: string[]; cover: RefImage | null; logo: RefImage | null; stage?: 'completed' | 'in_progress'; publishedAt: string | null };
export type RefDetail = RefCard & { sections: { heading: string; body: string }[]; gallery: RefImage[]; preview: { label: string; href: string } | null };

// Offline fallback: the published projects in the order the home page shows them.
const fallback: RefDetail[] = [...SEED_REFERENCES_2.filter(r => r.status === 'published'), ...SEED_REFERENCES]
  .map(({ domain: _d, visualNote: _v, status: _s, ...r }) => ({ ...r, publishedAt: null }));
const card = ({ sections: _s, gallery: _g, preview: _p, ...rest }: RefDetail): RefCard => rest;

async function get<T>(url: string): Promise<T | 'missing' | 'offline'> {
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (response.status === 404 && response.headers.get('content-type')?.includes('json')) return 'missing';
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return 'offline';
    return await response.json() as T;
  } catch { return 'offline'; }
}

let listing: Promise<RefCard[]> | null = null;
export function loadReferences() {
  return listing ??= get<{ references: RefCard[] }>('/api/references').then(r => typeof r === 'string' ? fallback.map(card) : r.references);
}
let home: Promise<(RefCard | null)[]> | null = null;
export function loadHomeReferences() {
  return home ??= get<{ slots: (RefCard | null)[] }>('/api/home-references')
    .then(r => typeof r === 'string' ? ['nobetci-kepenk', 'lumo-puppies', 'gokirmak-insaat'].map(slug => { const p = fallback.find(x => x.slug === slug); return p ? card(p) : null; }) : r.slots);
}
export async function loadReference(slug: string): Promise<RefDetail | null> {
  const r = await get<RefDetail>('/api/references/' + encodeURIComponent(slug));
  if (r === 'missing') return null;
  if (r === 'offline') return fallback.find(p => p.slug === slug) ?? null;
  return r;
}

export function useReferences() {
  const [list, setList] = useState<RefCard[] | null>(null);
  useEffect(() => { let live = true; loadReferences().then(r => { if (live) setList(r); }); return () => { live = false; }; }, []);
  return list;
}
export function useHomeReferences() {
  const [slots, setSlots] = useState<(RefCard | null)[] | null>(null);
  useEffect(() => { let live = true; loadHomeReferences().then(r => { if (live) setSlots(r); }); return () => { live = false; }; }, []);
  return slots;
}
export const refCover = (r: RefCard) => r.cover?.url ?? '/brand/ddo-shell.webp';
