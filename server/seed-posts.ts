// Blog posts that existed before the panel (bundled in src/corporate until 27.11.2026).
// Imported once by the schema-2 migration; afterwards the panel owns them. Also the offline fallback of the site.
export type SeedPost = { slug: string; title: string; summary: string; category: string; tags: string[]; service: string; date: string | null;
  author: string; cover: { url: string; alt: string }; body: string; sources: { label: string; url: string }[] };
export const SEED_POSTS: SeedPost[] = [
 {
  "slug": "sosyal-medya-reklamlarinda-ilk-30-gun",
  "title": "Sosyal medya reklamlarında ilk 30 gün neye bakılmalı?",
  "summary": "Yeni bir kampanya açıldığında ilk haftaların verisi hem az hem de oynaktır. Hangi kararın erken, hangisinin zamanında olduğunu ayırmak bütçeyi korur.",
  "category": "Sosyal Medya Reklamları",
  "tags": [],
  "service": "meta",
  "date": "2026-11-23",
  "author": "",
  "cover": {
   "url": "/services/meta.webp",
   "alt": ""
  },
  "body": "## Önce ölçümün doğru çalıştığından emin olun\n\nKampanyaya başlamadan önce sitenizdeki dönüşüm olaylarını bir kez kendiniz tetikleyin: form gönderimi, sepete ekleme veya satın alma. Meta Olay Yöneticisi’nde aynı olayın görünüp görünmediğini ve aynı işlemin iki kez sayılıp sayılmadığını kontrol edin. Tarayıcı pikselinin yanında sunucu tarafı bağlantı (Conversions API) kullanılıyorsa iki kaynağın aynı olay kimliğiyle eşleştiğini doğrulayın.\n\n## Kreatifi tek tek değil, fikir olarak test edin\n\nAynı görselin iki farklı başlığı çoğu zaman yeterince farklı değildir. Bunun yerine ürünü kullanım anında gösteren bir video ile ürünün detayını anlatan bir görsel gibi gerçekten farklı iki fikri karşılaştırın. Her fikre, sonuç okunabilecek kadar gösterim alması için zaman tanıyın.\n\n## Kitleyi daraltmadan önce sinyali okuyun\n\nOtomatik hedefleme seçenekleri, ilk günlerde geniş bir kitle içinde kimin tepki verdiğini öğrenir. Bu süreçte sık hedefleme değişikliği öğrenmeyi sıfırlayabilir. Kitleyi daraltma kararını, hangi yaş grubunun veya yerleşimin dönüşüm getirdiği belirginleştiğinde verin.\n\n## Reklamdan sonraki sayfayı aynı ciddiyetle izleyin\n\nTıklama maliyeti makul ama talep yoksa sorun çoğu zaman reklamda değil açılış sayfasındadır. Reklamdaki vaadin ilk ekranda tekrar edilip edilmediğini, formun telefonda kaç adım sürdüğünü kontrol edin. Bu kontrolü Sosyal Medya Reklamları hizmetimizde kampanya planının bir parçası olarak yapıyoruz.",
  "sources": []
 },
 {
  "slug": "google-ads-gecersiz-tiklama-ve-supheli-trafik",
  "title": "Google Ads’te geçersiz tıklama ve şüpheli trafik nasıl izlenir?",
  "summary": "Her reklam hesabı zaman zaman anlamsız tıklamalar alır. Bunların bir kısmını Google kendisi ayıklar; geri kalanını fark etmek için düzenli bir kontrol rutini gerekir.",
  "category": "Google Ads",
  "tags": [],
  "service": "ads",
  "date": "2026-11-23",
  "author": "",
  "cover": {
   "url": "/services/ads.webp",
   "alt": ""
  },
  "body": "## Google’ın kendi filtresi neyi yapar?\n\nGoogle, geçersiz olarak değerlendirdiği tıklamaları otomatik olarak filtreler ve bunlar için ücret almaz. Kampanya raporlarına “Geçersiz tıklamalar” ve “Geçersiz tıklama oranı” sütunlarını ekleyerek filtrelenen hacmi görebilirsiniz. Ay sonundan önce geçersiz bulunan etkileşimlerin maliyeti kampanya bütçesine iade edilir; daha geç tespit edilenler hesapta kredi olarak görünebilir.\n\n## Şüpheli trafiği raporlardan okumak\n\nFiltreden geçen trafik için şu işaretlere bakın: tek bir konumdan ya da yerleşimden gelen ani tıklama artışı, sitede neredeyse sıfır etkileşim süresi, dönüşüm olmadan yükselen tıklama oranı ve iş saatleri dışında yoğunlaşan tıklamalar. Analytics tarafında aynı kampanyanın oturum süresini ve sayfa derinliğini kampanya raporuyla yan yana koymak örüntüyü görünür kılar.\n\n## Uygulanabilir koruma yöntemleri\n\nKampanya ayarlarında belirli IP adreslerini hariç tutabilirsiniz; Google bunun için kampanya başına 500 adres sınırı tanır ve bu özellik Performance Max, uygulama ve video kampanyalarında kampanya düzeyinde kullanılamaz. Görüntülü reklam ağında düşük kaliteli yerleşimleri hariç tutmak, konum ayarını “bulunan kişiler” olarak sınırlamak ve alakasız arama terimlerini negatif anahtar kelime olarak eklemek de şüpheli trafiği azaltır. Ancak hiçbir yöntem tüm geçersiz tıklamaları engellemeyi garanti etmez; dönen IP adresleri gibi nedenlerle Google da bunu garanti etmediğini belirtir.\n\n## İnceleme talebi ne zaman açılır?\n\nFiltrenin yakalamadığını düşündüğünüz bir hareket varsa, son 60 gün içindeki etkinlik için Google’a geçersiz trafik inceleme talebi gönderebilirsiniz. Talebe tarih aralığını, kampanyayı ve gözlemlediğiniz örüntüyü ekleyin. Google Ads hizmetimizde bu kontrolleri aylık rapor rutinine dahil ediyoruz.",
  "sources": [
   {
    "label": "Google Ads Yardım — Geçersiz trafik hakkında",
    "url": "https://support.google.com/google-ads/answer/11182074"
   },
   {
    "label": "Google Ads Yardım — IP adreslerini hariç tutma",
    "url": "https://support.google.com/google-ads/answer/2456098"
   }
  ]
 },
 {
  "slug": "seo-ve-geo-yapay-zeka-aramalarinda-bulunabilirlik",
  "title": "SEO ve GEO: Yapay zekâ destekli aramalarda bulunabilir olmak",
  "summary": "Arama sonuçlarında artık yalnızca bağlantı listesi yok; yapay zekâ özetleri de kaynak gösteriyor. Bu yeni yüzey, iyi kurulmuş bir SEO temelinin üzerine oturur.",
  "category": "SEO & GEO",
  "tags": [],
  "service": "seo",
  "date": "2026-11-23",
  "author": "",
  "cover": {
   "url": "/services/seo.webp",
   "alt": ""
  },
  "body": "## GEO yeni bir hile değil, açık içeriktir\n\nGEO (generative engine optimization), içeriğin yapay zekâ destekli arama deneyimlerinde anlaşılır ve kaynak olarak kullanılabilir olmasına verilen addır. Google’ın kendi dokümantasyonu, AI Overviews ve AI Mode’da destekleyici bağlantı olarak görünebilmek için ek bir teknik gereklilik olmadığını; sayfanın dizine eklenmiş ve snippet ile gösterilmeye uygun olmasının yeterli olduğunu belirtir. Yani temel SEO hâlâ başlangıç noktasıdır.\n\n## Soruya doğrudan cevap veren yapı\n\nBir sayfanın kaynak olarak alıntılanabilmesi için cevabın sayfada açıkça yazılmış olması gerekir. Başlık hiyerarşisini sorulara göre kurun, her bölümün ilk cümlesinde net cevabı verin, ardından ayrıntıya geçin. Ürün ölçüsü, fiyat aralığı, teslim süresi gibi bilgiler görsel içinde değil metin olarak yer almalı.\n\n## Yapılandırılmış veri ve görünen içerik uyumu\n\nOrganization, Product, Article veya FAQ gibi yapılandırılmış veriler arama motorlarının sayfayı doğru yorumlamasına yardım eder. Google, yapay zekâ özellikleri için özel bir schema gerekmediğini de belirtir; önemli olan işaretlemenin sayfada gerçekten görünen içerikle birebir eşleşmesidir.\n\n## Ölçüm ve beklenti\n\nSearch Console, yapay zekâ özelliklerindeki gösterimleri genel arama performansı içinde raporlar. Hiçbir çalışma yapay zekâ yanıtlarında görünmeyi veya belirli bir sırayı garanti edemez; ölçülebilir hedef, sayfaların taranabilir, anlaşılır ve güvenilir kaynak niteliğinde olmasıdır. SEO & GEO hizmetimiz bu teknik ve içerik temelini birlikte ele alır.",
  "sources": [
   {
    "label": "Google Search Central — AI features and your website",
    "url": "https://developers.google.com/search/docs/appearance/ai-features"
   },
   {
    "label": "Google Search Central Blog — Succeeding in AI search",
    "url": "https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search"
   }
  ]
 },
 {
  "slug": "mobil-odeme-akisinda-donusumu-dusuren-5-surtunme",
  "title": "Mobil ödeme akışında dönüşümü düşüren beş sürtünme",
  "summary": "Sepete ürün ekleyen ziyaretçi satın almaya en yakın kişidir. Onu son adımlarda kaybettiren nedenler çoğu zaman küçük ve düzeltilebilir.",
  "category": "UI/UX & E-Ticaret",
  "tags": [],
  "service": "commerce",
  "date": "2026-11-23",
  "author": "",
  "cover": {
   "url": "/services/social/why-content.webp",
   "alt": ""
  },
  "body": "## 1. Toplam tutarın geç görünmesi\n\nKargo bedeli veya ek ücretler yalnızca son ekranda ortaya çıkıyorsa ziyaretçi sepeti terk edebilir. Tahmini toplamı sepet ekranında gösterin ve ücretsiz kargo eşiği varsa kalan tutarı açıkça yazın.\n\n## 2. Zorunlu üyelik\n\nİlk siparişte hesap oluşturmayı şart koşmak, telefonda fazladan bir form demektir. Misafir olarak ödeme seçeneği sunup üyeliği sipariş sonrasında önerebilirsiniz.\n\n## 3. Klavyeye uymayan form alanları\n\nTelefon alanında sayısal klavye açılmıyorsa, e-posta alanında otomatik büyük harf devredeyse ya da adres alanları otomatik doldurmayı desteklemiyorsa her alan bir duraksama yaratır. Alanlara doğru input türlerini ve autocomplete değerlerini verin.\n\n## 4. Hata mesajının yeri ve dili\n\nHata yalnızca sayfanın en üstünde, kırmızı bir uyarı olarak çıkıyorsa kullanıcı hangi alanı düzelteceğini aramak zorunda kalır. Hatayı ilgili alanın altında, ne yapılması gerektiğini söyleyen bir cümleyle gösterin.\n\n## 5. Güven sinyallerinin eksikliği\n\nİade koşulları, teslim süresi ve iletişim bilgisi ödeme adımında bir dokunuş uzaklıkta olmalı. Bu sürtünmeleri UI/UX ve E-Ticaret hizmetlerimizde gerçek bir telefonda sipariş akışını adım adım deneyerek tespit ediyoruz.",
  "sources": []
 },
 {
  "slug": "kurumsal-kimlik-dijital-operasyonda-nerede-calisir",
  "title": "Kurumsal kimlik dijital operasyonun neresinde çalışır?",
  "summary": "Logo bir dosyada güzel görünebilir; asıl sınav, reklamda, ürün sayfasında, faturada ve paketin üzerinde aynı markayı tanıtıp tanıtmadığıdır.",
  "category": "Kurumsal Kimlik",
  "tags": [],
  "service": "brand",
  "date": "2026-11-23",
  "author": "",
  "cover": {
   "url": "/brand/identity-table.webp",
   "alt": ""
  },
  "body": "## Kimlik bir kural seti olarak düşünülmeli\n\nRenk, tipografi ve logo kullanımı yalnızca tasarımcının bildiği tercihler olarak kalırsa her yeni iş farklı bir yorumla çıkar. Bu kararları kısa bir kılavuza, hazır şablonlara ve renk kodlarına dönüştürmek, reklam ajansından baskı firmasına kadar herkesin aynı markayı üretmesini sağlar.\n\n## Dijital yüzeylerde ölçek sınavı\n\nProfil fotoğrafının küçük dairesinde, tarayıcı sekmesindeki simgede ve telefon bildiriminde logonun okunabilir olması gerekir. Bu yüzden kimlik çalışmasında küçük boyut sürümünü ve tek renkli kullanımı baştan tasarlayın.\n\n## Basılı ve dijitalin aynı renge ulaşması\n\nEkrandaki turkuaz ile kartvizitteki turkuaz aynı kod sisteminden gelmez. Kimlik dosyasında ekran (RGB/HEX) ve baskı (CMYK veya Pantone) karşılıklarını birlikte tanımlayıp ilk baskıda prova almak sürprizleri önler.\n\n## Operasyona bağlamak\n\nTeklif şablonu, sunum dosyası, e-posta imzası ve sosyal medya gönderi şablonları kimliğin gündelik işte yaşadığı yerlerdir. Marka & Kurumsal Kimlik hizmetimizde kimliği bu kullanım yerleriyle birlikte teslim ediyoruz.",
  "sources": []
 },
 {
  "slug": "reklamdan-sayfaya",
  "title": "Reklama tıkladıktan sonra ne oluyor?",
  "summary": "Kampanyayı incelerken reklam panelinden çıkıp ziyaretçinin gördüğü ilk ekranı açın.",
  "category": "Performans",
  "tags": [],
  "service": "",
  "date": null,
  "author": "",
  "cover": {
   "url": "/worlds/product.webp",
   "alt": ""
  },
  "body": "## Vaadi iki yerde okuyun\n\nReklam belirli bir ürünü gösteriyorsa ilk ekranda aynı ürünün adı, görseli ve sonraki adımı bulunmalı. Ziyaretçi ana sayfada ürünü yeniden arıyorsa tıklama ile karar arasına bir iş daha eklenmiş demektir.\n\n## Formu bir kez kendiniz doldurun\n\nTelefonda alanları sırayla geçin. Zorunlu alanları, hatalı girişte verilen mesajı ve gönderimden sonraki ekranı not edin. Özellikle başarı mesajının gerçekten kaydedilmiş bir talepten sonra gösterildiğini kontrol edin.\n\n## Tek bir değişikliği izleyin\n\nAynı anda hem teklif hem sayfa hem de hedef kitle değişirse farkı yorumlamak zorlaşır. Önce sürtünmenin görüldüğü adımı seçin, değişikliği kaydedin ve sonraki davranışı o adımla birlikte değerlendirin.",
  "sources": []
 },
 {
  "slug": "cekim-listesi",
  "title": "Çekim listesi kadrajdan önce başlar",
  "summary": "İyi bir çekim listesi yalnızca nelerin çekileceğini değil, her karenin nerede kullanılacağını da söyler.",
  "category": "Prodüksiyon",
  "tags": [],
  "service": "",
  "date": null,
  "author": "",
  "cover": {
   "url": "/worlds/camera.webp",
   "alt": ""
  },
  "body": "## Yayın yüzeyini seçin\n\nÜrün detay sayfasındaki yatay bir kare ile telefondaki dikey hikâye farklı boşluklar ister. Set kurulmadan önce hedef oranı ve metnin yerleşeceği alanı belirleyin.\n\n## Bir kareye bir görev verin\n\nGenel plan ürünü tanıtır. Yakın plan yüzeyi açıklar. Kullanım planı ölçek ve bağlam verir. Üç görevi tek kareye sıkıştırmak yerine teslim listesini bu görevler etrafında kurun.\n\n## Seçimi kurguya bırakmayın\n\nÇekim sırasında dosyaları plan adıyla eşleştirin. Gün sonunda eksik olanın bir kamera açısı mı yoksa anlatılması gereken bir özellik mi olduğunu böylece görebilirsiniz.",
  "sources": []
 },
 {
  "slug": "otomasyonda-ilk-adim",
  "title": "Otomasyona hangi işle başlamalı?",
  "summary": "En çok tekrarlanan iş her zaman en iyi başlangıç değildir. Girdisi ve sonucu açık bir iş seçin.",
  "category": "Operasyon",
  "tags": [],
  "service": "",
  "date": null,
  "author": "",
  "cover": {
   "url": "/brand/ddo-shell.webp",
   "alt": ""
  },
  "body": "## Başlangıcı tarif edin\n\n“Talep geldi” ifadesini somutlaştırın: doğrulanmış bir form kaydı mı, bir e-posta mı, yoksa bir sipariş mi? Aynı olay tekrar geldiğinde yeni kayıt açılıp açılmayacağına karar verin.\n\n## İnsanın kararını koruyun\n\nBir bilgi eksikse işi otomatik olarak kapatmak yerine incelemeye gönderin. Otomasyonun nerede duracağını tanımlamak, ilerleyeceği adımları tanımlamak kadar değerlidir.\n\n## Sonucu görünür kılın\n\nHer akışın sonunda ekipçe görülebilen bir kayıt olsun. İletilemeyen bildirimi, atanmamış talebi ve başarılı aktarımı birbirinden ayırmak sonraki iyileştirmeyi mümkün kılar.",
  "sources": []
 }
];
