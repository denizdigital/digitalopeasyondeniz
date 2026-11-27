import { useCallback, type CSSProperties } from 'react';
import gsap from 'gsap';
import { Approaches, BoxSection, Closing, CriteriaSection, FaqSection, Glyph, Heading, PentaPage, RefsSection, ToolsSection, Topbar, Crumb, type ApproachItem, type MotionContext } from './kit';
import { SEO_HERO } from '../corporate/assets';
import './pages.css';

// SEO & GEO page after the reference SEO layout: two pinned scenes, a GEO section, then the shared sections. DDO content and palette.
// No ranking or AI-answer placement is promised anywhere on the page.
const QUERY = 'Web sitenizi aramalarda üst sıralara taşıyın';

const chapters = [
  ['Başarıya Giden Yolda Doğru Kelimeler', 'Müşterilerinizin sizi ararken kullandığı ifadeleri, arama hacmi ve satın alma niyetiyle birlikte inceleriz. Her sayfaya tek bir ana niyet veririz; benzer sayfaların birbiriyle yarışmasını önleriz.'],
  ['Ortalama İçerikle Yetinmeyin', 'Arama sonuçlarında öne çıkan sayfaları okur, eksik bıraktıkları soruları buluruz. İçeriği bu sorulara açık ve doğrulanabilir yanıtlar verecek şekilde yeniden yazarız.'],
  ['Yapay Zekâ Yanıtlarında Anlaşılır Olun', 'Yapay zekâ destekli arama deneyimleri, yanıtlarını taranabilir ve dizine eklenmiş sayfalardan derler. Cevabı sayfanın ilk cümlelerinde açıkça veren, yapılandırılmış veriyle desteklenen içerik kaynak olarak kullanılmaya daha uygundur.'],
  ['SEO & GEO Stratejinizi İleriye Taşıyın', 'Teknik altyapı, sayfa hızı ve iç bağlantılar düzenlendikten sonra yeni içerik planını aylık takvime bağlarız. Search Console verisiyle hangi sayfanın büyüdüğünü takip ederiz.'],
  ['Güçlü ve Doğal Bağlantılar', 'Sektörünüzdeki saygın kaynaklardan, içeriğin hak ettiği bağlantıları kazanmaya odaklanırız. Hızlı ama riskli bağlantı paketleri kullanmayız.'],
] as const;

// GEO: generative engine optimization, explained as verifiable work, not as a placement promise.
const geo = [
  ['Taranabilir ve Dizine Eklenebilir', 'Yapay zekâ özetleri de arama dizinine dayanır. Önce sayfaların taranabildiğini, dizine eklendiğini ve snippet gösterimine uygun olduğunu doğrularız.', 'search'],
  ['Soruya Doğrudan Yanıt', 'Başlıkları kullanıcının sorularına göre kurar, her bölümün ilk cümlesinde net cevabı verir, ayrıntıyı ardından ekleriz. Önemli bilgiler görselde değil metinde yer alır.', 'chat'],
  ['Yapılandırılmış Veri', 'Organization, Product, Article ve FAQ gibi işaretlemeleri yalnızca sayfada görünen bilgilerle eşleşecek şekilde kurar ve doğrularız.', 'code'],
  ['Kaynak Olarak Güvenilirlik', 'Yazarı, tarihi, iletişim bilgisi ve kaynakları açık; tutarlı ve güncel içerik, hem kullanıcıların hem de yapay zekâ destekli aramaların başvurabileceği bir kaynak oluşturur.', 'shield'],
] as const;

const results = [
  ['ornek-rehber.com', 'Arama motoru optimizasyonu nedir? Başlangıç rehberi', 'Arama motorlarının sayfaları nasıl taradığını ve sıraladığını anlatan temel bir kaynak.'],
  ['dijital-notlar.net', 'Web siteniz için 10 teknik SEO kontrolü', 'Sayfa hızı, site haritası ve yönlendirmeler için kontrol listesi.'],
  ['ornek-forum.org', 'SEO çalışması ne kadar sürer?', 'Kullanıcıların deneyimlerini paylaştığı bir tartışma başlığı.'],
  ['blog-ornegi.com', 'Anahtar kelime araştırması nasıl yapılır?', 'Arama hacmi ve rekabet verisiyle kelime seçimi üzerine bir yazı.'],
] as const;

const services = [
  ['SEO & GEO Danışmanlığı', 'Sitenizin mevcut durumunu denetler, klasik arama ve yapay zekâ destekli aramalar için öncelikli işleri etkisine göre sıralayan bir yol haritası hazırlarız.', '/brand/tiles/seo.webp'],
  ['Uluslararası SEO', 'Çok dilli siteler için dil ve bölge etiketlerini, adres yapısını ve yerel anahtar kelime planını kurarız.', '/brand/tiles/software.webp'],
  ['E-Ticaret SEO', 'Kategori ve ürün sayfalarını arama niyetine göre düzenler, filtre sayfalarının dizine eklenmesini kontrol altına alırız.', '/brand/tiles/commerce.webp'],
  ['Teknik SEO', 'Tarama, dizine ekleme, sayfa hızı ve yapılandırılmış veri sorunlarını geliştirme ekibimizle birlikte gideririz.', '/brand/tiles/automation.webp'],
  ['Yerel SEO', 'İşletme profilinizi, konum sayfalarınızı ve yorum yönetimini haritalarda bulunur olmanız için düzenleriz.', '/services/meta/box-retarget.webp'],
  ['GEO İçerik Yapısı', 'Sık sorulan soruları, ürün ve hizmet bilgisini yapay zekâ destekli aramaların anlayabileceği açık, alıntılanabilir bir içerik yapısına dönüştürürüz.', '/services/meta/box-lead.webp'],
] as const;

const tools = [
  ['Google Search Console', 'Hangi aramalarda göründüğünüzü, tıklama oranını ve dizine ekleme sorunlarını takip ederiz; yapay zekâ özelliklerindeki gösterimler de bu raporlara dahildir.', 'search'],
  ['Google Analytics 4', 'Organik ziyaretlerin sitedeki yolunu ve dönüşüme katkısını ölçeriz.', 'analytics'],
  ['Sayfa Hızı Ölçümleri', 'Core Web Vitals değerlerini gerçek kullanıcı verisiyle izler, yavaş sayfaları önceliklendiririz.', 'speed'],
  ['Tarama Araçları', 'Sitenizi bir arama motoru gibi tarar; kırık bağlantıları ve kopya sayfaları buluruz.', 'globe'],
  ['Anahtar Kelime Araçları', 'Arama hacmini, rekabeti ve sıralama değişimlerini düzenli olarak izleriz.', 'target'],
  ['Yapılandırılmış Veri', 'Ürün, makale ve SSS işaretlemeleriyle arama sonuçlarında daha zengin görünmenizi sağlarız.', 'code'],
  ['Looker Studio', 'SEO verisini anlaşılır aylık panolarda bir araya getiririz.', 'manager'],
] as const;

const approaches: readonly ApproachItem[] = [
  ['', 'Alanında Uzman Ekip', 'İçerik, teknik altyapı ve geliştirme aynı ekipte çalışır; önerilen değişiklik sitenize gerçekten uygulanır.', 'users', 'violet'],
  ['', 'Ölçülebilir İlerleme', 'Sıralama, tıklama ve dönüşüm değişimini aylık raporda sayfa sayfa paylaşırız.', 'measure', 'deep'],
  ['', 'Uzun Vadeli Düşünce', 'Hızlı ama riskli yöntemler yerine sitenizi kalıcı olarak güçlendiren çalışmaları seçeriz.', 'shield', 'gold'],
  ['', 'Şeffaf Raporlama', 'Hangi işi neden yaptığımızı ve sonraki ayın önceliklerini açıkça yazarız.', 'doc', 'sky'],
  ['', 'İçerik Odağı', 'Kullanıcının sorusuna gerçekten yanıt veren içerik, kalıcı sıralamanın temelidir.', 'pen', 'teal'],
] as const;

const faq = [
  ['SEO hizmeti nedir, neden önemlidir?', 'SEO, sitenizin arama motorlarında ilgili aramalarda görünür olması için yapılan teknik, içerik ve bağlantı çalışmalarının bütünüdür. Ücretli reklamdan farklı olarak her tıklama için ödeme yapmazsınız; iyi kurulmuş bir sayfa uzun süre ziyaretçi getirmeye devam eder.'],
  ['GEO nedir, SEO’dan farkı ne?', 'GEO (generative engine optimization), içeriğinizin yapay zekâ destekli arama deneyimlerinde anlaşılır ve kaynak olarak kullanılabilir olmasına yönelik çalışmalardır. Google’ın açıklamalarına göre bu yüzeyler de temel arama sistemlerine dayanır; bu yüzden GEO, sağlam bir SEO temelinin üzerine kurulur.'],
  ['Yapay zekâ yanıtlarında görünmeyi garanti ediyor musunuz?', 'Hayır. Hiçbir ajans yapay zekâ yanıtlarında veya arama sonuçlarında belirli bir yer garanti edemez. Sayfalarınızı taranabilir, anlaşılır ve güvenilir kaynak niteliğinde hazırlar, gösterimleri Search Console verisiyle izleriz.'],
  ['SEO sonuçları ne zaman görülür?', 'Teknik düzeltmelerin etkisi birkaç hafta içinde görülebilir. İçerik ve bağlantı çalışmalarının arama görünürlüğüne yansıması genellikle aylar sürer.'],
  ['Sıralama garantisi veriyor musunuz?', 'Hayır. Arama motorlarının sıralama kararını kimse garanti edemez. Bunun yerine yapılacak işleri, takvimi ve ölçeceğimiz göstergeleri baştan belirleriz.'],
  ['SEO ve Google Ads birlikte mi yürütülmeli?', 'Birbirini tamamlarlar. Reklam verisi hangi kelimelerin satışa dönüştüğünü hızla gösterir; SEO bu kelimelerde kalıcı görünürlük kazanmanızı sağlar.'],
] as const;

export function SeoPage() {
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    // Scene 1: the heading lifts away, the sphere rises and grows faint, the slogan rises in and fills.
    // Phones play the same story over a shorter pin and a lighter scrub so the scene answers the thumb quickly.
    const intro = page.querySelector<HTMLElement>('.seo-intro')!;
    gsap.timeline({ scrollTrigger: { trigger: intro, start: 'bottom bottom', end: mobile ? 'bottom+=110% bottom' : 'bottom+=150% bottom', scrub: mobile ? .7 : 1.5, pin: true } })
      .to(intro.querySelector('.seo-copy'), { opacity: 0, yPercent: -50, duration: .5, ease: 'none' }, 0)
      .to(intro.querySelector('.seo-object'), { opacity: .18, yPercent: -10, scale: 1.14, duration: 1, ease: 'none' }, .25)
      .fromTo(intro.querySelector('.seo-slogan'), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .5, ease: 'none' }, .5)
      .fromTo(intro.querySelector('.seo-slogan .mx-fill'), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: .9, ease: 'none' }, .7)
      .to({}, { duration: .45 });
    // Scene 2: the query types itself, DDO's result appears, the search moves aside, chapters and the climb follow.
    const scene = page.querySelector<HTMLElement>('.seo-search')!;
    const chapterEls = Array.from(scene.querySelectorAll<HTMLElement>('.seo-chapter'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: scene, start: 'bottom bottom', end: mobile ? 'bottom+=340% bottom' : 'bottom+=620% bottom', scrub: mobile ? .7 : 1.25, pin: true } })
      .from(scene.querySelectorAll('.seo-char'), { opacity: 0, stagger: .02, duration: .01, ease: 'none' }, 0)
      .from(scene.querySelector('.seo-result.featured'), { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: .5 }, .93)
      // On phones the results sit above the chapters, so the search settles upward instead of sideways.
      .from(scene.querySelector('.seo-serp'), mobile ? { yPercent: 28, scale: 1.12, transformOrigin: 'top center', duration: .5 } : { xPercent: -60, scale: 1.4, transformOrigin: 'top center', duration: .5 }, 1.43)
      .from(scene.querySelector('.seo-chapters'), mobile ? { y: 40, opacity: 0, duration: .5 } : { xPercent: -25, opacity: 0, duration: .5 }, 1.93)
      .from(scene.querySelectorAll('.seo-result.other'), { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, stagger: .25, duration: .5 }, 2.43);
    // Each chapter takes the stage in turn while DDO's result climbs one place.
    chapterEls.forEach((el, i) => {
      if (i === 0) return;
      const at = 3.6 + (i - 1) * 1.1;
      tl.to(chapterEls[i - 1], { opacity: 0, y: -30, duration: .4 }, at).fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, at + .3)
        .to(scene.querySelector('.seo-list'), { '--rank': chapterEls.length - 1 - i, duration: .6 }, at);
    });
    tl.to({}, { duration: .6 });
  }, []);

  return <PentaPage motion={motion} className="seo-page">
    <section className="seo-intro mx-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <picture className="seo-object" aria-hidden="true"><source media="(max-width: 767px)" srcSet={SEO_HERO.mobile}/><img src={SEO_HERO.desktop} alt="" fetchPriority="high"/></picture>
      <div className="seo-copy mx-hero-copy mx-wrap"><h1>SEO & GEO ile <br/>Aramalarda Bulunur Olun</h1><p className="mx-lead">Arama motorlarında ve yapay zekâ destekli aramalarda anlaşılır, güvenilir bir kaynak olmak için ölçülebilir çalışmalar.</p><Crumb label="SEO & GEO" href="/hizmetler/seo-geo"/></div>
      <div className="seo-slogan mx-wrap"><p><span className="mx-fill">Arama motorları ve yapay zekâ destekli aramalar, yanıt oluştururken taranabilir, güvenilir ve soruyu açıkça yanıtlayan sayfalara başvurur. DDO sitenizin teknik altyapısını, içeriğini ve yapılandırılmış verisini bu ölçütlere göre düzenler; görünürlüğü destekler, garanti etmez.</span></p></div>
    </section>

    <section className="seo-search">
      <div className="seo-search-inner mx-wrap">
        <div className="seo-chapters">{chapters.map(([title, text], i) => <article key={title} className="seo-chapter"><span>0{i + 1}</span><h2>{title}</h2><p>{text}</p></article>)}</div>
        <div className="seo-serp">
          <div className="seo-bar"><span>{Array.from(QUERY).map((c, i) => <span key={i} className="seo-char">{c}</span>)}</span><Glyph name="search"/></div>
          <div className="seo-list" style={{ '--rank': chapters.length - 1 } as CSSProperties}>
            <div className="seo-result featured"><small>deniz-digital-operate › hizmetler › seo-geo</small><h3>SEO & GEO Hizmeti | Deniz Digital Operate</h3><p>Teknik SEO, içerik ve yapılandırılmış veriyle sitenizi aramalarda ve yapay zekâ destekli aramalarda anlaşılır kılıyoruz.</p></div>
            {results.map(([url, title, text], i) => <div key={url} className="seo-result other" style={{ '--i': i } as CSSProperties}><small>{url}</small><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </div>
    </section>

    <CriteriaSection heading={<Heading muted="GEO:" strong="Yapay Zekâ Aramalarında Bulunabilirlik" mutedFirst/>} items={geo}
      intro="Yapay zekâ destekli arama deneyimleri yanıtlarını web’deki sayfalardan derler ve kaynak gösterir. Bu yüzeyler için özel bir dosya ya da gizli bir işaretleme gerekmez; sağlam bir SEO temeli, açık yazılmış içerik ve doğru yapılandırılmış veri gerekir. Bu çalışmalar görünürlüğü destekler, bir yer garantisi vermez."/>
    <BoxSection heading={<h2 className="mx-h2 center">SEO & GEO<br/>Hizmetlerimiz</h2>} items={services}
      intro="İşletmenizin ölçeğine ve sektörüne göre ihtiyaç duyduğu SEO ve GEO çalışmalarını seçer, uygulamayı geliştirme ekibimizle birlikte yürütürüz."/>
    <ToolsSection heading={<Heading muted="SEO & GEO Hizmetimizde" strong="Kullandığımız Araçlar" mutedFirst/>} items={tools} start={3}
      intro="Arama verisini, teknik taramayı ve kullanıcı davranışını birlikte okuyarak her ay neyin işe yaradığını görünür kılıyoruz."/>
    <Approaches strong="SEO & GEO’da" muted="Neden DDO?" items={approaches}/>
    <Closing quote="Görünür olmak, bulunmayı hak etmekle başlar." back="İyi bir sayfa, arama motoru için değil, arayan kişi için yazılır." cta={{ href: '/iletisim?hizmet=seo', label: 'Projenizi başlatın' }}/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-strong">SEO & GEO</span> <span className="mx-muted">Hakkında Sık Sorulanlar</span></h2>} items={faq}/>
    <RefsSection/>
  </PentaPage>;
}
