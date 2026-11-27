import { useCallback } from 'react';
import gsap from 'gsap';
import { AUTOMATION } from '../corporate/assets';
import { Closing, CriteriaSection, FaqSection, FillSlogan, Glyph, Heading, HeroCopy, PentaPage, Topbar, type MotionContext } from './kit';
import './pages.css';

// AI Otomasyon (27.11.2026): plain motion, strong pictures and four concrete business processes. The scenarios are
// representative designs, not client results; no savings figure or client logo is shown. Platform capabilities named
// here were checked against the vendors' own pages (sources listed at the bottom of the page).
const scenarios = [
  { title: 'Talep toplama → CRM → ekip bildirimi', trigger: 'Sitedeki teklif formu gönderilir.',
    steps: ['Kayıt doğrulanır; aynı e-postayla açık bir talep varsa yenisi açılmaz, mevcut kayda not düşülür.', 'CRM’de kişi ve fırsat kaydı oluşturulur; hizmet ve bütçe alanları eşlenir.', 'Sorumlu satış kişisine ekip kanalında kısa bir özet gider.'],
    human: 'Bütçe veya kapsam eksikse kayıt otomatik kapanmaz; “incelenecek” durumuna düşer.' },
  { title: 'E-ticaret sipariş operasyonu', trigger: 'Mağazada yeni sipariş oluşur.',
    steps: ['Stok ve ödeme durumu kontrol edilir.', 'Kargo kaydı açılır, takip numarası siparişe yazılır.', 'Müşteriye sipariş ve kargo bilgisi gönderilir; depo ekibinin listesi güncellenir.'],
    human: 'Adres veya stok tutarsızlığında sipariş bekletilir ve operasyon ekibine iletilir.' },
  { title: 'Müşteri sorularını sınıflama', trigger: 'E-posta, form veya mesaj kanalından soru gelir.',
    steps: ['Yapay zekâ modeli konuyu (iade, kargo, ürün bilgisi, teklif) ve aciliyeti önerir.', 'Soru ilgili ekibin kuyruğuna ve doğru şablon taslağıyla atanır.', 'Yanıt süresi ve çözüm durumu tek tabloda izlenir.'],
    human: 'Model yalnızca öneri yapar; müşteriye giden yanıtı ekip onaylar. Emin olunmayan sorular doğrudan insana gider.' },
  { title: 'İçerik onay akışı', trigger: 'Sosyal medya veya blog içeriği taslak olarak eklenir.',
    steps: ['İçerik takvimdeki yerine ve sorumlusuna bağlanır.', 'Onaylayıcıya bildirim gider; düzeltme notları taslağa yazılır.', 'Onaylanan içerik planlanan tarihte yayın kuyruğuna alınır.'],
    human: 'Onay verilmeden hiçbir içerik yayınlanmaz; her sürüm kayıtlı kalır.' },
] as const;

const principles = [
  ['Önce süreç', 'Otomasyona başlamadan işin bugün nasıl yürüdüğünü adım adım yazarız. Belirsiz bir adımı otomatikleştirmeyiz.', 'flow'],
  ['İnsan kararı korunur', 'Para, müşteri yanıtı ve yayın gibi kararlarda son adım ekibinizde kalır; otomasyon hazırlar, siz onaylarsınız.', 'users'],
  ['Her adım kayıtlı', 'Başarılı aktarımı, hatayı ve bekleyen işi ayrı ayrı görürsünüz. Sessizce kaybolan kayıt olmaz.', 'doc'],
  ['Gereken kadar veri', 'Akış yalnızca işin gerektirdiği alanları taşır; erişim yetkilerini en dar kapsamda tutarız.', 'shield'],
] as const;

const tools = [
  ['Zapier', 'Webhooks by Zapier ile formdan gelen veriyi yakalayıp CRM kaydı ve ekip bildirimine dönüştüren hazır bağlantılar.', 'link'],
  ['Make', 'Görsel senaryo düzenleyicisiyle koşullu, çok adımlı iş akışları ve webhook tetikleyicileri.', 'flow'],
  ['n8n', 'Kendi sunucunuzda da çalışabilen, webhook düğümüyle başlayan iş akışları.', 'code'],
  ['API ve webhook', 'Hazır bağlantısı olmayan sistemler için doğrudan API entegrasyonu.', 'api'],
] as const;

const faq = [
  ['Otomasyon ekibimizin yerini mi alır?', 'Hayır. Tekrarlanan veri taşıma ve bildirim işlerini üstlenir; karar gerektiren adımlar ekibinizde kalır.'],
  ['Hangi işle başlamalıyız?', 'Girdisi ve sonucu açık, sık tekrarlanan ve hatası kolay fark edilen bir işle. Genellikle form talepleri veya sipariş bildirimleri iyi bir başlangıçtır.'],
  ['Mevcut CRM ve mağaza sistemimizle çalışır mı?', 'Önce sistemlerinizin bağlantı seçeneklerini (hazır entegrasyon, API, webhook) inceleriz. Desteklenmeyen bir bağlantıyı çalışıyormuş gibi kurmayız; alternatifini birlikte seçeriz.'],
  ['Yapay zekâ yanlış sınıflarsa ne olur?', 'Model öneri yapar; emin olmadığı durumlar insana yönlendirilir ve müşteriye giden yanıt onaydan geçer. Hatalı örnekleri düzenli olarak gözden geçiririz.'],
] as const;

const sources = [
  ['Zapier — Webhooks by Zapier', 'https://zapier.com/apps/webhook/integrations'],
  ['Zapier — Form → CRM → ekip bildirimi şablonları', 'https://zapier.com/automations/marketing/lead-management/lead-generation/create-crm-lead-and-notify-team-from-form'],
  ['Make — Webhooks', 'https://www.make.com/en/help/tools/webhooks'],
  ['n8n — Webhook node', 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/'],
] as const;

export function AutomationPage() {
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    const hero = page.querySelector<HTMLElement>('.it-hero')!;
    gsap.fromTo(hero.querySelector('.it-hero-photo img'), { scale: 1.1 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: mobile ? .5 : 1 } });
    // Each scenario's steps light up in order as the card comes into view (reversible).
    page.querySelectorAll<HTMLElement>('.au-scenario').forEach(card => gsap.fromTo(card.querySelectorAll('.au-steps li'), { opacity: .35, x: -10 }, { opacity: 1, x: 0, stagger: .2, ease: 'none',
      scrollTrigger: { trigger: card, start: 'top 80%', end: 'center 55%', scrub: .5 } }));
  }, []);
  return <PentaPage motion={motion} className="it-page au-page">
    <section className="mx-hero it-hero">
      <figure className="it-hero-photo" aria-hidden="true"><img src={AUTOMATION.hero} alt="" fetchPriority="high"/></figure>
      <Topbar/>
      <HeroCopy title={<>Tekrarlanan işi <br/>sisteme bırakın</>} lead="Talepten siparişe, sorudan yayına: ekibinizin her gün elle taşıdığı işleri kayıtlı ve denetlenebilir akışlara dönüştürüyoruz." crumb="AI Otomasyon" href="/hizmetler/automation"/>
    </section>
    <FillSlogan>Otomasyon, sonucu görünür olduğunda işe yarar. Akışı kurarken insan kararı gereken noktaları baştan belirler, her adımı kayıt altına alırız.</FillSlogan>
    <section className="mx-section au-scenarios" aria-labelledby="au-scenarios-title"><div className="mx-wrap narrow">
      <div className="mx-intro mx-reveal"><h2 id="au-scenarios-title" className="mx-h2 center"><span className="mx-muted">Gerçek iş süreçlerinden</span><br/><span className="mx-strong">Dört Örnek Akış</span></h2>
        <p>Aşağıdakiler temsili tasarımlardır; her işletmede alanlar, sistemler ve onay adımları ayrıca belirlenir.</p></div>
      <div className="au-list">{scenarios.map((s, i) => <article key={s.title} className="au-scenario mx-reveal">
        <figure><img src={AUTOMATION.scenarios[i]} alt="" loading="lazy" decoding="async"/><figcaption>Örnek senaryo 0{i + 1}</figcaption></figure>
        <div className="au-copy"><h3>{s.title}</h3>
          <p className="au-trigger"><Glyph name="spark"/><span><b>Tetikleyici:</b> {s.trigger}</span></p>
          <ol className="au-steps">{s.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <p className="au-human"><Glyph name="users"/><span><b>İnsan kararı:</b> {s.human}</span></p></div>
      </article>)}</div>
    </div></section>
    <CriteriaSection heading={<Heading muted="Akışları Nasıl" strong="Kuruyoruz?" mutedFirst/>} items={principles}/>
    <CriteriaSection heading={<Heading muted="Çalıştığımız" strong="Araçlar" mutedFirst/>} items={tools}
      intro="Aracı işe göre seçeriz. Hazır bağlantı yoksa API üzerinden entegrasyon kurarız; desteklenmeyen bir bağlantıyı varmış gibi sunmayız."/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-strong">AI Otomasyon</span> <span className="mx-muted">Hakkında Sık Sorulanlar</span></h2>} items={faq}/>
    <section className="mx-section au-sources"><div className="mx-wrap narrow"><h2>Kaynaklar</h2>
      <ul>{sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a></li>)}</ul></div></section>
    <Closing quote="İyi bir otomasyon, nerede duracağını bilir." back="Eksik veriyi kapatmaz, incelemeye gönderir; sonuç her zaman kayıtlıdır." cta={{ href: '/iletisim?hizmet=automation', label: 'Akışınızı konuşalım' }}/>
  </PentaPage>;
}
