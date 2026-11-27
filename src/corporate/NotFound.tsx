import { useEffect } from 'react';
import { SERVICES, servicePath } from '../config/experience';
import './notFound.css';

// Shown for any address the site does not know. The production server answers these with status 404.
export function NotFound() {
  useEffect(() => {
    document.title = 'Sayfa bulunamadı · DDO';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.append(robots); }
    robots.content = 'noindex';
  }, []);
  return <section className="nf-page co-wrap" aria-labelledby="nf-title">
    <p className="nf-code" aria-hidden="true">404</p>
    <h1 id="nf-title">Bu sayfa bulunamadı.</h1>
    <p className="nf-lead">Adres değişmiş ya da yanlış yazılmış olabilir. Ana sayfaya dönebilir veya bir hizmetle devam edebilirsiniz.</p>
    <div className="nf-actions"><a className="co-pill" href="/">Ana sayfaya dön →</a><a className="nf-link" href="/iletisim">İletişim</a></div>
    <nav className="nf-services" aria-label="Hizmetler"><h2>Hizmetler</h2>
      <ul>{SERVICES.map(s => <li key={s.id}><a href={servicePath(s.id)}>{s.name}</a></li>)}</ul></nav>
  </section>;
}
