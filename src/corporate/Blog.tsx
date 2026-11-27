import { useEffect, useState } from 'react';
import { services } from './content';
import { servicePath } from '../config/experience';
import { NotFound } from './NotFound';
import { RichText } from './RichText';
import { formatDate, loadPost, loadPosts, postCover, usePosts, type PostCard, type PostDetail } from './postStore';

// Blog list and post pages. Content is managed in /admin and read from the public API.
export function BlogGrid({ items }: { items: PostCard[] }) {
  return <div className="co-story-grid co-grid-blog">{items.map(p => <a className="co-story" key={p.slug} href={'/blog/' + p.slug}>
    <div className="co-picture"><img data-pan="" src={postCover(p)} alt="" loading="lazy" decoding="async"/></div>
    <div className="co-story-info"><small>{p.category}{p.date && <> · <time dateTime={p.date}>{formatDate(p.date)}</time></>}</small><h3>{p.title}<span aria-hidden="true">↗</span></h3></div>
  </a>)}</div>;
}
export function BlogList() {
  const posts = usePosts();
  if (!posts) return <div className="co-wrap co-block ref-loading" role="status" aria-live="polite">Yazılar yükleniyor…</div>;
  return <div className="co-wrap co-block">{posts.length ? <BlogGrid items={posts}/> : <p>Henüz yayında yazı yok.</p>}</div>;
}

export function BlogPostRoute({ slug, head }: { slug: string; head: (title: string, subtitle: string) => React.ReactNode }) {
  const [post, setPost] = useState<PostDetail | null | undefined>(undefined);
  const [next, setNext] = useState<PostCard | null>(null);
  useEffect(() => {
    let live = true;
    loadPost(slug).then(p => { if (live) setPost(p); });
    loadPosts().then(list => {
      if (!live || list.length < 2) return;
      const i = list.findIndex(p => p.slug === slug);
      setNext(list[(i + 1) % list.length]);
    });
    return () => { live = false; };
  }, [slug]);
  useEffect(() => {
    if (post === undefined) return;
    document.title = (post ? post.title : 'Sayfa bulunamadı') + ' · DDO';
    if (post) document.querySelector('meta[name="description"]')?.setAttribute('content', post.summary);
  }, [post]);
  if (post === undefined) return <div className="co-wrap co-block ref-loading" role="status" aria-live="polite">Yazı yükleniyor…</div>;
  if (!post) return <NotFound/>;
  const related = services.find(s => s.id === post.service);
  return <>{head(post.title, post.summary)}<div className="co-wrap">
    <div className="co-cover"><div className="co-picture"><img data-pan="" src={postCover(post)} alt={post.cover?.alt ?? ''} fetchPriority="high"/></div></div>
    <div className="co-reading">
      <aside>{post.category}{post.date && <time dateTime={post.date}>{formatDate(post.date)}</time>}{post.author && <span>{post.author}</span>}</aside>
      <article className="co-rich">
        <RichText source={post.body}/>
        {related && <p className="co-related">İlgili hizmet: <a href={servicePath(related.id)}>{related.name}</a></p>}
        {post.sources.length > 0 && <section className="co-sources"><h2>Kaynaklar</h2><ul>{post.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul></section>}
        {next && next.slug !== post.slug && <a className="co-text-link" href={'/blog/' + next.slug}>Sıradaki · {next.title} →</a>}
      </article>
    </div>
  </div></>;
}
