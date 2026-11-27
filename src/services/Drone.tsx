import { useEffect, useRef, useState } from 'react';
import { ScrollRoute, type RouteChapter } from '../components/ScrollRoute';
import { DRONE } from '../corporate/assets';
import { Closing, CriteriaSection, FaqSection, Heading, PentaPage, StepsSection, Topbar } from './kit';
import './drone.css';

// Drone Çekimi. The hero is a flight seen from the drone's camera and owned by the scroll (ScrollRoute): open land with
// representative parcel lines, the city, an interior; then the camera leaves the drone and the drone itself appears.
// From there a small drone keeps the reader company down the page, out of the way of text and controls.
// Footage: licensed stock clips (public/drone/SOURCES.txt) until DDO's own flights are delivered. No permit,
// certificate, fleet or performance claim is made.
const chapters: RouteChapter[] = [
  { title: 'Drone kamerasından bakın', text: 'Açık bir arazinin üzerinde, yerden göremediğiniz bütünü görüyorsunuz.', layer: 0, focus: [50, 50, 1.02] },
  { title: 'Arazi çekimleri', text: 'Parselin sınırı, yolu ve çevresiyle ilişkisi tek karede okunur. Çizgiler anlatım içindir; ölçüm yerine geçmez.', layer: 0, focus: [50, 55, 1.12] },
  { title: 'Açık alan çekimleri', text: 'Bina, tesis ve çevresi: konumu ve ölçeği anlatan geniş planlar.', layer: 1, focus: [50, 50, 1.04] },
  { title: 'İç alan çekimleri', text: 'Ofis, restoran veya mağaza içinde yavaş ve dengeli geçişler.', layer: 2, focus: [50, 50, 1.04] },
  { title: 'Kameranın arkasında', text: 'Her uçuş, görüntünün yayınlanacağı yere göre planlanır.', layer: 2, focus: [50, 50, 1.16] },
];

const parcels = <svg className="dr-parcels" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  {['M260 520 L640 430 L760 640 L330 760 Z', 'M640 430 L1010 360 L1150 560 L760 640 Z', 'M1010 360 L1360 300 L1480 500 L1150 560 Z', 'M760 640 L1150 560 L1250 780 L840 860 Z']
    .map((d, i) => <path key={i} d={d} style={{ '--i': i } as React.CSSProperties}/>)}
  <text x="455" y="600">Parsel A</text><text x="880" y="510">Parsel B</text><text x="1240" y="440">Parsel C</text>
</svg>;

export function DroneMark({ className = '' }: { className?: string }) {
  return <svg className={'dr-mark ' + className} viewBox="0 0 120 80" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M30 34 L50 38 M90 34 L70 38 M30 50 L50 44 M90 50 L70 44"/>
      <ellipse className="dr-rotor" cx="24" cy="30" rx="16" ry="3.5"/><ellipse className="dr-rotor" cx="96" cy="30" rx="16" ry="3.5"/>
      <ellipse className="dr-rotor" cx="24" cy="54" rx="16" ry="3.5"/><ellipse className="dr-rotor" cx="96" cy="54" rx="16" ry="3.5"/>
    </g>
    <rect x="46" y="34" width="28" height="16" rx="6" fill="#1E1E1E" stroke="currentColor" strokeWidth="3"/>
    <circle cx="60" cy="56" r="5" fill="#0B0B0B" stroke="#1FA5A0" strokeWidth="2.5"/>
  </svg>;
}

// The page companion: shown after the hero, hidden near the footer, never interactive.
function DroneFollower() {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = document.getElementById('drone-ucusu'), footer = document.querySelector('footer');
    let heroOut = false, footerIn = false;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.target === hero) heroOut = !e.isIntersecting && e.boundingClientRect.top < 0; else footerIn = e.isIntersecting; });
      setOn(heroOut && !footerIn);
    });
    if (hero) io.observe(hero);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="dr-follower" data-on={on} aria-hidden="true"><DroneMark/></div>;
}

const kinds = [
  ['Arazi ve arsa', 'Arsa, tarla ve proje alanlarının sınırını, yolunu ve çevresini gösteren yüksek ve orta irtifa planlar.', 'drone'],
  ['Açık alan ve yapı', 'Bina, tesis, şantiye ve etkinlik alanlarının konumunu ve ölçeğini anlatan geniş açılar.', 'layers'],
  ['İç mekân', 'Ofis, restoran, mağaza ve showroom içinde yavaş, dengeli kamera geçişleri.', 'spark'],
] as const;
const steps = [
  ['Keşif ve plan', 'Çekimin nerede yayınlanacağını, hangi oranlara ihtiyaç olduğunu ve mekânın özelliklerini konuşuruz. Çekim listesini birlikte hazırlarız.', 'target'],
  ['İzin ve güvenlik kontrolü', 'Çekim yeri ve tarihi için gerekli izin ve kayıt şartlarını çekimden önce kontrol ederiz. İzin gerektiren bir alanda izin alınmadan uçuş planlamayız.', 'shield'],
  ['Çekim günü', 'Işığa ve hava koşuluna göre planlanan sırayla çekeriz. Gerektiğinde yerden çekimlerle aynı hikâyeyi tamamlarız.', 'camera'],
  ['Kurgu ve teslim', 'Görüntüleri renk düzenlemesiyle kurgular, kullanılacak her yüzey için ayrı dosya hazırlarız.', 'doc'],
] as const;
const deliveries = [
  ['Yatay film', 'Web sitesi ve sunumlar için 16:9 kurgu.', 'film'],
  ['Dikey kesitler', 'Reels, TikTok ve hikâye için 9:16 kısa videolar.', 'reels'],
  ['Fotoğraf seçkisi', 'İlan, katalog ve basılı işler için seçilmiş kareler.', 'camera'],
  ['Ham görüntü', 'Talep edilirse düzenlenmemiş kaynak dosyalar.', 'layers'],
] as const;
const faq = [
  ['Her yerde drone uçurulabilir mi?', 'Hayır. Türkiye’de drone uçuşları Sivil Havacılık Genel Müdürlüğü’nün İHA talimatına tabidir ve bazı bölgelerde uçuş izni gerekir. Çekim yerini ve tarihini bu şartlara göre birlikte değerlendiririz.'],
  ['İç mekânda drone kullanılır mı?', 'Mekânın büyüklüğüne ve içerideki kişilere göre karar veririz. Uygun olmayan durumlarda aynı hareketi yerden kamera ekipmanıyla çekeriz.'],
  ['Hava koşulu uygun olmazsa ne olur?', 'Rüzgâr, yağış veya ışık uygun değilse çekimi birlikte belirlediğimiz yeni bir tarihe alırız.'],
  ['Görüntüleri nerede kullanabilirim?', 'Teslim ettiğimiz dosyaları web sitenizde, sosyal medyada, sunumlarda ve ilanlarınızda kullanabilirsiniz. Kullanım alanlarını çekimden önce birlikte yazarız.'],
] as const;

export function DronePage() {
  return <PentaPage className="dr-page">
    <ScrollRoute id="drone-ucusu" className="dr-route" label="Drone kamerasından uçuş" chapters={chapters} layers={DRONE.layers}
      heading={<div className="dr-head"><small>DDO · Drone Çekimi</small><h1>Yukarıdan bakınca bütün görünür.</h1></div>}
      overlay={i => i === 1 ? parcels : i === 4 ? <div className="dr-reveal"><DroneMark/></div> : null}>
      <Topbar/>
      <p className="dr-credit">Görüntüler: lisanslı stok video (Mixkit). Parsel çizgileri temsilidir.</p>
    </ScrollRoute>
    <DroneFollower/>
    <CriteriaSection heading={<Heading muted="Ne" strong="Çekiyoruz?" mutedFirst/>} items={kinds} images={DRONE.kinds}
      intro="Drone çekimini, görüntünün nerede kullanılacağına göre planlarız: bir ilan görseli, bir tanıtım filmi ya da sosyal medya için dikey bir kesit."/>
    <StepsSection heading={<Heading strong="Çalışma Sürecimiz" muted="Dört Adımda"/>} items={steps}/>
    <CriteriaSection heading={<Heading muted="Teslim" strong="Formatları" mutedFirst/>} items={deliveries}/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-strong">Drone Çekimi</span> <span className="mx-muted">Hakkında Sık Sorulanlar</span></h2>} items={faq}/>
    <Closing quote="Yukarıdan bakmak, bütünü görmektir." back="Her kare, yayınlanacağı yerin oranına ve süresine göre planlanır." cta={{ href: '/iletisim?hizmet=drone', label: 'Çekiminizi planlayalım' }}/>
  </PentaPage>;
}
