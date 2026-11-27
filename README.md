# DDO — Açılış deneyimi ve kurumsal site

Mevcut React + TypeScript + Vite, Three.js/R3F ve GSAP projesi üzerinde geliştirilmiştir. Gerçek DDO logosu, dokuz Voronoi kabuğu ve mat grafit malzemeler korunur. Canlı site, domain ve hosting değiştirilmemiştir.

## Yerel çalıştırma

```sh
npm ci
npm run dev
```

Adres: http://127.0.0.1:5173

```sh
npm run build
npm run preview -- --port 4173
```

## Tam akış

- M1: Orijinal logo belirir, üst marka konumuna geçer; küre yukarıdan iner. Kamera yakınlaşmaz.
- M2: İlk kaydırma adımı kapalı küreyi 180° döndürür. İkinci adımda kalan yarım tur boyunca turkuaz ışık kabukların birleşim kanallarından geçer. Tam turdan sonra dokuz parça açılır.
- Açılım: Dokuz kabuk rayları üzerinde açılıp mafsal eksenlerinde yönlenir. Bu ara sahnede turkuaz iç mekanizma görünür.
- M3: Dokuz hizmet ikonu kendi kabuklarına bağlı yüzeylerde belirginleşir. Her ikonun altında hizmetin adı yer alır.
- M4: Aynı dokuz kabuk, hizmet görsellerini taşıyarak birlikte düz 3×3 sisteme hizalanır. Görsellerin kimlikleri ve sırası değişmez.
- M5: 3×3 düzen tamamlandığında “Büyüme tesadüf değildir.” başlığı açılır. Dikey kaydırma Tasarlanır, Yönetilir ve Geliştirilir kartlarını sağdan merkeze, ardından sola taşır. Her kart kendi görsel anlatımını merkezde oynatır. Son kart çıkarken aynı sayfanın kurumsal geçiş alanı görünür.
- M5 tamamlandığında kurumsal ana sayfa aynı kaydırma akışında açılır. Doğrudan kurumsal bölüme girmek için `/anasayfa` adresini kullanın.

## Kurumsal sayfalar ve proje talepleri

Ana menüden dokuz hizmetin detaylarına, projelere, DDO Originals koleksiyonuna, bloga, hakkımızda sayfasına ve proje başvurusuna ulaşılır. Hizmet detayından açılan başvuruda ilgili hizmet seçili gelir.

Geliştirme ve önizleme sunucuları proje taleplerini aynı kaynaktaki `/api/proje-talebi` üzerinden kaydeder. Derlenmiş siteyi ve kayıt uç noktasını yerelde birlikte çalıştırmak için Node 24 ile `npm run build` ve ardından `npm start` kullanın. Windows üzerinde kayıtlar varsayılan olarak `%LOCALAPPDATA%\DDO\inbox\proje-talepleri.ndjson` içindedir. Depolama dizini `DDO_INBOX_DIR` ile seçilebilir. E-posta ve CRM teslimatı için ayrı bir entegrasyon gerekir.

## Hareket ve kadraj

Mekanik açılma 1,4 ekran yüksekliğine yayılır. Mafsal hareketi açılmanın sonuyla, hizmetlerin görünmesi de ara sahnenin sonuyla örtüşür. M5 kaydırma alanı 3,2 ekran yüksekliğindedir. ScrollTrigger durakları başlığı, üç kartı ve çıkışı iki yönde hizalar. “Büyüme finalini yeniden izle” düğmesi başlık durağına döner. Hareketi azaltmayı tercih edenler kartları normal sayfa akışında okur.

390×844 öncelikli boyut hesabı, bütün dokuz parçayı aynı kadraja yerleştirir. Kamera uzaklığı yalnızca viewport boyutuna göre hesaplanır; scroll ile zoom yapmaz. Parçalar kendi eksenleri ve sabit kimlikleriyle açılır, sunum yönüne döner ve sistem düzenine ölçeklenir. Reduced-motion veya WebGL kaybında dokuz hizmeti birlikte sunan statik 3×3 görünüm vardır.

## Görseller ve marka

Tek 960×1146 atlas, dokuz hizmetin vektör ikonlarını taşır. Her segment kendi ikonunun UV alanını kullanır. Statik görünüm aynı ikonları kullanır.

`public/worlds/` altındaki üç WebP görsel M5'te kullanılır. Tasarlanır kartında ürün fotoğrafıyla bir tasarım paftası, Yönetilir kartında kamera görüntüsü ve çekim şeridi, Geliştirilir kartında genişleyen bir kıyı panoraması yer alır. Bunlar örnek kompozisyonlardır. Görsel üretim kaynakları `generation-prompts.json` içinde korunur.

`public/brand/ddo-original.jpg` kullanıcının orijinal marka dosyasıdır. CSS yalnızca dosyanın boş kenarlarını kadrajlar; logonun çizimi, renkleri veya oranı değiştirilmez.

## Ana uygulama dosyaları

- `src/App.tsx`: semantik akış, sahne gezinmesi, giriş atlama, tekrar oynatma, Faz 2 bağlantısı.
- `src/config/experience.ts`, `src/config/timing.ts`: hizmet kimlikleri ve ortak akış mesafeleri.
- `src/experience/useExperienceTimeline.ts`: otomatik giriş, geri alınabilir scroll ve M5 durakları.
- `src/three/SphereCanvas.tsx`, `InnerMechanism.tsx`: korunmuş kabuklar, malzeme, ışık ve mekanik bağlantılar.
- `src/three/systemLayout.ts`: aynı dokuz parçanın açık düzen, 3×3 ve genişleme dönüşümleri.
- `src/experience/GrowthCards.tsx`, `finalFrames.ts`, `growthCards.css`: üç kart, kart içi animasyonlar ve yatay hareket.
- `src/worlds/ServicePresentation.tsx`: segmentlere bağlı ikon yüzeyleri.
- `src/worlds/paintTiles.ts`, `useWorldTexture.ts`: eşzamanlı dokuz hizmet atlası.
- `src/worlds/StaticWorlds.tsx`: hareket azaltma/WebGL alternatifi.
- `src/styles.css`: mobil öncelikli tipografi ve kompozisyon.

## Bu revizyonun sınırı

TypeScript/Vite üretim derlemesi yapılmıştır. Kullanıcının talebi doğrultusunda bu M1–M5 revizyonu için tarayıcı testi, ekran görüntüsü, performans ölçümü, otomatik test veya QA raporu üretilmemiştir. Görsel sonuç ve cihaz davranışı test edilmemiştir.

Önceki aşamalardan kalan `tests/` ve `scripts/*check*` dosyaları tarihsel kontrollerdir; bu revizyonda çalıştırılmamış veya güncellenmemiştir. Eski tekli M3 akışını bekleyen kontroller yeni eşzamanlı davranışa uygulanamaz. Üretim TypeScript kapsamı uygulama kaynakları ve Vite yapılandırmasıdır.


## Yayın (23.11.2026)

Ayrıntılar `outputs/release-2026-11-23/TESLIM.md` içinde. Kısaca: form dahil yayın için Node 24 ile `npm ci && npm run build` ve `HOST=0.0.0.0 PORT=<port> DDO_INBOX_DIR=<kalıcı klasör> npm start`. Yalnızca statik yayın için `dist/` yeterlidir (`_redirects` ve `vercel.json` alt sayfa yönlendirmelerini sağlar) ancak iletişim formu bu durumda çalışmaz.
