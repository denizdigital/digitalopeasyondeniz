import { useCallback } from 'react';
import gsap from 'gsap';
import { Approaches, BoxSection, Closing, CriteriaSection, FillSlogan, Glyph, Heading, HeroCopy, PentaPage, RefsSection, ToolsSection, Topbar, type ApproachItem, type MotionContext } from './kit';
import { GOOGLE_ADS } from '../corporate/assets';
import './pages.css';

// Reference-matched layout of the Google Ads page. DDO content, palette and imagery.
const services = [
  ['Kampanya Stratejisi Geliştirme', 'Hedefinize göre arama, alışveriş, görüntülü reklam ve Performance Max kampanyalarından hangisinin ne zaman çalışacağını belirleriz.', '/brand/tiles/automation.webp'],
  ['Anahtar Kelime Araştırması', 'Müşterilerinizin gerçekten aradığı ifadeleri, satın alma niyetine göre gruplar; boşa harcanan aramaları negatif listelerle ayıklarız.', '/brand/tiles/seo.webp'],
  ['Reklam Metinleri Yazımı', 'Arama ifadesiyle aynı dili konuşan başlıklar ve açıklamalar yazar, uzantılarla reklamınıza daha fazla yer kazandırırız.', '/brand/tiles/brand.webp'],
  ['Hedefleme ve Optimizasyon', 'Konum, cihaz, saat ve kitle ayarlarını gelen veriye göre düzenler; teklif stratejisini dönüşüm hedefinize bağlarız.', '/services/meta/box-retarget.webp'],
  ['Performans Takibi ve Raporlama', 'Dönüşüm etiketlerini kurar, gelen talebi ve satışı kampanya düzeyinde raporlarız.', '/services/meta/box-lead.webp'],
  ['Google Ads Danışmanlığı', 'Kendi hesabını yöneten ekipler için hesap denetimi yapar, öncelikli düzeltmeleri birlikte uygularız.', '/brand/tiles/ads.webp'],
] as const;

// The working checklist, grouped into the four phases of an account (shown as a composition, not a tick list).
const phases = [
  ['Kurulum', 'Hesabın temeli', 'Hedef, bütçe ve ölçüm doğru kurulmadan hiçbir kampanya yayına girmez.', ['Hesap yapısı denetimi', 'Hedef ve bütçe planı', 'Dönüşüm etiketleri', 'Google Analytics 4 bağlantısı', 'Merchant Center akışı']],
  ['Kurgu', 'Doğru arama, doğru mesaj', 'Kelimeler niyete göre gruplanır; reklam metni ve açılış sayfası aynı vaadi taşır.', ['Anahtar kelime araştırması', 'Negatif kelime listeleri', 'Reklam grubu kurgusu', 'Başlık ve açıklamalar', 'Açılış sayfası uyumu']],
  ['Optimizasyon', 'Her hafta küçük kararlar', 'Teklif, hedefleme ve kreatif varyasyonlar gelen veriye göre haftalık güncellenir.', ['Teklif stratejisi', 'Konum, saat ve cihaz ayarları', 'A/B reklam testleri', 'Yeniden pazarlama listeleri', 'Geçersiz trafik kontrolü']],
  ['Rapor', 'Açık sonuç, net sonraki adım', 'Harcama, gelen talep ve satış aynı raporda; bir sonraki ayın önceliğiyle birlikte paylaşılır.', ['Haftalık özet', 'Aylık rapor', 'Değerlendirme görüşmesi', 'Sonraki dönem planı', 'Hesap erişimi sizde']],
] as const;

// Invalid clicks: what Google filters itself, what we watch, and the protections that exist. No blocking guarantee.
const invalid = [
  ['Google’ın otomatik filtresi', 'Google, geçersiz saydığı tıklamaları otomatik olarak ayıklar ve bunlar için ücret almaz. Ay sonundan önce tespit edilen geçersiz etkileşimlerin maliyeti kampanya bütçesine geri yansır. Filtrelenen hacmi “Geçersiz tıklamalar” sütunuyla raporlarımıza ekleriz.'],
  ['Şüpheli trafiğin işaretleri', 'Tek bir konumdan veya yerleşimden gelen ani tıklama artışı, sitede neredeyse sıfır kalma süresi, dönüşümsüz yükselen tıklama oranı ve olağandışı saatlerde yoğunlaşan tıklamalar için kampanya ve analitik verisini birlikte inceleriz.'],
  ['Uyguladığımız korumalar', 'Gerekli durumlarda IP adreslerini hariç tutarız (Google kampanya başına 500 adrese izin verir; bazı kampanya türlerinde kullanılamaz). Düşük kaliteli yerleşimleri, alakasız arama terimlerini ve hedef dışı konumları kampanyalardan çıkarırız.'],
  ['İnceleme talebi', 'Filtrenin yakalamadığını düşündüğümüz bir hareket görürsek, son 60 gün içindeki etkinlik için kanıtlarıyla birlikte Google’a geçersiz trafik inceleme talebi açarız. Sonucu ve varsa kredi bilgisini raporda paylaşırız.'],
] as const;
const approachImages = ['/services/meta/box-lead.webp', '/services/meta/box-catalog.webp', '/services/meta/box-retarget.webp', '/services/desktop.webp', '/worlds/drone.webp'];

const approaches: readonly ApproachItem[] = [
  ['', 'Potansiyel Müşteri Kazanımı', 'Form ve arama dönüşümlerini ölçerek talep toplayan kampanyalar kurar, gelen talebin kalitesini ekibinizle birlikte izleriz.', 'users', 'violet'],
  ['', 'E-Ticaret', 'Ürün akışınızı Merchant Center ile eşleştirir, alışveriş ve Performance Max kampanyalarını kâr marjına göre yönetiriz.', 'cart', 'deep'],
  ['', 'Yeniden Pazarlama', 'Sitenizi ziyaret eden kişilere arama ve görüntülü ağda, bıraktıkları adıma uygun bir mesajla yeniden ulaşırız.', 'target', 'gold'],
  ['', 'Açılış Sayfası Uyumu', 'Reklamın vaadini açılış sayfasıyla eşleştirir, kalite puanını ve dönüşüm oranını birlikte iyileştiririz.', 'doc', 'sky'],
  ['', 'Yerel Görünürlük', 'Mağaza ve şube ziyaretleri için konum odaklı kampanyalar kurar, harita ve arama sonuçlarında görünür olmanızı sağlarız.', 'globe', 'teal'],
] as const;

const gains = [
  ['Veriye Dayalı Yaklaşım', 'Kararları tahmine göre değil, hesap ve analitik verisine göre veririz.', 'measure'],
  ['Özgün Strateji', 'Her hesabı sektörüne, marjına ve satış döngüsüne göre ayrı kurarız.', 'target'],
  ['Reklam Bütçesi Verimliliği', 'Dönüşüm getirmeyen aramaları ayıklayarak bütçeyi işe yarayan kampanyalara kaydırırız.', 'budget'],
  ['Detaylı Pazar Analizi', 'Rakiplerin hangi ifadelerde göründüğünü ve tekliflerini düzenli olarak izleriz.', 'search'],
  ['Özgün ve Dinamik İçerik', 'Reklam metinlerini aramanın diline göre yazar, düzenli olarak yeniler ve test ederiz.', 'pen'],
  ['Sürekli Optimizasyon', 'Teklifleri, hedeflemeyi ve reklam varyasyonlarını haftalık olarak gözden geçiririz.', 'speed'],
  ['Açık ve Anlaşılır Raporlama', 'Raporlarda harcamayı, gelen talebi ve bir sonraki adımı sade bir dille paylaşırız.', 'doc'],
  ['Özelleştirilmiş Danışmanlık', 'Ekibinizle düzenli görüşür, hesabınızın neden böyle kurulduğunu anlatırız.', 'chat'],
] as const;

const tools = [
  ['Google Ads', 'Arama, alışveriş, görüntülü ve video kampanyalarını kurar, teklif stratejilerini yönetiriz.', 'search'],
  ['Google Analytics 4', 'Reklamdan gelen ziyaretin sitedeki yolunu izler, dönüşümleri kampanyalara bağlarız.', 'analytics'],
  ['Google Tag Manager', 'Dönüşüm ve yeniden pazarlama etiketlerini tek bir yerden kurar ve test ederiz.', 'code'],
  ['Merchant Center', 'Ürün akışınızı hazırlar, alışveriş kampanyaları için onay sorunlarını gideririz.', 'cart'],
  ['Search Console', 'Organik ve ücretli arama ifadelerini birlikte okuyarak kelime planını güçlendiririz.', 'globe'],
  ['Looker Studio', 'Harcama ve dönüşüm verisini anlaşılır panolarda bir araya getiririz.', 'manager'],
  ['YouTube Reklamları', 'Kısa video reklamlarla arama kampanyalarınızı destekleyen bilinirlik oluştururuz.', 'youtube'],
] as const;

// A search page drawn as interface: the query types itself, then DDO's sponsored result appears.
function SearchScene() {
  return <div className="ga-screen">
    <div className="ga-browser"><span/><span/><span/><div className="ga-url">arama · dijital ajans istanbul</div></div>
    <div className="ga-results">
      <div className="ga-query"><Glyph name="search"/><span className="ga-typed">dijital reklam ajansı istanbul</span><i className="ga-caret"/></div>
      <div className="ga-tabs"><b>Tümü</b><span>Haritalar</span><span>Görseller</span><span>Haberler</span></div>
      <article className="ga-ad"><small>Sponsorlu · deniz-digital-operate</small><h3>Deniz Digital Operate | Reklam, Yazılım ve Kreatif</h3><p>Google Ads ve sosyal medya kampanyalarınızı ölçülebilir hedeflerle yönetiyoruz. Ön görüşme için başvurun.</p>
        <div className="ga-links"><span>Google Ads Yönetimi</span><span>SEO & GEO</span><span>Web Yazılım</span><span>İletişim</span></div></article>
      {[0, 1, 2].map(i => <div key={i} className="ga-organic"><i/><i/><i/></div>)}
    </div>
  </div>;
}

export function GoogleAdsPage() {
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    // The device rises in on its own layer; the outer frame then holds while the scroll enlarges it and fades its lower half.
    const scene = page.querySelector<HTMLElement>('.ga-laptop')!;
    gsap.from(scene.querySelector('.ga-device'), { opacity: 0, yPercent: 30, duration: .5, delay: .28, ease: 'power2.out' });
    gsap.to(scene, { scale: 1.22, '--ga-fade': .5, ease: 'none', scrollTrigger: { trigger: scene, start: '25% center', end: '75% center', scrub: mobile ? .7 : 1.25, pin: true } });
    // Assurance: the rail fills as the phases pass the middle of the screen; each phase lights up in turn and dims back on the way up.
    const assure = page.querySelector<HTMLElement>('.ga-assure')!;
    const list = assure.querySelector<HTMLElement>('.ga-phases')!;
    gsap.fromTo(list, { '--fill': 0 }, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: mobile ? .5 : 1 } });
    assure.querySelectorAll<HTMLElement>('.ga-phase').forEach(el => gsap.fromTo(el, { '--on': 0 }, { '--on': 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 50%', scrub: mobile ? .5 : 1 } }));
    gsap.fromTo(assure.querySelector('.ga-assure-visual img'), { yPercent: -6, scale: 1.08 }, { yPercent: 6, scale: 1, ease: 'none',
      scrollTrigger: { trigger: assure, start: 'top bottom', end: 'bottom top', scrub: mobile ? .5 : 1 } });
    gsap.fromTo(assure.querySelectorAll('.ga-float'), { y: (i: number) => 40 + i * 24 }, { y: 0, ease: 'none', stagger: .1,
      scrollTrigger: { trigger: assure, start: 'top 80%', end: 'center center', scrub: mobile ? .5 : 1 } });
  }, []);
  return <PentaPage motion={motion} className="ga-page">
    <section className="mx-hero ga-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <HeroCopy title={<>Google Ads’de Aranan <br/>Marka Siz Olun</>} lead="Satın almaya hazır kişilere, aradıkları anda ulaşın." crumb="Google Ads Yönetimi" href="/hizmetler/ads"/>
      <div className="ga-laptop" aria-hidden="true"><div className="ga-device"><SearchScene/></div></div>
      <FillSlogan>Reklam dilini sadeleştiriyoruz. Hangi aramada göründüğünüzü, kaça mal olduğunu ve kaç talep getirdiğini açıkça paylaşıyor; bütçeyi işe yarayan aramalara kaydırıyoruz.</FillSlogan>
    </section>
    <BoxSection heading={<h2 className="mx-h2 center">Google Ads Hizmetinde<br/>Sunduklarımız</h2>} items={services}
      intro="Arama ağı, alışveriş ve görüntülü reklam kampanyalarınızı hedefinize göre kurar, her hafta gelen veriye göre yönetiriz."/>
    <section className="mx-section ga-assure" aria-labelledby="ga-assure-title">
      <div className="mx-wrap">
        <div className="mx-intro mx-reveal"><h2 id="ga-assure-title" className="mx-h2 center"><span className="mx-muted">Google Reklamlarınız</span><br/><span className="mx-strong">DDO Güvencesiyle Emin Ellerde</span></h2>
          <p>Bir hesabı dört aşamada yönetiriz. Her aşamanın kendi kontrol listesi vardır ve yeni bir kampanya açıldığında aynı adımlar o kampanya için de tekrarlanır.</p></div>
        <div className="ga-assure-grid">
          <figure className="ga-assure-visual" aria-hidden="true">
            <img src={GOOGLE_ADS.assurance} alt="" loading="lazy"/>
            <div className="ga-float f1"><Glyph name="check"/><span><b>20 kontrol</b><small>her hesapta</small></span></div>
            <div className="ga-float f2"><Glyph name="calendar"/><span><b>Haftalık</b><small>optimizasyon</small></span></div>
            <div className="ga-float f3"><Glyph name="doc"/><span><b>Aylık rapor</b><small>ve sonraki adım</small></span></div>
          </figure>
          <ol className="ga-phases">{phases.map(([name, title, text, items], i) => <li key={name} className="ga-phase">
            <span className="ga-phase-no">0{i + 1}</span>
            <div><small>{name}</small><h3>{title}</h3><p>{text}</p><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></div>
          </li>)}</ol>
        </div>
      </div>
    </section>
    <Approaches strong="Kazanmak İçin Tasarlanmış" muted="Google Ads Yönetimi" items={approaches} image={i => approachImages[i]}/>
    <section className="mx-section ga-invalid" aria-labelledby="ga-invalid-title">
      <div className="mx-wrap narrow ga-invalid-grid">
        <div className="ga-invalid-head mx-reveal">
          <h2 id="ga-invalid-title" className="mx-h2 left"><span className="mx-strong">Geçersiz Tıklamaları ve Şüpheli Trafiği</span><br/><span className="mx-muted">Nasıl İzliyoruz?</span></h2>
          <p>Her reklam hesabı zaman zaman anlamsız tıklamalar alır. Bir kısmını Google kendisi ayıklar; geri kalanını fark etmek için kampanya verisini düzenli olarak inceleriz. Hiçbir yöntem tüm geçersiz tıklamaları engellemeyi garanti etmez; amaç, şüpheli harcamayı erken görmek ve doğru adımı atmaktır.</p>
          <img src={GOOGLE_ADS.invalid} alt="" loading="lazy"/>
          <a className="ga-invalid-link" href="/blog/google-ads-gecersiz-tiklama-ve-supheli-trafik">Ayrıntılı rehber: geçersiz tıklama nasıl izlenir? ↗</a>
        </div>
        <ol className="ga-invalid-list">{invalid.map(([title, text], i) => <li key={title} className="mx-reveal"><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div>
    </section>
    <CriteriaSection cards heading={<Heading muted="DDO ile" strong="Neler Kazanacaksınız?" mutedFirst/>} items={gains}
      intro="Google Ads yönetiminde bütçenizi korumak, en az yeni müşteri kazanmak kadar önemlidir. Çalışmalarımızı aşağıdaki sekiz ilkeye göre yürütürüz."/>
    <ToolsSection heading={<Heading muted="Reklam Başarılarınızı Çeşitli" strong="Kanallara Taşımaya Hazır mısınız?" mutedFirst/>} items={tools} start={3}
      intro="Google’ın reklam ve ölçüm araçlarını birlikte kullanarak arama kampanyalarınızı alışveriş, video ve yeniden pazarlama kanallarıyla destekliyoruz."/>
    <RefsSection/>
    <Closing quote="Aranan anda orada olmak, rastlantı değildir." back="Doğru kelime, doğru teklif ve doğru açılış sayfası birlikte çalıştığında görünürsünüz." cta={{ href: '/iletisim?hizmet=ads', label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}
