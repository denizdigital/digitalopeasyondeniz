import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { SERVICES } from '../config/experience';
import { ApiError, call, setCsrf, upload, whenExpired, type Draft, type Image, type ProjectRequest, type Reference, type Session } from './api';
import { BlogAdmin } from './Blog';

const CATEGORIES = [...SERVICES.map(s => [s.id, s.name] as const), ['other', 'Diğer'] as const];
const SLOT_LABELS = ['Sol büyük kart', 'Sağ üst kare', 'Sağ alt kare'];
export const toSlug = (text: string) => text.toLocaleLowerCase('tr')
  .replace(/[ğüşıöç]/g, c => ({ ğ: 'g', ü: 'u', ş: 's', ı: 'i', ö: 'o', ç: 'c' })[c]!)
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const empty = (): Draft => ({ title: '', slug: '', category: 'software', kind: '', summary: '', sections: [{ heading: '', body: '' }], disciplines: [], cover: null, logo: null, gallery: [], preview: null, status: 'draft', domain: null, stage: 'completed', visualNote: '' });
const errorText = (e: unknown) => e instanceof ApiError ? e.message : 'Beklenmeyen bir hata oluştu.';

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    whenExpired(() => { setSession(null); setNotice('Oturum süresi doldu. Yeniden giriş yapın.'); });
    call<Session>('GET', '/api/admin/session').then(s => { setCsrf(s.csrf); setSession(s); }, () => setSession(null));
  }, []);
  if (session === undefined) return <main className="ad-center" aria-busy="true"><p>Yükleniyor…</p></main>;
  if (!session) return <Login notice={notice} onDone={s => { setCsrf(s.csrf); setNotice(''); setSession(s); }}/>;
  return <Panel session={session} onLogout={async () => { try { await call('POST', '/api/admin/logout'); } finally { setSession(null); setNotice('Çıkış yapıldı.'); } }}/>;
}

function Login({ notice, onDone }: { notice: string; onDone: (s: Session) => void }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try { onDone(await call<Session>('POST', '/api/admin/login', { username: form.get('username'), password: form.get('password') })); }
    catch (e) { setError(errorText(e)); setBusy(false); }
  }
  return <main className="ad-center">
    <form className="ad-login" onSubmit={submit} aria-describedby={error ? 'login-error' : undefined}>
      <img src="/brand/ddo-transparent.webp" alt="DDO" width="96"/>
      <h1>DDO yönetim paneli</h1>
      {notice && <p className="ad-note" role="status">{notice}</p>}
      <label>Kullanıcı adı<input name="username" autoComplete="username" required maxLength={64} autoFocus/></label>
      <label>Parola<input name="password" type="password" autoComplete="current-password" required maxLength={256}/></label>
      {error && <p id="login-error" className="ad-error" role="alert">{error}</p>}
      <button className="ad-primary" disabled={busy}>{busy ? 'Kontrol ediliyor…' : 'Giriş yap'}</button>
    </form>
  </main>;
}

type Tab = 'refs' | 'home' | 'blog' | 'requests';
function Panel({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('refs');
  const [refs, setRefs] = useState<Reference[]>([]), [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const [editing, setEditing] = useState<Reference | 'new' | null>(null);
  const [message, setMessage] = useState(''), [error, setError] = useState('');
  const load = useCallback(async () => {
    try { const data = await call<{ references: Reference[]; slots: (string | null)[] }>('GET', '/api/admin/references'); setRefs(data.references); setSlots(data.slots); }
    catch (e) { setError(errorText(e)); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const flash = useCallback((text: string) => { setMessage(text); setError(''); window.setTimeout(() => setMessage(m => m === text ? '' : m), 5000); }, []);

  return <div className="ad-shell">
    <header className="ad-top">
      <a href="/" className="ad-brand"><img src="/brand/ddo-transparent.webp" alt="DDO sitesine dön" width="78"/></a>
      <nav className="ad-tabs" aria-label="Yönetim bölümleri">{([['refs', 'Referanslar'], ['home', 'Ana sayfa seçimi'], ['blog', 'Blog'], ['requests', 'Proje talepleri']] as const).map(([id, label]) =>
        <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); setEditing(null); }}>{label}</button>)}</nav>
      <div className="ad-user"><span>{session.username}</span><button onClick={onLogout}>Çıkış</button></div>
    </header>
    <main className="ad-main">
      <div aria-live="polite">{message && <p className="ad-ok" role="status">{message}</p>}{error && <p className="ad-error" role="alert">{error}</p>}</div>
      {tab === 'refs' && (editing
        ? <Editor initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)}
            onSaved={async r => { await load(); setEditing(null); flash(`“${r.title}” kaydedildi${r.status === 'published' ? ' ve yayında' : ' (taslak)'}.`); }}/>
        : <RefList refs={refs} slots={slots} onNew={() => setEditing('new')} onEdit={setEditing}
            onDeleted={async title => { await load(); flash(`“${title}” silindi.`); }} onError={setError}/>)}
      {tab === 'home' && <HomeSlots refs={refs} slots={slots} onSaved={s => { setSlots(s); flash('Ana sayfa referansları kaydedildi.'); }} onError={setError}/>}
      {tab === 'blog' && <BlogAdmin flash={flash} onError={setError}/>}
      {tab === 'requests' && <Requests/>}
    </main>
  </div>;
}

function RefList({ refs, slots, onNew, onEdit, onDeleted, onError }: { refs: Reference[]; slots: (string | null)[]; onNew: () => void; onEdit: (r: Reference) => void; onDeleted: (title: string) => void; onError: (e: string) => void }) {
  const confirm = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Reference | null>(null), [busy, setBusy] = useState(false);
  async function remove() {
    if (!target) return;
    setBusy(true);
    try { await call('DELETE', '/api/admin/references/' + target.id); confirm.current?.close(); onDeleted(target.title); }
    catch (e) { onError(errorText(e)); confirm.current?.close(); }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="refs-title">
    <div className="ad-head"><h1 id="refs-title">Referanslar</h1><button className="ad-primary" onClick={onNew}>+ Yeni proje</button></div>
    {refs.length === 0 ? <p className="ad-empty">Henüz proje yok. “Yeni proje” ile ilk referansı ekleyin.</p> :
      <ul className="ad-list">{refs.map(r => {
        const slot = slots.indexOf(r.id);
        return <li key={r.id}>
          {r.cover ? <img src={r.cover.url} alt="" width="96" height="64"/> : <span className="ad-thumb" aria-hidden="true"/>}
          <div><strong>{r.title}</strong><small>/referanslar/{r.slug}{r.domain ? ' · ' + r.domain : ''}</small>
            <span className="ad-tags"><span className={'ad-status ' + r.status}>{r.status === 'published' ? 'Yayında' : 'Taslak'}</span>
              {slot >= 0 && <span className="ad-slot">Ana sayfa: {SLOT_LABELS[slot]}</span>}
              {r.stage === 'in_progress' && <span className="ad-warn">Çalışma sürüyor</span>}
              {slot >= 0 && r.status !== 'published' && <span className="ad-warn">Taslakta — ana sayfada görünmüyor</span>}</span>
            {r.visualNote && <small className="ad-visual-note">{r.visualNote}</small>}</div>
          <div className="ad-row-actions">{r.status === 'published' && <a href={'/referanslar/' + r.slug} target="_blank" rel="noopener">Görüntüle ↗</a>}
            <button onClick={() => onEdit(r)}>Düzenle</button><button className="ad-danger" onClick={() => { setTarget(r); confirm.current?.showModal(); }}>Sil</button></div>
        </li>;
      })}</ul>}
    <dialog ref={confirm} className="ad-dialog" aria-labelledby="confirm-title" onClose={() => setTarget(null)}>
      <h2 id="confirm-title">Proje silinsin mi?</h2>
      <p>“{target?.title}” kalıcı olarak silinecek{target && slots.includes(target.id) ? ' ve ana sayfadaki yeri boşalacak' : ''}. Bu işlem geri alınamaz. Yalnızca yayından kaldırmak için durumu “Taslak” yapabilirsiniz.</p>
      <div className="ad-actions"><button onClick={() => confirm.current?.close()} autoFocus>Vazgeç</button><button className="ad-danger solid" disabled={busy} onClick={remove}>{busy ? 'Siliniyor…' : 'Kalıcı olarak sil'}</button></div>
    </dialog>
  </section>;
}

export function ImageField({ label, value, onChange, required, hint, altOptional }: { label: string; value: Image | null; onChange: (v: Image | null) => void; required?: boolean; hint?: string; altOptional?: boolean }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  return <fieldset className="ad-image"><legend>{label}{required && <em> (yayın için gerekli)</em>}</legend>
    {value ? <div className="ad-image-row"><img src={value.url} alt=""/><div>
      <label>Alternatif metin<input value={value.alt} maxLength={200} required={!altOptional} onChange={e => onChange({ ...value, alt: e.target.value })} placeholder="Görselde ne görünüyor?"/></label>
      <button type="button" className="ad-link" onClick={() => onChange(null)}>Görseli kaldır</button></div></div> : null}
    <label className="ad-file">{value ? 'Değiştir' : 'Görsel seç'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
      onChange={async e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; setBusy(true); setError('');
        try { const r = await upload(file); onChange({ url: r.url, alt: value?.alt ?? '' }); } catch (err) { setError(errorText(err)); } finally { setBusy(false); } }}/></label>
    {busy && <span role="status">Yükleniyor…</span>}{hint && <small>{hint}</small>}{error && <p className="ad-error" role="alert">{error}</p>}
  </fieldset>;
}

function Editor({ initial, onCancel, onSaved }: { initial: Reference | null; onCancel: () => void; onSaved: (r: Reference) => void }) {
  const [draft, setDraft] = useState<Draft>(() => initial ? { ...initial } : empty());
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [uploading, setUploading] = useState('');
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(d => ({ ...d, [key]: value }));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    const body = { ...draft, disciplines: draft.disciplines.map(t => t.trim()).filter(Boolean), sections: draft.sections.filter(s => s.heading.trim() || s.body.trim()), preview: draft.preview?.href ? draft.preview : null };
    try { onSaved(initial ? await call<Reference>('PUT', '/api/admin/references/' + initial.id, body) : await call<Reference>('POST', '/api/admin/references', body)); }
    catch (e) { setError(errorText(e)); setBusy(false); }
  }
  const move = <T,>(list: T[], i: number, d: number) => { const next = [...list]; const [item] = next.splice(i, 1); next.splice(i + d, 0, item); return next; };
  return <form className="ad-editor" onSubmit={save} noValidate={false}>
    <div className="ad-head"><h1 ref={heading} tabIndex={-1}>{initial ? 'Projeyi düzenle' : 'Yeni proje'}</h1><button type="button" className="ad-link" onClick={onCancel}>← Listeye dön</button></div>
    <div className="ad-grid">
      <label>Başlık<input required maxLength={120} value={draft.title} onChange={e => { set('title', e.target.value); if (!slugTouched) set('slug', toSlug(e.target.value)); }}/></label>
      <label>Adres (slug)<input required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.slug} onChange={e => { setSlugTouched(true); set('slug', e.target.value); }}/><small>/referanslar/{draft.slug || '…'}</small></label>
      <label>Hizmet<select value={draft.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Proje türü<input maxLength={80} value={draft.kind} onChange={e => set('kind', e.target.value)} placeholder="Örn. Kurumsal web sitesi"/></label>
      <label className="wide">Kısa açıklama<textarea maxLength={400} rows={3} value={draft.summary} onChange={e => set('summary', e.target.value)}/><small>{draft.summary.length}/400 — liste kartlarında ve arama sonuçlarında görünür.</small></label>
      <label>Alan adı<input maxLength={120} value={draft.domain ?? ''} onChange={e => set('domain', e.target.value || null)} placeholder="ornek.com"/><small>Aynı alan adıyla ikinci kayıt açılamaz.</small></label>
      <fieldset className="ad-inline"><legend>İş durumu</legend>
        <label><input type="radio" name="stage" checked={draft.stage === 'completed'} onChange={() => set('stage', 'completed')}/> Tamamlandı</label>
        <label><input type="radio" name="stage" checked={draft.stage === 'in_progress'} onChange={() => set('stage', 'in_progress')}/> Devam ediyor (sitede “Çalışma sürüyor” yazar)</label></fieldset>
      <label className="wide">Görsel notu (yalnızca panelde)<textarea maxLength={400} rows={2} value={draft.visualNote} onChange={e => set('visualNote', e.target.value)} placeholder="Örn. Kapak: yayındaki sitenin ekran görüntüsü; proje görselleri gelince değiştirilecek."/><small>Kapağın ne olduğunu (temsili, önceki site, gerçek proje) not edin. Bu not sitede görünmez.</small></label>
      <label className="wide">Disiplin etiketleri<input value={draft.disciplines.join(', ')} onChange={e => set('disciplines', e.target.value.split(',').map(t => t.trimStart()).filter((t, i, a) => t || i === a.length - 1).slice(0, 8))} placeholder="Web tasarım, Front-end"/><small>Virgülle ayırın; en fazla 8.</small></label>
    </div>
    <fieldset className="ad-sections"><legend>Detay içeriği</legend>
      {draft.sections.map((s, i) => <div key={i} className="ad-section">
        <label>{i + 1}. bölüm başlığı<input maxLength={120} value={s.heading} onChange={e => set('sections', draft.sections.map((x, j) => j === i ? { ...x, heading: e.target.value } : x))}/></label>
        <label>Metin<textarea maxLength={4000} rows={4} value={s.body} onChange={e => set('sections', draft.sections.map((x, j) => j === i ? { ...x, body: e.target.value } : x))}/></label>
        <div className="ad-mini">{i > 0 && <button type="button" onClick={() => set('sections', move(draft.sections, i, -1))}>↑ Yukarı</button>}
          {i < draft.sections.length - 1 && <button type="button" onClick={() => set('sections', move(draft.sections, i, 1))}>↓ Aşağı</button>}
          <button type="button" className="ad-danger" onClick={() => set('sections', draft.sections.filter((_, j) => j !== i))}>Bölümü kaldır</button></div>
      </div>)}
      {draft.sections.length < 12 && <button type="button" className="ad-secondary" onClick={() => set('sections', [...draft.sections, { heading: '', body: '' }])}>+ Bölüm ekle</button>}
      <small>İlk üç bölüm detay sayfasında görsellerle eşleşir (tanıtım, telefon ekranı, geniş ekran); sonrakiler metin olarak eklenir.</small>
    </fieldset>
    <ImageField label="Kapak görseli" required value={draft.cover} onChange={v => set('cover', v)} hint="Yatay 16:10 önerilir; JPEG, PNG veya WebP, en fazla 8 MB."/>
    <ImageField label="Logo (varsa)" value={draft.logo} onChange={v => set('logo', v)}/>
    <fieldset className="ad-gallery"><legend>Galeri ({draft.gallery.length}/24)</legend>
      <ul>{draft.gallery.map((g, i) => <li key={g.url + i}><img src={g.url} alt=""/>
        <label>Alternatif metin<input required maxLength={200} value={g.alt} onChange={e => set('gallery', draft.gallery.map((x, j) => j === i ? { ...x, alt: e.target.value } : x))}/></label>
        <div className="ad-mini">{i > 0 && <button type="button" onClick={() => set('gallery', move(draft.gallery, i, -1))}>←</button>}{i < draft.gallery.length - 1 && <button type="button" onClick={() => set('gallery', move(draft.gallery, i, 1))}>→</button>}
          <button type="button" className="ad-danger" onClick={() => set('gallery', draft.gallery.filter((_, j) => j !== i))}>Kaldır</button></div></li>)}</ul>
      {draft.gallery.length < 24 && <label className="ad-file">Görsel ekle<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={Boolean(uploading)}
        onChange={async e => { const files = Array.from(e.target.files ?? []).slice(0, 24 - draft.gallery.length); e.target.value = ''; setError('');
          const added: Image[] = [];
          for (const [n, file] of files.entries()) { setUploading(`${n + 1}/${files.length} yükleniyor…`); try { added.push({ url: (await upload(file)).url, alt: '' }); } catch (err) { setError(errorText(err)); } }
          setUploading(''); setDraft(d => ({ ...d, gallery: [...d.gallery, ...added].slice(0, 24) })); }}/></label>}
      {uploading && <span role="status">{uploading}</span>}<small>İlk görsel telefon ekranında, ikincisi geniş ekranda, ilk beşi galeri kompozisyonunda kullanılır.</small>
    </fieldset>
    <fieldset className="ad-grid"><legend>İsteğe bağlı bağlantı</legend>
      <label>Bağlantı metni<input maxLength={40} value={draft.preview?.label ?? ''} onChange={e => set('preview', { href: draft.preview?.href ?? '', label: e.target.value })} placeholder="Siteyi aç"/></label>
      <label>Adres<input maxLength={200} value={draft.preview?.href ?? ''} onChange={e => set('preview', { label: draft.preview?.label ?? '', href: e.target.value })} placeholder="https://… veya /sayfa"/></label>
    </fieldset>
    <fieldset className="ad-status-field"><legend>Durum</legend>
      <label><input type="radio" name="status" checked={draft.status === 'draft'} onChange={() => set('status', 'draft')}/> Taslak — sitede görünmez</label>
      <label><input type="radio" name="status" checked={draft.status === 'published'} onChange={() => set('status', 'published')}/> Yayında — liste ve detay sayfasında görünür</label>
    </fieldset>
    {error && <p className="ad-error" role="alert">{error}</p>}
    <div className="ad-actions sticky"><button type="button" onClick={onCancel}>Vazgeç</button><button className="ad-primary" disabled={busy || Boolean(uploading)}>{busy ? 'Kaydediliyor…' : 'Kaydet'}</button></div>
  </form>;
}

function HomeSlots({ refs, slots, onSaved, onError }: { refs: Reference[]; slots: (string | null)[]; onSaved: (s: (string | null)[]) => void; onError: (e: string) => void }) {
  const [choice, setChoice] = useState(slots), [busy, setBusy] = useState(false);
  useEffect(() => setChoice(slots), [slots]);
  const published = refs.filter(r => r.status === 'published');
  async function save() {
    setBusy(true);
    try { onSaved((await call<{ slots: (string | null)[] }>('PUT', '/api/admin/home-slots', { slots: choice })).slots); }
    catch (e) { onError(errorText(e)); } finally { setBusy(false); }
  }
  return <section aria-labelledby="home-title">
    <div className="ad-head"><h1 id="home-title">Ana sayfa referansları</h1></div>
    <p className="ad-lead">Ana sayfada üç proje gösterilir: solda büyük kart, sağda üst üste iki kare. Yalnızca yayındaki projeler seçilebilir; bir proje tek bir alanda yer alabilir. Boş bırakılan alan sitede “Yeni proje eklenecek” olarak görünür.</p>
    <div className="ad-slots">
      <div className="ad-slot-preview" aria-hidden="true">{[0, 1, 2].map(i => { const r = refs.find(x => x.id === choice[i]); return <div key={i} className={'s' + i}>{r?.cover ? <img src={r.cover.url} alt=""/> : null}<span>{r?.title ?? 'Boş'}</span></div>; })}</div>
      <div className="ad-slot-fields">{SLOT_LABELS.map((label, i) => {
        const current = refs.find(r => r.id === choice[i]);
        return <label key={label}>{label}<select value={choice[i] ?? ''} onChange={e => setChoice(c => c.map((x, j) => j === i ? e.target.value || null : x))}>
          <option value="">— Boş bırak —</option>
          {published.map(r => <option key={r.id} value={r.id} disabled={choice.some((x, j) => j !== i && x === r.id)}>{r.title}</option>)}
          {current && current.status !== 'published' && <option value={current.id} disabled>{current.title} (taslak)</option>}
        </select></label>;
      })}
        <button className="ad-primary" onClick={save} disabled={busy}>{busy ? 'Kaydediliyor…' : 'Seçimi kaydet'}</button></div>
    </div>
  </section>;
}

function Requests() {
  const [items, setItems] = useState<ProjectRequest[] | null>(null), [error, setError] = useState(''), [notify, setNotify] = useState(false);
  useEffect(() => { call<{ requests: ProjectRequest[]; notifications: boolean }>('GET', '/api/admin/requests').then(r => { setItems(r.requests); setNotify(r.notifications); }, e => setError(errorText(e))); }, []);
  let body: ReactNode;
  if (error) body = <p className="ad-error" role="alert">{error}</p>;
  else if (!items) body = <p role="status">Yükleniyor…</p>;
  else if (!items.length) body = <p className="ad-empty">Henüz proje talebi yok.</p>;
  else body = <ul className="ad-requests">{items.map(r => <li key={r.reference}><header><strong>{r.name}</strong><span>{new Date(r.date).toLocaleString('tr-TR')}</span><code>{r.reference}</code>{r.notified && <span className={'ad-notified ' + r.notified}>{r.notified === 'sent' ? 'Bildirim gönderildi' : 'Bildirim gönderilemedi'}</span>}</header>
    <p><a href={'mailto:' + r.email}>{r.email}</a> · {r.business} · {r.service}</p><p className="ad-message">{r.message}</p></li>)}</ul>;
  return <section aria-labelledby="req-title"><div className="ad-head"><h1 id="req-title">Proje talepleri</h1></div>
    <p className="ad-lead">İletişim formundan gelen talepler (en yeni 200). {notify ? 'Yeni talepler ayrıca yapılandırılan bildirim adresine gönderilir; sonucu her talebin yanında görünür.' : 'Bildirim bağlı değil (DDO_NOTIFY_WEBHOOK tanımlı değil); talepler yalnızca burada ve sunucudaki kayıt dosyasında tutulur.'}</p>{body}</section>;
}
