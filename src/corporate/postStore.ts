import { useEffect, useState } from 'react';
import { SEED_POSTS } from '../../server/seed-posts';

// Blog posts come from the server (managed in /admin); the public API returns published posts only.
// Without the server (a static-only preview) the posts that existed before the panel are shown instead.
export type PostCard = { slug: string; title: string; summary: string; cover: { url: string; alt: string } | null; category: string; tags: string[]; service: string; date: string | null };
export type PostDetail = PostCard & { body: string; author: string; sources: { label: string; url: string }[]; updated: string | null };

const fallback: PostDetail[] = SEED_POSTS.map(p => ({ ...p, updated: null }));
const card = ({ body: _b, author: _a, sources: _s, updated: _u, ...rest }: PostDetail): PostCard => rest;

async function get<T>(url: string): Promise<T | 'missing' | 'offline'> {
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (response.status === 404 && response.headers.get('content-type')?.includes('json')) return 'missing';
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return 'offline';
    return await response.json() as T;
  } catch { return 'offline'; }
}

let listing: Promise<PostCard[]> | null = null;
export const loadPosts = () => listing ??= get<{ posts: PostCard[] }>('/api/posts').then(r => typeof r === 'string' ? fallback.map(card) : r.posts);
export async function loadPost(slug: string): Promise<PostDetail | null> {
  const r = await get<PostDetail>('/api/posts/' + encodeURIComponent(slug));
  if (r === 'missing') return null;
  if (r === 'offline') return fallback.find(p => p.slug === slug) ?? null;
  return r;
}
export function usePosts() {
  const [list, setList] = useState<PostCard[] | null>(null);
  useEffect(() => { let live = true; loadPosts().then(r => { if (live) setList(r); }); return () => { live = false; }; }, []);
  return list;
}
export const postCover = (p: PostCard) => p.cover?.url ?? '/services/type.webp';
export const formatDate = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
