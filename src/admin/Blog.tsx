import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { SERVICES } from '../config/experience';
import { RichText } from '../corporate/RichText';
import { ApiError, call, upload, type Post, type PostDraft, type Redirect } from './api';
import { ImageField, toSlug } from './AdminApp';

// Blog management: list, editor with a formatting toolbar and live preview, publishing, deletion and slug redirects.
const errorText = (e: unknown) => e instanceof ApiError ? e.message : 'Beklenmeyen bir hata oluştu.';
const today = () => new Date().toISOString().slice(0, 10);
const empty = (): PostDraft => ({ title: '', slug: '', summary: '', body: '', cover: null, category: '', tags: [], service: '', author: '', date: today(), sources: [], seoTitle: '', seoDescription: '', status: 'draft' });

export function BlogAdmin({ flash, onError }: { flash: (text: string) => void; onError: (text: string) => void }) {
  const [posts, setPosts] = useState<Post[] | null>(null), [redirects, setRedirects] = useState<Redirect[]>([]);
  const [editing, setEditing] = useState<Post | 'new' | null>(null);
  const load = useCallback(async () => {
    try { const data = await call<{ posts: Post[]; redirects: Redirect[] }>('GET', '/api/admin/posts'); setPosts(data.posts); setRedirects(data.redirects); }
    catch (e) { onError(errorText(e)); }
  }, [onError]);
  useEffect(() => { void load(); }, [load]);
  if (editing) return <PostEditor initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)}
    onSaved={async p => { await load(); setEditing(null); flash(`“${p.title}” kaydedildi${p.status === 'published' ? ' ve yayında' : ' (taslak)'}.`); }}/>;
  return <PostList posts={posts} redirects={redirects} onNew={() => setEditing('new')} onEdit={setEditing}
    onDeleted={async title => { await load(); flash(`“${title}” silindi.`); }} onRedirects={setRedirects} onError={onError}/>;
}

function PostList({ posts, redirects, onNew, onEdit, onDeleted, onRedirects, onError }: { posts: Post[] | null; redirects: Redirect[]; onNew: () => void; onEdit: (p: Post) => void;
  onDeleted: (title: string) => void; onRedirects: (r: Redirect[]) => void; onError: (e: string) => void }) {
  const confirm = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Post | null>(null), [busy, setBusy] = useState(false);
  async function remove() {
    if (!target) return;
    setBusy(true);
    try { await call('DELETE', '/api/admin/posts/' + target.id); confirm.current?.close(); onDeleted(target.title); }
    catch (e) { onError(errorText(e)); confirm.current?.close(); }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="blog-title">
    <div className="ad-head"><h1 id="blog-title">Blog</h1><button className="ad-primary" onClick={onNew}>+ Yeni yazı</button></div>
    <p className="ad-lead">Yayındaki yazılar blog sayfasında, ana sayfadaki “Son yazılar” alanında ve site haritasında görünür. Taslaklar yalnızca burada görünür.</p>
    {posts === null ? <p role="status">Yükleniyor…</p> : posts.length === 0 ? <p className="ad-empty">Henüz yazı yok.</p> :
      <ul className="ad-list">{posts.map(p => <li key={p.id}>
        {p.cover ? <img src={p.cover.url} alt="" width="96" height="64"/> : <span className="ad-thumb" aria-hidden="true"/>}
        <div><strong>{p.title}</strong><small>/blog/{p.slug}{p.date ? ' · ' + p.date : ''}</small>
          <span className="ad-tags"><span className={'ad-status ' + p.status}>{p.status === 'published' ? 'Yayında' : 'Taslak'}</span>{p.category && <span className="ad-slot">{p.category}</span>}</span></div>
        <div className="ad-row-actions">{p.status === 'published' && <a href={'/blog/' + p.slug} target="_blank" rel="noopener">Görüntüle ↗</a>}
          <button onClick={() => onEdit(p)}>Düzenle</button><button className="ad-danger" onClick={() => { setTarget(p); confirm.current?.showModal(); }}>Sil</button></div>
      </li>)}</ul>}
    {redirects.length > 0 && <details className="ad-redirects"><summary>Yönlendirmeler ({redirects.length})</summary>
      <p className="ad-lead">Yayındaki bir yazının veya projenin adresi değişince eski adres yenisine kalıcı (301) yönlendirilir. Artık gerekmeyen yönlendirmeyi kaldırabilirsiniz.</p>
      <ul>{redirects.map(r => <li key={r.from}><code>{r.from}</code> → <code>{r.to}</code>
        <button className="ad-link" onClick={async () => { try { onRedirects((await call<{ redirects: Redirect[] }>('DELETE', '/api/admin/redirects', { from: r.from })).redirects); } catch (e) { onError(errorText(e)); } }}>Kaldır</button></li>)}</ul>
    </details>}
    <dialog ref={confirm} className="ad-dialog" aria-labelledby="post-confirm-title" onClose={() => setTarget(null)}>
      <h2 id="post-confirm-title">Yazı silinsin mi?</h2>
      <p>“{target?.title}” kalıcı olarak silinecek ve adresi 404 verecek. Bu işlem geri alınamaz. Yalnızca yayından kaldırmak için durumu “Taslak” yapabilirsiniz.</p>
      <div className="ad-actions"><button onClick={() => confirm.current?.close()} autoFocus>Vazgeç</button><button className="ad-danger solid" disabled={busy} onClick={remove}>{busy ? 'Siliniyor…' : 'Kalıcı olarak sil'}</button></div>
    </dialog>
  </section>;
}

// Toolbar actions wrap the selection or start a new block, in the Markdown subset the server accepts.
const TOOLS: [string, string, (selected: string) => string][] = [
  ['Başlık', 'Bölüm başlığı (##)', s => `\n\n## ${s || 'Başlık'}\n\n`],
  ['Alt başlık', 'Alt başlık (###)', s => `\n\n### ${s || 'Alt başlık'}\n\n`],
  ['Kalın', 'Kalın metin', s => `**${s || 'kalın metin'}**`],
  ['Bağlantı', 'Bağlantı ekle', s => `[${s || 'bağlantı metni'}](https://)`],
  ['Liste', 'Madde listesi', s => '\n\n' + (s || 'madde').split('\n').map(l => '- ' + l).join('\n') + '\n\n'],
  ['Sıralı liste', 'Numaralı liste', s => '\n\n' + (s || 'adım').split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n') + '\n\n'],
  ['Alıntı', 'Alıntı', s => `\n\n> ${s || 'alıntı'}\n\n`],
];

function PostEditor({ initial, onCancel, onSaved }: { initial: Post | null; onCancel: () => void; onSaved: (p: Post) => void }) {
  const [draft, setDraft] = useState<PostDraft>(() => initial ? { ...initial } : empty());
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [uploading, setUploading] = useState(false);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const text = useRef<HTMLTextAreaElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => setDraft(d => ({ ...d, [key]: value }));
  useEffect(() => { heading.current?.focus(); }, []);
  function insert(make: (selected: string) => string) {
    const el = text.current; if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const piece = make(value.slice(a, b));
    set('body', value.slice(0, a) + piece + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.selectionStart = el.selectionEnd = a + piece.length; });
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    const body = { ...draft, tags: draft.tags.map(t => t.trim()).filter(Boolean), sources: draft.sources.filter(s => s.label.trim() || s.url.trim()) };
    try { onSaved(initial ? await call<Post>('PUT', '/api/admin/posts/' + initial.id, body) : await call<Post>('POST', '/api/admin/posts', body)); }
    catch (e) { setError(errorText(e)); setBusy(false); }
  }
  return <form className="ad-editor" onSubmit={save}>
    <div className="ad-head"><h1 ref={heading} tabIndex={-1}>{initial ? 'Yazıyı düzenle' : 'Yeni yazı'}</h1><button type="button" className="ad-link" onClick={onCancel}>← Listeye dön</button></div>
    <div className="ad-grid">
      <label className="wide">Başlık<input required maxLength={160} value={draft.title} onChange={e => { set('title', e.target.value); if (!slugTouched) set('slug', toSlug(e.target.value)); }}/></label>
      <label>Adres (slug)<input required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.slug} onChange={e => { setSlugTouched(true); set('slug', e.target.value); }}/>
        <small>/blog/{draft.slug || '…'}{initial?.publishedAt && initial.slug !== draft.slug ? ' — eski adres yeni adrese yönlendirilecek.' : ''}</small></label>
      <label>Kategori<input maxLength={60} value={draft.category} onChange={e => set('category', e.target.value)} placeholder="Örn. Google Ads"/></label>
      <label className="wide">Kısa özet<textarea maxLength={400} rows={2} value={draft.summary} onChange={e => set('summary', e.target.value)}/><small>{draft.summary.length}/400 — liste kartında ve yazının girişinde görünür.</small></label>
      <label>İlgili hizmet<select value={draft.service} onChange={e => set('service', e.target.value)}><option value="">— Yok —</option>{SERVICES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Etiketler<input value={draft.tags.join(', ')} onChange={e => set('tags', e.target.value.split(',').map(t => t.trimStart()).slice(0, 8))} placeholder="ölçüm, kampanya"/><small>Virgülle ayırın; en fazla 8.</small></label>
      <label>Yayın tarihi<input type="date" value={draft.date ?? ''} onChange={e => set('date', e.target.value || null)}/><small>Sitede gösterilen tarih.</small></label>
      <label>Yazar (doğrulanmış ise)<input maxLength={80} value={draft.author} onChange={e => set('author', e.target.value)} placeholder="Boş bırakılırsa DDO"/></label>
    </div>
    <ImageField label="Kapak görseli" required value={draft.cover} onChange={v => set('cover', v)} altOptional hint="Yatay 16:9 önerilir. Dekoratif kapakta alternatif metni boş bırakabilirsiniz."/>
    <fieldset className="ad-body"><legend>İçerik</legend>
      <div className="ad-toolbar" role="toolbar" aria-label="Biçimlendirme">
        {TOOLS.map(([label, title, make]) => <button key={label} type="button" title={title} onClick={() => { setView('write'); requestAnimationFrame(() => insert(make)); }}>{label}</button>)}
        <label className="ad-file small">Görsel ekle<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading}
          onChange={async e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; setUploading(true); setError('');
            try { const r = await upload(file); setView('write'); requestAnimationFrame(() => insert(() => `\n\n![Görsel açıklaması](${r.url})\n\n`)); } catch (err) { setError(errorText(err)); } finally { setUploading(false); } }}/></label>
        <span className="ad-toggle" role="group" aria-label="Görünüm">
          <button type="button" aria-pressed={view === 'write'} onClick={() => setView('write')}>Yaz</button>
          <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>Önizleme</button></span>
      </div>
      {view === 'write'
        ? <textarea ref={text} className="ad-body-text" rows={20} maxLength={60000} value={draft.body} onChange={e => set('body', e.target.value)} aria-label="Yazı içeriği"
            placeholder={'## Bölüm başlığı\n\nParagraf metni. **Kalın** ve [bağlantı](https://…) kullanabilirsiniz.\n\n- Madde\n- Madde'}/>
        : <div className="ad-preview co-rich" aria-label="Önizleme"><h1>{draft.title || 'Başlık'}</h1><p className="ad-preview-lead">{draft.summary}</p><RichText source={draft.body}/></div>}
      <small>Paragrafları boş satırla ayırın. HTML ve betik kodu çalışmaz; yazıldığı gibi metin olarak görünür. Görseller yalnızca panelden yüklenenlerden eklenir.</small>
    </fieldset>
    <fieldset className="ad-sources"><legend>Kaynaklar ({draft.sources.length}/12)</legend>
      {draft.sources.map((s, i) => <div key={i} className="ad-source">
        <label>Kaynak adı<input maxLength={160} value={s.label} onChange={e => set('sources', draft.sources.map((x, j) => j === i ? { ...x, label: e.target.value } : x))}/></label>
        <label>Adres<input type="url" maxLength={300} value={s.url} placeholder="https://" onChange={e => set('sources', draft.sources.map((x, j) => j === i ? { ...x, url: e.target.value } : x))}/></label>
        <button type="button" className="ad-danger" onClick={() => set('sources', draft.sources.filter((_, j) => j !== i))}>Kaldır</button></div>)}
      {draft.sources.length < 12 && <button type="button" className="ad-secondary" onClick={() => set('sources', [...draft.sources, { label: '', url: '' }])}>+ Kaynak ekle</button>}
    </fieldset>
    <fieldset className="ad-grid"><legend>Arama görünümü (isteğe bağlı)</legend>
      <label>SEO başlığı<input maxLength={70} value={draft.seoTitle} onChange={e => set('seoTitle', e.target.value)} placeholder={draft.title}/><small>{draft.seoTitle.length}/70 — boşsa yazı başlığı kullanılır.</small></label>
      <label>SEO açıklaması<textarea maxLength={170} rows={2} value={draft.seoDescription} onChange={e => set('seoDescription', e.target.value)} placeholder={draft.summary}/><small>{draft.seoDescription.length}/170 — boşsa yazının özeti kullanılır.</small></label>
    </fieldset>
    <fieldset className="ad-status-field"><legend>Durum</legend>
      <label><input type="radio" name="post-status" checked={draft.status === 'draft'} onChange={() => set('status', 'draft')}/> Taslak — sitede görünmez</label>
      <label><input type="radio" name="post-status" checked={draft.status === 'published'} onChange={() => set('status', 'published')}/> Yayında — blogda, ana sayfada ve site haritasında görünür</label>
    </fieldset>
    {error && <p className="ad-error" role="alert">{error}</p>}
    <div className="ad-actions sticky"><button type="button" onClick={onCancel}>Vazgeç</button><button className="ad-primary" disabled={busy || uploading}>{busy ? 'Kaydediliyor…' : 'Kaydet'}</button></div>
  </form>;
}
