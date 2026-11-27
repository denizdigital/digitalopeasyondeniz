import { useCallback } from 'react';
import gsap from 'gsap';
import { Approaches, BoxSection, Closing, FaqSection, FillSlogan, Glyph, Heading, HeroCopy, PentaPage, RefsSection, ToolsSection, Topbar, type ApproachItem } from './kit';
import './pages.css';

// Reference-matched layout of the social media management page. DDO content, palette and imagery.
const posts = [
  ['/worlds/product.webp', '/services/type.webp'],
  ['/brand/identity-table.webp', '/worlds/camera.webp'],
  ['/concepts/design.webp', '/services/lens.webp'],
  ['/services/print.webp', '/worlds/drone.webp'],
  ['/services/workspace.webp', '/concepts/manage.webp'],
] as const;

const services = [
  ['Sosyal Medya Stratejisi', 'Markanızın hangi platformda, hangi sıklıkla ve hangi tonla konuşacağını belirleriz. Rakip hesapları ve kitlenizin sorularını inceleyerek her kanal için ayrı bir rol tanımlarız.', '/brand/tiles/automation.webp'],
  ['İçerik Üretimi ve Yönetimi', 'Çekimden tasarıma, metinden kurguya kadar gönderileri ekibimizle üretiriz. Her içerik, yayın takviminde bir göreve ve bir ölçüme bağlanır.', '/brand/tiles/creative.webp'],
  ['Etkileşim ve Topluluk Yönetimi', 'Yorumlara ve mesajlara markanızın sesiyle yanıt veririz. Sık gelen soruları ekibinizle paylaşır, satışa yakın konuşmaları doğru kişiye yönlendiririz.', '/brand/tiles/meta.webp'],
  ['Sosyal Medya Reklam Yönetimi', 'Organik içerikle iyi çalışan fikirleri reklam bütçesiyle genişletiriz. Sosyal medya reklam ekibimizle aynı takvim üzerinde çalışırız.', '/brand/tiles/ads.webp'],
  ['Analiz ve Raporlama', 'Erişim, etkileşim ve profil ziyaretlerini aylık olarak raporlar; hangi içerik biçiminin işe yaradığını bir sonraki takvime yansıtırız.', '/brand/tiles/seo.webp'],
  ['Eğitim ve Danışmanlık', 'Kendi hesabını yöneten ekipler için marka dili, çekim ve yayın düzeni üzerine uygulamalı çalışmalar yaparız.', '/brand/tiles/brand.webp'],
] as const;

const tools = [
  ['Instagram', 'Akış, hikâye ve Reels için ayrı kadrajlar kurar; profil düzenini bir vitrin gibi planlarız.', 'instagram'],
  ['Facebook', 'Topluluk sayfaları ve etkinlikler üzerinden yerel kitlelerle düzenli iletişim kurarız.', 'facebook'],
  ['LinkedIn', 'Kurumsal duyuruları, ekip hikâyelerini ve sektör görüşlerinizi profesyonel bir dille paylaşırız.', 'linkedin'],
  ['TikTok', 'Kısa ve ritmik videolarla markanızın gündelik yüzünü gösteren içerik serileri planlarız.', 'tiktok'],
  ['YouTube', 'Uzun anlatımlar, ürün tanıtımları ve eğitim videoları için kanal düzenini kurarız.', 'youtube'],
  ['İçerik Takvimi', 'Metin, görsel, onay ve yayın tarihini aynı takvimde tutar; ekibinizle birlikte izleriz.', 'calendar'],
  ['Analitik Paneller', 'Platform verilerini tek bir raporda birleştirir, aylık kararları bu rapora göre veririz.', 'analytics'],
] as const;

const approaches: readonly ApproachItem[] = [
  ['', 'İçerik Yönetimi', 'Her gönderinin bir görevi vardır: tanıtmak, öğretmek, güven vermek ya da satışa davet etmek. İçerik setlerini bu görevlere göre dengeleriz.', 'reels', 'sky'],
  ['', 'İtibar Yönetimi', 'Yorumları ve mesajları düzenli izler, olumsuz geri bildirimlere hızlı ve markanıza uygun bir dille yanıt veririz.', 'chat', 'violet'],
  ['', 'Planlı ve Programlı Çalışma', 'Aylık içerik takvimi, onay adımları ve yayın saatleri önceden belirlenir; markanız hiçbir hafta sessiz kalmaz.', 'calendar', 'gold'],
  ['', 'Marka Stratejisi', 'Görsel dilinizi ve hitap biçiminizi örnek gönderilerle tanımlar, tüm kanallarda aynı karakteri korumanızı sağlarız.', 'target', 'teal'],
  ['', 'Topluluk İlişkileri', 'Takipçilerinizi yalnızca izleyici olarak değil, markanızı başkalarına anlatacak kişiler olarak görürüz.', 'users', 'deep'],
] as const;
const approachPhotos = ['/services/social/why-content.webp', '/services/editor.webp', '/services/social/why-planning.webp', '/services/workspace.webp', '/concepts/manage.webp'];

const faq = [
  ['Sosyal medya yönetimi neleri kapsar?', 'Strateji, içerik takvimi, çekim ve tasarım, metin yazımı, yayın, yorum ve mesaj yönetimi ile aylık raporlamayı kapsar. Hangi kanallarda çalışacağımızı işletmenizin hedefine göre birlikte seçeriz.'],
  ['Hangi platformlarda çalışıyorsunuz?', 'Instagram, Facebook, LinkedIn, TikTok ve YouTube hesaplarını yönetiyoruz. Her platform için içeriği ayrı kadraj ve uzunlukta hazırlıyoruz.'],
  ['Ayda kaç paylaşım yapılmalı?', 'Sayıdan önce sürekliliğe bakıyoruz. Ekibinizin onay hızına ve içerik kaynaklarınıza göre sürdürülebilir bir yayın ritmi belirliyoruz.'],
  ['İçerik çekimlerini siz mi yapıyorsunuz?', 'Evet. Ürün, mekân ve ekip çekimlerini kreatif prodüksiyon ekibimizle yapıyoruz. Mevcut arşivinizi de düzenleyerek kullanabiliyoruz.'],
  ['Yorum ve mesajlara kim yanıt veriyor?', 'Ortak bir yanıt rehberi hazırlıyoruz. Genel sorulara biz yanıt veriyor, sipariş veya teklif gibi konuları ekibinize aktarıyoruz.'],
  ['Sonuçları nasıl takip ediyorsunuz?', 'Erişim, etkileşim, profil ziyareti ve web sitesine giden tıklamaları aylık raporda paylaşıyor, bir sonraki takvimi bu verilere göre planlıyoruz.'],
  ['Hesaplarımın sahibi kim olur?', 'Tüm hesaplar ve şifreler işletmenize ait kalır. Bize yalnızca yönetim için gerekli yetkileri tanımlarsınız.'],
] as const;

function PostCard({ image }: { image: string }) {
  return <div className="sm-post">
    <div className="sm-post-head"><span className="sm-avatar"/><span><b>denizdigitaloperate <i aria-hidden="true"/></b><small>Örnek gönderi</small></span><Glyph name="instagram"/></div>
    <img src={image} alt="" loading="eager" decoding="async"/>
  </div>;
}

export function SocialManagementPage() {
  const motion = useCallback((page: HTMLElement) => {
    // Columns rise one by one, as the phones do on the advertising page.
    gsap.from(page.querySelectorAll('.sm-column'), { opacity: 0, yPercent: 50, duration: .45, stagger: .1, delay: .28, ease: 'power2.out' });
  }, []);
  return <PentaPage motion={motion} className="sm-page">
    <section className="mx-hero sm-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <HeroCopy title={<>Sosyal Medyada Markanızın <br/>Sesini Her Gün Duyurun</>} lead="Planlı içerik, tutarlı dil ve ölçülebilir topluluk yönetimi." crumb="Sosyal Medya Yönetimi" href="/hizmetler/sosyal-medya-yonetimi"/>
      <div className="sm-wall" aria-hidden="true">{posts.map((column, i) => <div key={i} className="sm-column">{column.map(image => <PostCard key={image} image={image}/>)}</div>)}</div>
      <FillSlogan>Takipçi sayısından önce güveni büyütüyoruz. Her gönderi markanızın sesini tanınır kılar, her yanıt müşterinizle aranızdaki bağı güçlendirir.</FillSlogan>
    </section>
    <BoxSection heading={<h2 className="mx-h2 center">Sosyal Medya<br/>Yönetimi Hizmetlerimiz</h2>} items={services}
      intro="Sosyal medya, markanızın her gün açık duran vitrinidir. DDO olarak strateji, üretim ve topluluk yönetimini tek bir ekip içinde yürütür, hesaplarınızı düzenli ve ölçülebilir biçimde büyütürüz."/>
    <ToolsSection heading={<Heading muted="Hizmetimizde" strong="Kullanılan Araçlar" mutedFirst/>} items={tools} start={3}
      intro="Platformların kendi araçlarını, ortak içerik takvimini ve analitik panelleri birlikte kullanarak her yayını planlı ve izlenebilir kılıyoruz."/>
    <Approaches strong="Sosyal Medya Yönetiminde" muted="5 Temel Yaklaşım" items={approaches} image={i => approachPhotos[i]}/>
    <Closing quote="Her gönderi, markanızın bir cümlesidir." back="Cümleler tutarlı olduğunda, takipçileriniz markanızın sesini ilk satırdan tanır." cta={{ href: '/iletisim?hizmet=sosyal-medya-yonetimi', label: 'Projenizi başlatın' }}/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-muted">Sosyal Medya Yönetimi için Sıkça Sorulan</span> <span className="mx-strong">Sorular</span></h2>} items={faq}/>
    <RefsSection/>
  </PentaPage>;
}
