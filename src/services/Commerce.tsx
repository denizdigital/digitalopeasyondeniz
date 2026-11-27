import { useCallback } from 'react';
import gsap from 'gsap';
import { Approaches, Closing, CriteriaSection, FaqSection, FeaturedRefs, FillSlogan, Glyph, Heading, HeroCopy, Intro, PentaPage, Topbar, type ApproachItem } from './kit';
import { COMMERCE } from '../corporate/assets';
import './pages.css';

// Reference-matched layout of the e-commerce page. DDO content, palette and imagery.
const approaches: readonly ApproachItem[] = [
  ['', 'E-Ticaret Danışmanlığı', 'Ürün yelpazenize, stok yapınıza ve satış kanallarınıza uygun altyapıyı birlikte seçeriz.', 'chat', 'violet'],
  ['', 'E-Ticaret UI ve UX Arayüz Tasarımı', 'Ürün keşfinden ödemeye kadar her adımı telefonda test ederek tasarlarız.', 'layers', 'sky'],
  ['', 'Platform Bazlı Geliştirme', 'Shopify, WooCommerce veya ikas gibi platformlarda temayı ve eklentileri işletmenize göre uyarlarız.', 'code', 'deep'],
  ['', 'Özel E-Ticaret Geliştirme', 'Hazır platformların yetmediği iş akışları için size özel bir mağaza ve yönetim paneli geliştiririz.', 'spark', 'gold'],
  ['', 'Pazaryeri Entegrasyonu', 'Stok, fiyat ve siparişleri pazaryerleriyle tek panelden yönetmenizi sağlarız.', 'link', 'teal'],
] as const;

// Logos exactly as each platform publishes them (public/logos/SOURCES.txt). Light marks sit on a dark tile, dark marks on a light one.
const platforms = [
  ['Shopify', 'shopify', 'dark'], ['WooCommerce', 'woocommerce', 'light'], ['ikas', 'ikas', 'light'],
  ['IdeaSoft', 'ideasoft', 'light'], ['Ticimax', 'ticimax', 'light'], ['T-Soft', 'tsoft', 'light'],
] as const;

const solutions = [
  ['E-Ticaret Platform Taşıma', 'Ürünleri, müşterileri ve sipariş geçmişini veri kaybı olmadan yeni platforma taşırız; eski adresleri yönlendiririz.', 'truck'],
  ['Sanal POS Kurulumu', 'Bankanızla anlaşmalı sanal POS ve ödeme sağlayıcılarını güvenli biçimde mağazanıza bağlarız.', 'card'],
  ['E-Ticaret Sitesi Yönetimi', 'Ürün girişi, kampanya ve banner güncellemelerini düzenli olarak sizin yerinize yaparız.', 'manager'],
  ['Mail Adreslerinin Tanımlanması', 'Sipariş, destek ve iade e-postaları için kurumsal adresleri ve gönderim ayarlarını yaparız.', 'chat'],
  ['Pazaryeri Entegrasyonu', 'Trendyol, Hepsiburada ve benzeri pazaryerlerine ürün ve stok aktarımını kurarız.', 'link'],
  ['Kargo Entegrasyonu', 'Kargo firmalarıyla gönderi oluşturmayı ve takip numarası paylaşımını otomatikleştiririz.', 'truck'],
  ['Ürün Fotoğrafçılığı', 'Ürün sayfaları ve reklamlar için tutarlı ışık ve kadrajla ürün çekimleri yaparız.', 'camera'],
  ['Performans ve SEO', 'Kategori ve ürün sayfalarının hızını ve arama görünürlüğünü yayına almadan önce kontrol ederiz.', 'speed'],
] as const;

const faq = [
  ['DDO ile bir e-ticaret sitesi ne kadar sürede yayına alınır?', 'Platform bazlı projeler genellikle dört ila sekiz hafta sürer. Özel geliştirme gerektiren mağazalarda süreyi keşif görüşmesinden sonra iş kalemleriyle birlikte paylaşıyoruz.'],
  ['Hangi altyapıyı kullanmalıyım?', 'Ürün sayısı, varyant yapısı, entegrasyon ihtiyacı ve bütçenize göre öneri sunuyoruz. Hazır platform yeterliyse özel geliştirme önermiyoruz.'],
  ['Yayından sonra destek veriyor musunuz?', 'Evet. Bakım, güncelleme, kampanya hazırlığı ve reklam yönetimi için aylık destek paketleri sunuyoruz.'],
] as const;

export function CommercePage() {
  const motion = useCallback((page: HTMLElement) => {
    // The cover grows to full bleed and loses its corners while the heading lifts away.
    const field = page.querySelector<HTMLElement>('.ec-cover-field')!;
    gsap.timeline({ scrollTrigger: { trigger: field, start: 'top center', end: 'center center', scrub: 1.05 } })
      .to(field.querySelector('.ec-cover'), { scale: 1.38, borderRadius: 0, duration: .5, ease: 'none' }, 0)
      .to(page.querySelector('.ec-hero .mx-hero-copy'), { yPercent: -25, opacity: 0, duration: .5, ease: 'none' }, .1);
  }, []);
  return <PentaPage motion={motion} className="ec-page">
    <section className="mx-hero ec-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <HeroCopy title={<>E-Ticarette Büyümeden Önce <br/>Bizimle Tanışın</>} lead="Satış odaklı, hızlı ve yönetmesi kolay online mağazalar." crumb="E-Ticaret" href="/hizmetler/commerce"/>
      <div className="ec-cover-field"><div className="ec-cover"><img src="/services/desktop.webp" alt="" fetchPriority="high"/></div></div>
      <FillSlogan>E-ticaret sitesi yalnızca bir satış kanalı değildir; markanızın en çok ziyaret edilen mağazasıdır. Ürünü, ödemeyi ve teslimatı aynı özenle tasarlıyoruz.</FillSlogan>
    </section>
    <Approaches strong="E-Ticaret" muted="Hizmetlerimiz" items={approaches} image={i => COMMERCE.services[i]}/>
    <section className="mx-section ec-platforms">
      <div className="mx-wrap narrow">
        <Intro heading={<Heading muted="İhtiyaca Göre Seçtiğimiz" strong="E-Ticaret Altyapıları" mutedFirst/>}>Ürün yapınıza, entegrasyon ihtiyacınıza ve bütçenize göre bu altyapılardan birini birlikte seçer, kurulum ve uyarlamayı yaparız.</Intro>
        <ul className="ec-platform-list">{platforms.map(([name, file, surface]) => <li key={name} className="mx-reveal">
          <span className={'ec-logo ' + surface}><img src={`/logos/${file}.svg`} alt="" loading="lazy"/></span><span className="ec-platform-name">{name}</span></li>)}</ul>
        <p className="ec-platform-note">Logolar ilgili şirketlerin tescilli markalarıdır ve yalnızca altyapıyı tanıtmak için gösterilir; bu liste bir iş ortaklığı beyanı değildir.</p>
      </div>
    </section>
    <CriteriaSection heading={<Heading muted="Anahtar Teslim" strong="Çözümler" mutedFirst/>} items={solutions} images={COMMERCE.solutions}
      intro="Mağazanızın açılışından günlük işleyişine kadar ihtiyaç duyduğunuz kurulumları tek ekipten alırsınız. Her işin sorumlusu ve teslim tarihi bellidir."/>
    <section className="mx-section ec-start">
      <div className="mx-wrap narrow"><Intro heading={<Heading muted="E-Ticarete Başlamak İçin" strong="İhtiyacınız Olan Her Şey Burada" mutedFirst/>}>Altyapı, tasarım, ödeme, kargo, ürün fotoğrafı ve reklam. Hepsini aynı plan üzerinde kurar, mağazanızı satışa hazır hale getiririz.</Intro></div>
    </section>
    <section className="mx-section ec-form-field">
      <div className="mx-wrap narrow ec-form-inner">
        <div className="ec-form-copy mx-reveal">
          <h2 className="mx-h2 left"><span className="mx-muted">E-Ticaret Sitenizi Açın,</span><br/><span className="mx-strong">İnternetten Satışa Başlayın</span></h2>
          <p>Birkaç bilgi bırakın; işletmenize uygun altyapıyı ve yol haritasını birlikte konuşalım.</p>
          <form className="ec-form" action="/iletisim" method="get">
            <input type="hidden" name="hizmet" value="commerce"/>
            <label><span>Adınız</span><input name="ad" autoComplete="given-name" required/></label>
            <label><span>Soyadınız</span><input name="soyad" autoComplete="family-name"/></label>
            <label className="wide"><span>E-posta</span><input name="eposta" type="email" autoComplete="email" required/></label>
            <button className="mx-button" type="submit">Gönder<Glyph name="arrow"/></button>
          </form>
        </div>
        <div className="ec-form-visual mx-reveal"><img src="/worlds/product.webp" alt="" loading="lazy"/></div>
      </div>
    </section>
    <FeaturedRefs/>
    <Closing quote="Mağazanız, siz uyurken de satış yapmalı." back="Bunun için hızlı bir site, güvenilir bir ödeme ve açık bir teslimat sözü gerekir." cta={{ href: '/iletisim?hizmet=commerce', label: 'Projenizi başlatın' }}/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-strong">E-Ticaret Hizmeti</span> <span className="mx-muted">Hakkında Sık Sorulanlar</span></h2>} items={faq}/>
  </PentaPage>;
}
