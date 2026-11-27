import { useEffect, useRef, useState, type FormEvent } from 'react';
import { services } from './content';

export function ContactForm() {
  const params = new URLSearchParams(location.search), query = params.get('hizmet');
  // Requests started from the blind-spot section are marked so the team knows an analysis was asked for.
  const analysis = params.get('konu') === 'analiz';
  const [step, setStep] = useState(0);
  const [type, setType] = useState('');
  const [service, setService] = useState(services.find(s => s.id === query)?.name as string || '');
  const [status, setStatus] = useState<'idle'|'sending'|'done'>('idle');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  const form = useRef<HTMLFormElement>(null), moved = useRef(false);
  // The Form shortcuts (menu, footer, contact page) link to #proje-formu: bring the form into view and focus its first field.
  // After each step change the first field of the new step takes the focus, so keyboard and screen-reader users keep their place.
  useEffect(() => {
    const first = () => form.current?.querySelector<HTMLElement>('fieldset:not([disabled]) :is(input:not([type=hidden]), select, textarea)');
    if (!moved.current) { moved.current = true; if (location.hash === '#proje-formu') requestAnimationFrame(() => { form.current?.scrollIntoView({ block: 'start' }); first()?.focus({ preventScroll: true }); }); return; }
    first()?.focus();
  }, [step]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(status==='sending') return;
    if(step<2){setStep(step+1);return;}
    const form = new FormData(event.currentTarget);
    setError('');setStatus('sending');
    try {
      const response = await fetch('/api/proje-talebi',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({business:type,service,name:form.get('name'),email:form.get('email'),message:(analysis?'[Kör nokta analizi talebi] ':'')+String(form.get('message')??''),website:form.get('website')})});
      if(!response.ok)throw new Error(response.status===429?'Biraz sonra yeniden deneyin.':'Talep kaydedilemedi. Bilgilerinizi koruduk; yeniden deneyebilirsiniz.');
      const result=await response.json();
      if(typeof result.reference!=='string')throw new Error('Talep kaydı doğrulanamadı.');
      setReceipt(result.reference);setStatus('done');
    }catch(err){setError(err instanceof Error?err.message:'Bağlantı kurulamadı.');setStatus('idle');}
  }
  if(status==='done')return <div className="co-receipt" role="status"><h2>Talebiniz kaydedildi.</h2><p>Başvuru numaranız <strong>{receipt}</strong>.</p><p>Ekibimiz talebinizi inceleyip verdiğiniz e-posta adresinden dönüş yapacak.</p><a href="/">Ana sayfaya dön →</a></div>;
  return <form className="co-form" onSubmit={submit} ref={form} aria-busy={status==='sending'}>
    <div className="co-stepbar" aria-label={`Adım ${step+1} / 3`}>{['İşletme','Öncelik','İletişim'].map((s,i)=><span key={s} aria-current={i===step?'step':undefined}>{i+1}. {s}</span>)}</div>
    <fieldset hidden={step!==0} disabled={step!==0}><legend>Nasıl bir işletmeniz var?</legend><div className="co-options">{['Ürün markası','Hizmet işletmesi','E-ticaret mağazası','Diğer'].map(v=><label key={v}><input type="radio" name="business" value={v} checked={type===v} onChange={()=>setType(v)} required/>{v}</label>)}</div></fieldset>
    <fieldset hidden={step!==1} disabled={step!==1}><legend>İlk olarak hangi alana bakalım?</legend><label>Öncelikli hizmet<select required value={service} onChange={e=>setService(e.target.value)}><option value="">Seçiniz</option>{services.map(s=><option key={s.id}>{s.name}</option>)}<option>Birlikte belirleyelim</option></select></label></fieldset>
    <fieldset hidden={step!==2} disabled={step!==2}><legend>{analysis?'Nerede kaybettiğinizi düşünüyorsunuz?':'Projenizi anlatın.'}</legend><div className="co-inputs"><label>Adınız<input name="name" autoComplete="name" maxLength={100} required/></label><label>E-posta<input type="email" name="email" autoComplete="email" maxLength={254} required/></label></div><label>Ne üzerinde çalışmak istiyorsunuz?<textarea name="message" rows={4} required minLength={10} maxLength={analysis?2470:2500}/></label><p className="co-fine">İletişim bilgilerinizi proje talebinizle birlikte kaydederiz.</p></fieldset>
    <input className="co-trap" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off"/>
    <div className="co-form-actions">{step>0&&<button type="button" className="co-text-link" onClick={()=>setStep(step-1)} disabled={status==='sending'}>← Geri</button>}<button className="co-pill" disabled={status==='sending'}>{step<2?'Devam et':status==='sending'?'Kaydediliyor…':'Proje talebini kaydet'} <span>→</span></button></div>
    {error&&<p role="alert">{error}</p>}
  </form>;
}

