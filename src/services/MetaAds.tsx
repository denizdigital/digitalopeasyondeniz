import { useCallback, type CSSProperties, type ReactNode } from 'react';
import gsap from 'gsap';
import { Approaches, BoxSection, Closing, CriteriaSection, FaqSection, FillSlogan, Glyph, Heading, HeroCopy, PentaPage, RefsSection, StepsSection, ToolsSection, Topbar } from './kit';

// Reference-matched layout of the social media advertising page (Sosyal Medya Reklamları). DDO content, palette and imagery.
// Temporary approach photos until the produced set arrives (visual request social-ads-approach-5).
const approachImages = ['/services/social/why-content.webp', '/services/meta.webp', '/services/meta/box-retarget.webp', '/services/ads.webp', '/services/social/why-planning.webp'];
const services = [
  ['Görsel Reklamlar', 'Ürünü ve teklifi tek karede anlatan görselleri Instagram, Facebook ve diğer platformların akış ve keşfet yerleşimleri için ayrı kadrajlarla hazırlarız. Her görsel, açılış sayfasındaki ilk ekranla aynı vaadi taşır.', 'box-image'],
  ['Video ve Reels Reklamları', 'İlk üç saniyede ürünü gösteren kısa videolar kurarız. Aynı çekimden dikey Reels, TikTok, kare akış ve hikâye kesitleri çıkarır, hangi açılışın izlenmeyi sürdürdüğünü karşılaştırırız.', 'box-video'],
  ['Hikâye Reklamları', 'Duyuru ve dönemsel teklifleri tam ekran dikey alanda tek bir sonraki adımla sunarız. Metni güvenli alana yerleştirir, bağlantıyı hikâyenin akışına göre sıralarız.', 'box-story'],
  ['Yeniden Pazarlama', 'Sitenizi ziyaret eden, ürün inceleyen veya sepete ekleyen ama dönüşmeyen kişilere bıraktıkları noktaya uygun mesajla yeniden ulaşırız. Satın alanları gereksiz gösterimlerden çıkarırız.', 'box-retarget'],
  ['İş Birliği ve Sponsorlu İçerikler', 'İçerik üreticileri ve sektör hesaplarıyla yapılan iş birliklerini reklam olarak da yayınlanabilecek biçimde planlarız. İş birliğini açıkça belirtir, sonucu diğer kampanyalarla aynı ölçütle izleriz.', 'box-catalog'],
  ['Etkileşim ve Potansiyel Müşteri Kampanyaları', 'Yorum, mesaj ve form getiren kampanyaları ekibinizin yanıt verebileceği hızda kurarız. Form alanlarını gerçekten kullanılan bilgilere indirir, gelen talebi CRM veya e-posta akışınıza bağlarız.', 'box-lead'],
] as const;

const tools = [
  ['Meta Reklam Yöneticisi', 'Facebook ve Instagram kampanyalarında hedef, bütçe, yerleşim ve kreatif setlerini kurar; testleri reklam seti düzeyinde ayırırız.', 'manager'],
  ['TikTok Ads Manager', 'Kısa video odaklı kitlelere dikey kreatiflerle ulaşır, izlenme ve etkileşim sinyallerini diğer platformlarla karşılaştırırız.', 'tiktok'],
  ['LinkedIn Kampanya Yöneticisi', 'Kurumsal hizmetlerde sektör, şirket büyüklüğü ve unvana göre hedefleme yapar; potansiyel müşteri formlarını satış ekibinize bağlarız.', 'linkedin'],
  ['Instagram', 'Akış, hikâye ve Reels yerleşimleri için kadrajı ayrı kurar, profil ile reklamın aynı dili konuşmasını sağlarız.', 'instagram'],
  ['YouTube', 'Video kampanyalarını Google Ads üzerinden yönetir; uzun ve kısa video kesitlerini aynı çekimden hazırlarız.', 'youtube'],
  ['Meta Pixel ve Dönüşüm API’si', 'Sitenizdeki görüntüleme, sepete ekleme ve satın alma adımlarını tarayıcı ve sunucu üzerinden ölçer, sinyal kaybını azaltırız.', 'pixel'],
  ['Google Analytics 4', 'Reklamdan gelen ziyaretin sitedeki yolunu diğer kanallarla birlikte okur, bütçe kararlarını tek bir tabloya bağlarız.', 'analytics'],
] as const;

const criteria = [
  ['Hedef Kitle Analizi', 'Kitleyi ilgi alanından önce ihtiyaçtan tanımlarız. Mevcut müşteri listeleri ve site ziyaretçileriyle platforma uygun benzer kitleler kurarız.', 'audience'],
  ['Etkileyici İçerik', 'Görsel, video ve metin aynı fikri taşır; reklamın vaadi açılan sayfanın ilk ekranında aynı görsel ve aynı cümleyle karşılanır.', 'creative'],
  ['Bütçe Yönetimi', 'Harcamayı, kampanyaların gerçek talebe katkısıyla karşılaştırarak haftalık olarak yeniden dağıtırız.', 'budget'],
  ['Etkileşim ve Dönüşüm Takibi', 'Tıklamayı, mesajı, form kaydını ve satışa giden adımları ayrı ayrı ölçer; raporu bu adımlar üzerinden kurarız.', 'measure'],
] as const;

const approaches = [
  ['Kitle', 'Doğru Kişiyle Başlayın', 'Kampanyayı demografiden değil, ürünün çözdüğü ihtiyaçtan kurarız. Mevcut müşterilerden ve site ziyaretçilerinden yola çıkarak her platformda ayrı kitle hipotezleri test ederiz.', 'audience', 'sky'],
  ['Kreatif', 'Fikri Formata Göre Anlatın', 'Aynı teklifi akış görseli, dikey video ve hikâye için ayrı kadrajlarla hazırlarız. Her kreatife tek bir anlatım görevi veririz.', 'creative', 'violet'],
  ['Huni', 'İlgiyi Sonraki Adıma Taşıyın', 'İlk kez görenle sepete ekleyip ayrılana aynı mesajı göstermeyiz. Tanıtım, değerlendirme ve dönüşüm aşamaları için ayrı kampanyalar kurarız.', 'target', 'teal'],
  ['Ölçüm', 'Kararı Veriye Bağlayın', 'Piksel, sunucu tarafı dönüşüm ve analitik verisini birlikte okur; yalnızca doğrulanmış olayları kampanya kararlarında kullanırız.', 'measure', 'deep'],
  ['Bütçe', 'Harcamayı Sonuca Göre Dağıtın', 'Bütçeyi platformlar ve kampanyalar arasında haftalık performansa göre yeniden dağıtır, öğrenme aşamasını bozmayacak adımlarla değiştiririz.', 'budget', 'gold'],
] as const;

const steps = [
  ['Araştırma ve Plan', 'İşletmenizin hedefini, bütçesini ve satış döngüsünü birlikte inceleriz. Hedef kitleye hangi platformlarda ve hangi formatlarla ulaşılacağını belirleyip bir aksiyon planı hazırlarız.', 'target'],
  ['Ölçüm Altyapısı', 'Piksel, sunucu tarafı dönüşüm ve analitik etiketlerini kurar, test siparişi veya test formuyla doğrularız. Ölçülmeyen bir adımı kampanya kararına dahil etmeyiz.', 'measure'],
  ['Kreatif Üretim ve Test', 'Farklı reklam formatlarını, görselleri ve metinleri deneriz. Akış, hikâye ve Reels kesitlerini ayrı hazırlar, sonuç veren kombinasyonları belirleriz.', 'creative'],
  ['Yayın, Takip ve Haftalık Özet', 'Kampanyaları sorumlu bir ekip üyesi her gün izler. Hafta sonunda gösterim, tıklama başına maliyet ve dönüşüm adımlarını özetleyen kısa bir rapor paylaşır, gereken ayarları yaparız.', 'budget'],
  ['Aylık Rapor ve Değerlendirme', 'Her ayın sonunda ayrıntılı raporu bir toplantıda birlikte değerlendiririz. Bir sonraki dönemde neyi koruyacağımıza ve neyi deneyeceğimize birlikte karar veririz.', 'audience'],
] as const;

const faq = [
  ['Sosyal medya reklamlarına ne kadar bütçe ayırmalıyım?', 'Bütçeyi hedeflenen sonuç, platform sayısı ve test süresine göre belirleriz. İlk ay, kitle ve kreatif hipotezlerini karşılaştırmaya yetecek bir bütçeyle başlar; sonraki ayları gelen veriye göre planlarız.'],
  ['Hangi platformlarda reklam veriyorsunuz?', 'Ağırlıklı olarak Meta (Facebook ve Instagram), TikTok, LinkedIn ve YouTube. Platform seçimini ürününüzün kitlesi ve satış sürecine göre yaparız; her platformu aynı anda açmak zorunda değilsiniz.'],
  ['Sonuçları ne zaman görmeye başlarım?', 'Kampanyalar ilk günlerde öğrenme aşamasından geçer. İlk anlamlı karşılaştırmaları genellikle iki ila dört hafta içinde yapar, kararları bu veriye göre veririz. Belirli bir sonuç garantisi vermeyiz.'],
  ['Reklam görsellerini ve videolarını siz mi hazırlıyorsunuz?', 'Evet. Kreatif prodüksiyon ekibimizle ürün çekimini, kısa videoları ve yerleşimlere uygun kesitleri hazırlıyoruz. Mevcut görselleriniz varsa onları da düzenleyerek kullanabiliriz.'],
  ['Reklam hesabının sahibi kim olur?', 'Reklam hesapları ve ödeme yöntemi işletmenize ait kalır. Bize yalnızca çalışma için gereken yetkileri verirsiniz.'],
  ['Organik hesap yönetimi de yapıyor musunuz?', 'Evet. İçerik takvimi, paylaşım ve topluluk yönetimini Sosyal Medya Yönetimi hizmetimizde ayrıca planlıyoruz; reklam ve organik içerik aynı takvimde ilerler.'],
] as const;

function Phone({ className, children }: { className: string; children: ReactNode }) {
  return <div className={'mx-phone ' + className}><div className="mx-phone-body"><span className="mx-phone-notch" aria-hidden="true"/>{children}</div></div>;
}

// The three hero screens are representative interfaces drawn in code (no owner campaign material was available on
// 27.11.2026; request social-ads-phone-screens). They carry no account names, budgets or results, and say so on the page.

// TikTok in-feed ad: a full-screen vertical video with the right-hand action rail, "Sponsorlu" label and a CTA bar.
function TikTokScreen() {
  return <div className="mx-screen mx-ad mx-tiktok">
    <img src="/services/meta/screen-reel.webp" alt="" loading="eager" decoding="async"/>
    <div className="mx-tt-top"><span>Takip edilen</span><b>Sana Özel</b></div>
    <ul className="mx-tt-rail" aria-hidden="true"><li className="mx-avatar"/><li>♥</li><li>●●●</li><li>➦</li></ul>
    <div className="mx-ad-bottom"><b className="mx-tt-name">örnek.marka</b><p>Sabah ritüeli için yeni seri.</p><small className="mx-tt-tag">Sponsorlu</small>
      <span className="mx-ad-cta">Daha fazla bilgi<Glyph name="arrow"/></span></div>
  </div>;
}
// LinkedIn sponsored post in the light feed: company header with the "Tanıtılan" label, text, image, CTA, reaction row without counts.
function LinkedInScreen() {
  return <div className="mx-screen mx-li">
    <div className="mx-li-bar"><span className="mx-li-search">Ara</span></div>
    <article className="mx-li-post">
      <header><span className="mx-li-logo"/><span><b>Örnek Şirket</b><small>Tanıtılan</small></span></header>
      <p>Ekibiniz için yeni hizmet paketi: kurulumdan raporlamaya tek plan.</p>
      <img src="/services/meta/screen-feed.webp" alt="" loading="eager" decoding="async"/>
      <div className="mx-li-cta"><span>ornekşirket.com</span><b>Daha fazla bilgi</b></div>
      <footer><span>Beğen</span><span>Yorum yap</span><span>Paylaş</span></footer>
    </article>
  </div>;
}

// Meta Ads Manager on a phone: campaign list with delivery switches and states, no performance figures.
function DashboardScreen() {
  const rows = [['Erişim', 92, 'Aktif'], ['Bağlantı tıklaması', 64, 'Aktif'], ['Form gönderimi', 38, 'Öğreniyor'], ['Satın alma', 22, 'Aktif']] as const;
  return <div className="mx-screen mx-dash">
    <div className="mx-dash-head"><span className="mx-avatar"/><b>Reklam Yöneticisi</b><small>Kampanyalar · temsili</small></div>
    <div className="mx-dash-tabs"><span aria-current="true">Kampanyalar</span><span>Reklam setleri</span><span>Reklamlar</span></div>
    <svg className="mx-dash-chart" viewBox="0 0 200 90" aria-hidden="true">
      <defs><linearGradient id="mx-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1FA5A0" stopOpacity=".45"/><stop offset="1" stopColor="#1FA5A0" stopOpacity="0"/></linearGradient></defs>
      {[20, 45, 70].map(y => <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="#ffffff14"/>)}
      <path d="M0 70 C25 66 35 52 55 55 S90 40 110 38 150 22 170 26 195 12 200 10 V90 H0Z" fill="url(#mx-area)"/>
      <path d="M0 70 C25 66 35 52 55 55 S90 40 110 38 150 22 170 26 195 12 200 10" fill="none" stroke="#52C5BE" strokeWidth="2"/>
      <path d="M0 80 C30 78 50 70 80 72 S130 60 160 58 190 50 200 48" fill="none" stroke="#ffffff40" strokeWidth="1.2" strokeDasharray="3 3"/>
    </svg>
    <ul className="mx-dash-rows">{rows.map(([label, value, state]) => <li key={label}><span>{label}</span><i style={{ '--value': value / 100 } as CSSProperties}/><small data-state={state}>{state}</small></li>)}</ul>
    <div className="mx-dash-foot"><span>Bütçe dağılımı</span><div><i style={{ flex: 5 }}/><i style={{ flex: 3 }}/><i style={{ flex: 2 }}/></div></div>
  </div>;
}

export function MetaAdsPage() {
  const motion = useCallback((page: HTMLElement) => {
    const hero = page.querySelector('.mx-hero')!;
    // Phones rise one by one: left, centre, right.
    gsap.from(hero.querySelectorAll('.mx-phone'), { opacity: 0, yPercent: 50, duration: .45, stagger: .1, delay: .28, ease: 'power2.out' });
    // Then scroll opens the fan: the sides tilt and slide out, the centre grows, the copy lifts away.
    gsap.timeline({ scrollTrigger: { trigger: hero, start: '40% center', end: 'center+=50% center', scrub: 1.25 } })
      .to(hero.querySelector('.mx-phone.left'), { rotate: '-=5', xPercent: -15, yPercent: -15, duration: .5, ease: 'none' }, 0)
      .to(hero.querySelector('.mx-phone.right'), { rotate: '+=5', xPercent: 15, yPercent: -15, duration: .5, ease: 'none' }, 0)
      .to(hero.querySelector('.mx-phone.center'), { yPercent: -15, scale: 1.2, duration: .5, ease: 'none' }, 0)
      .to(hero.querySelector('.mx-hero-copy'), { yPercent: -50, duration: .5, ease: 'none' }, 0);
  }, []);

  return <PentaPage motion={motion}>
    <section className="mx-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <HeroCopy title={<>Sosyal Medya Reklamlarıyla <br/>Talebi Ölçülebilir Büyümeye Çevirin</>} lead="Kitleyi, kreatifi ve dönüşüm yolunu her platformda aynı planda kuruyoruz." crumb="Sosyal Medya Reklamları" href="/hizmetler/sosyal-medya-reklamlari"/>
      <div className="mx-phones" aria-hidden="true">
        <Phone className="left"><TikTokScreen/></Phone>
        <Phone className="center"><DashboardScreen/></Phone>
        <Phone className="right"><LinkedInScreen/></Phone>
      </div>
      <p className="mx-phones-note">Soldan sağa: TikTok reklamı, Meta Reklam Yöneticisi (mobil), LinkedIn reklamı. Temsili ekranlar; gerçek kampanya verisi içermez.</p>
      <FillSlogan>Reklamınızın vaadi tıklamadan sonra da sürmeli. DDO kreatifi, hedef kitleyi ve dönüşüm yolunu tek planda kurar; bütçeyi gerçek talebe göre yönetir.</FillSlogan>
    </section>
    <BoxSection heading={<h2 className="mx-h2 center">Sosyal Medya Reklam<br/>Hizmetlerimiz</h2>} folder="meta" items={services}
      intro="Sosyal medya reklamlarında yalnızca gösterim satın almıyoruz. Instagram, Facebook, TikTok, LinkedIn ve YouTube yerleşimlerinde markanızın teklifini doğru kişiye, doğru biçimde ve ölçülebilir bir sonraki adımla ulaştırıyoruz."/>
    <ToolsSection heading={<Heading muted="Sosyal Medya Reklamlarında" strong="Kullandığımız Araçlar" mutedFirst/>} items={tools} start={3}
      intro="Hedefleme, ölçüm ve raporlama araçlarını birlikte kullanarak reklam bütçenizin nereye gittiğini her adımda görünür kılıyoruz."/>
    <CriteriaSection heading={<Heading muted="Sosyal Medya Reklamlarında" strong="Dikkat Ettiğimiz Kriterler" mutedFirst/>} items={criteria}
      intro="Bir kampanyanın başarısı tek bir metriğe bağlı değildir. DDO olarak her kampanyada aşağıdaki dört ölçütü birlikte izler, kararlarımızı bu ölçütlere göre veririz."/>
    <Approaches strong="Sosyal Medya Reklamlarında" muted="5 Temel Yaklaşım" items={approaches} image={i => approachImages[i]}/>
    <StepsSection heading={<Heading strong="Kampanyanızı Adım Adım" muted="Birlikte Kuruyoruz"/>} items={steps}
      intro="Sosyal medya reklamlarında sonuç, rastlantısal denemelerden değil düzenli bir süreçten gelir. Her adımın çıktısını bir sonraki adımın girdisi olarak kullanırız."/>
    <p className="mx-wrap narrow mx-related">Organik içerik ve hesap yönetimi için: <a href="/hizmetler/sosyal-medya-yonetimi">Sosyal Medya Yönetimi ↗</a></p>
    <FaqSection heading={<Heading muted="Sosyal Medya Reklamları Hakkında" strong="Sık Sorulan Sorular" mutedFirst/>} items={faq}/>
    <RefsSection/>
    <Closing quote="İyi bir reklam, tıklamadan sonra da çalışır." back="Bir sonraki adımı kolaylaştırmayan reklam, bütçeyi yalnızca görünür kılar." cta={{ href: '/iletisim?hizmet=meta', label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}
