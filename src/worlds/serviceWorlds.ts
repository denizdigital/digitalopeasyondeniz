import { SERVICES } from '../config/experience';

export { WORLD_TIMING, STORY_DISTANCE } from '../config/timing';

// The original M2 opening takes exactly 1.6 viewport heights, unchanged.
export const WORLD_DETAILS = [
  { title: 'Sosyal Medya Reklamları', line: 'Doğru yerde. Doğru mesaj.', description: 'Mobil reklam yerleşimine oturan ürün kreatifi. Örnek kampanya; gerçek müşteri veya sonuç iddiası içermez.', motion: 'Kreatif, mobil reklam yerleşimine oturur.' },
  { title: 'Google Ads', line: 'Arayanla, doğru anda buluşun.', description: 'Arama sorgusunun altında belirgin sponsorlu reklam yerleşimi. Örnek arama kompozisyonudur.', motion: 'Arama, sponsorlu sonuca dönüşür.' },
  { title: 'UI/UX & Software', line: 'Fikirden, kullanılan deneyime.', description: 'Grid ve wireframe, fotoğraf, tipografi ve aksiyon içeren bitmiş mobil arayüze dönüşür.', motion: 'Wireframe, tasarlanmış arayüze dönüşür.' },
  { title: 'Drone Production', line: 'Daha geniş bir perspektif.', description: 'Kıyı boyunca ilerleyen sinematik havadan çekim ve kamera kadrajı. Yapay zekâyla üretilmiş örnek çekimdir.', motion: 'Kıyı kadrajında tek, yavaş bir uçuş hareketi.' },
  { title: 'Creative Production', line: 'Işık. Odak. Anlatı.', description: 'Sinema kamerası, lens ve stüdyo ışığı içeren özgün örnek prodüksiyon kompozisyonu.', motion: 'Odak çerçevesi lens üzerinde netleşir.' },
  { title: 'SEO', line: 'İyi içerik, görünür bir yapı.', description: 'İçerik başlığı ve hiyerarşisi organik arama sonuçlarında görünürleşir. Sponsorlu reklam veya başarı metriği yoktur.', motion: 'İçerik, organik sonuç hiyerarşisinde yerini alır.' },
  { title: 'E-Commerce', line: 'Vitrinden, alışveriş deneyimine.', description: 'Kurgusal Form masa lambasının vitrinden sepete ve siparişe hazır duruma geçişi. Gerçek mağaza değildir.', motion: 'Ürün vitrini, sepet durumuna geçer.' },
  { title: 'AI Automation', line: 'Bir tetikleyici. İşleyen bir akış.', description: 'Talep geldi → veriyi düzenle → ekibe ilet → tamamlandı. Dört somut iş adımı arasında veri geçişi.', motion: 'Veri dört iş düğümünü sırayla etkinleştirir.' },
  { title: 'Brand Identity', line: 'Her temas noktasında bir bütün.', description: 'Kurgusal FORM kimliği: logo konstrüksiyonu, Inter tipografisi, renk paleti ve kurumsal kart. Gerçek DDO logosu değiştirilmez.', motion: 'Kimlik bileşenleri ortak tasarım sistemine hizalanır.' },
] as const;
export const WORLDS = SERVICES.map((service,index)=>({ ...service, ...WORLD_DETAILS[index], segmentIndex:index, gridSlot:[Math.floor(index/3),index%3] as const }));
export function clamp(value:number,min=0,max=1){return Math.max(min,Math.min(max,value));}
export function smooth(value:number){const p=clamp(value);return p*p*(3-2*p);}

