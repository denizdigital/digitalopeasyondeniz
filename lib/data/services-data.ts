export const SERVICES = [
  {
    slug: 'dmo',
    title: 'Deniz Meta Operate (DMO)',
    description: "İşletmenizin dijitaldeki CEO'su. Tam kapsamlı yönetim ve operasyon sistemi.",
    icon: 'infinity', // Özel ikon
    details: {
      problem: "Reklam bütçelerinin %60'ı yanlış hedefleme ve kötü yönetim yüzünden boşa gidiyor.",
      solution: "Meta Business Partner standartlarında, veri odaklı ve yapay zeka destekli bir operasyon merkezi kuruyoruz.",
      deliverables: [
        "Pixel & CAPI Kurulumu", 
        "Agresif Ölçekleme (Scaling)", 
        "Kreatif Test Laboratuvarı", 
        "7/24 Hesap Güvenliği",
        "Gerçek Zamanlı Veri Analizi", // Yeni
        "Rakip & Pazar Analizi"        // Yeni
      ],
      process: [
        { title: "Analiz", desc: "Mevcut reklam hesabının röntgeni çekilir." },
        { title: "Kurulum", desc: "Business Manager ve Veri altyapısı sıfırdan kurulur." },
        { title: "Test", desc: "Kazanan reklamı bulmak için kreatif testleri yapılır." },
        { title: "Dominasyon", desc: "Bütçe artırılır ve pazar domine edilir." }
      ],
      faq: [
        { q: "Sadece reklam mı veriyorsunuz?", a: "Hayır, DMO bir büyüme protokolüdür. Kreatif, yazılım ve strateji dahildir." },
        { q: "Hesabım kapanır mı?", a: "Business Verification süreçlerini yöneterek bu riski minimize ediyoruz." },
        { q: "Bütçe sınırı var mı?", a: "Minimum veya maksimum limit koymuyoruz, ROI (Yatırım Getirisi) odaklı ilerliyoruz." }, // Yeni
        { q: "Raporlama sıklığı nedir?", a: "Haftalık operasyonel özetler ve aylık detaylı strateji toplantıları yapıyoruz." } // Yeni
      ]
    }
  },
  {
    slug: 'sosyal-medya',
    title: 'Sosyal Medya Yönetimi',
    description: "Markanızın sesini yükseltin. Strateji, içerik üretimi ve topluluk yönetimi.",
    icon: 'instagram',
    details: {
      problem: "Düzenli paylaşım yapılmasına rağmen etkileşim alınamaması ve marka kimliğinin oturmaması.",
      solution: "Marka arketiplerine uygun, estetik ve stratejik bir içerik takvimi ile sadık bir topluluk inşası.",
      deliverables: [
        "Aylık İçerik Takvimi", 
        "Reels Prodüksiyonu", 
        "Topluluk Yönetimi (DM/Yorum)", 
        "Aylık Performans Raporu",
        "Hikaye (Story) Tasarımı", // Yeni
        "Hashtag & SEO Stratejisi" // Yeni
      ],
      process: [
        { title: "Konsept", desc: "Markanızın görsel dünyası ve ses tonu belirlenir." },
        { title: "Üretim", desc: "Tasarım ve video ekipleri içerikleri hazırlar." },
        { title: "Yayın", desc: "En doğru saatlerde ve doğru etiketlerle paylaşım." },
        { title: "Analiz", desc: "Etkileşim verilerine göre sonraki ay optimize edilir." }
      ],
      faq: [
        { q: "Videoları siz mi çekiyorsunuz?", a: "Evet, profesyonel ekibimizle çekim ve kurgu yapıyoruz." },
        { q: "Kaç paylaşım yapıyorsunuz?", a: "Paketinize göre değişmekle birlikte genelde haftada 3-5 arasıdır." },
        { q: "Yorumlara cevap veriyor musunuz?", a: "Evet, topluluk yönetimi kapsamında takipçilerinizle etkileşimi biz yönetiyoruz." }, // Yeni
        { q: "Görselleri onaya sunuyor musunuz?", a: "Kesinlikle, aylık takvim onayınız olmadan hiçbir içerik paylaşılmaz." } // Yeni
      ]
    }
  },
  {
    slug: 'web-yazilim',
    title: 'Web Yazılım UI/UX',
    description: "Hızlı, güvenli ve dönüşüm odaklı web deneyimleri tasarlıyoruz.",
    icon: 'monitor',
    details: {
      problem: "Yavaş açılan, mobil uyumsuz ve güven vermeyen web siteleri yüzünden müşteri kaybı.",
      solution: "Next.js teknolojisi ile ışık hızında, SEO uyumlu ve satış odaklı modern web siteleri.",
      deliverables: [
        "Özel UI/UX Tasarım", 
        "SEO Altyapısı", 
        "Mobil Uyumluluk", 
        "Yönetim Paneli",
        "Hız Optimizasyonu (Speed)", // Yeni
        "SSL & Güvenlik Altyapısı"   // Yeni
      ],
      process: [
        { title: "UX Araştırma", desc: "Kullanıcı deneyimi haritası çıkarılır." },
        { title: "UI Tasarım", desc: "Modern ve şık arayüzler tasarlanır." },
        { title: "Kodlama", desc: "En güncel teknolojilerle (React/Next.js) kodlanır." },
        { title: "Yayına Alma", desc: "Testler sonrası site canlıya alınır." }
      ],
      faq: [
        { q: "Hazır şablon mu kullanıyorsunuz?", a: "Hayır, projenize özel sıfırdan kodluyoruz." },
        { q: "Sitem Google'da çıkar mı?", a: "Evet, teknik SEO altyapısını %100 uyumlu teslim ediyoruz." },
        { q: "Domain ve Hosting dahil mi?", a: "Danışmanlık veriyoruz, satın alma işlemlerini sizin adınıza en güvenilir firmalardan yapıyoruz." }, // Yeni
        { q: "Siteyi sonra güncelleyebilir miyim?", a: "Evet, size özel geliştirdiğimiz yönetim paneli ile içerikleri kolayca değiştirebilirsiniz." } // Yeni
      ]
    }
  },
  {
    slug: 'video-produksiyon',
    title: 'Video Prodüksiyon',
    description: "Hikayenizi sinematik kalitede anlatın. Reels, tanıtım ve reklam filmleri.",
    icon: 'video',
    details: {
      problem: "Amatör çekimlerin marka prestijini düşürmesi ve mesajı net verememesi.",
      solution: "Sinema ekipmanları ve profesyonel kurgu ile markanızı 'Premium' gösteren prodüksiyonlar.",
      deliverables: [
        "Tanıtım Filmi", 
        "Ürün Çekimi", 
        "Reklam Filmleri", 
        "Drone Çekimi",
        "Senaryo & Kurgu", // Yeni
        "Ses Tasarımı & Miksaj" // Yeni
      ],
      process: [
        { title: "Senaryo", desc: "Hikaye akışı ve storyboard hazırlanır." },
        { title: "Prodüksiyon", desc: "Set kurulur, ışık ve kamera ile çekim yapılır." },
        { title: "Post-Prodüksiyon", desc: "Kurgu, renk (Color Grading) ve ses tasarımı." },
        { title: "Teslim", desc: "Farklı formatlarda (Dikey/Yatay) teslim edilir." }
      ],
      faq: [
        { q: "Ekipmanlarınız neler?", a: "4K Sinema kameraları ve profesyonel ışık setleri kullanıyoruz." },
        { q: "Oyuncu buluyor musunuz?", a: "Evet, cast ajanslarımızla oyuncu desteği sağlıyoruz." },
        { q: "Şehir dışına geliyor musunuz?", a: "Evet, proje kapsamına göre tüm Türkiye genelinde çekim operasyonu yapabiliyoruz." }, // Yeni
        { q: "Ham görüntüleri alabilir miyim?", a: "Anlaşmaya bağlı olarak ham (RAW) görüntü teslimi yapılabilir." } // Yeni
      ]
    }
  },
  {
    slug: 'kurumsal-kimlik',
    title: 'Kurumsal Kimlik',
    description: "Akılda kalan bir marka yüzü. Logo, tipografi ve görsel dil tasarımı.",
    icon: 'pen-tool',
    details: {
      problem: "Tutarsız görseller ve zayıf bir logonun markayı amatör göstermesi.",
      solution: "Logodan kartvizite, renk paletinden fontlara kadar bütüncül bir marka dili inşası.",
      deliverables: [
        "Logo Tasarımı", 
        "Marka Kitapçığı (Brandbook)", 
        "Sosyal Medya Kiti", 
        "Baskı Materyalleri",
        "E-Posta İmzası Tasarımı", // Yeni
        "Sunum Şablonları" // Yeni
      ],
      process: [
        { title: "Keşif", desc: "Markanın değerleri ve hedef kitlesi analiz edilir." },
        { title: "Eskiz", desc: "Fikirler kağıda dökülür ve konseptler çıkarılır." },
        { title: "Dijitalleştirme", desc: "Seçilen çizimler vektörel hale getirilir." },
        { title: "Sunum", desc: "Marka hikayesiyle birlikte sunulur." }
      ],
      faq: [
        { q: "Kaç revize hakkım var?", a: "Memnun kalana kadar makul revizeler yapıyoruz." },
        { q: "Logo tescili alabilir miyim?", a: "Evet, tasarımlarımız tamamen özgündür ve tescile uygundur." },
        { q: "Tasarım süreci ne kadar sürer?", a: "Kapsama göre değişmekle birlikte, ortalama 2-3 hafta içinde tamamlanır." }, // Yeni
        { q: "Dosya formatları neler?", a: "AI, PDF, PNG, JPG gibi tüm baskı ve dijital formatlar teslim edilir." } // Yeni
      ]
    }
  },
  {
    slug: 'e-ticaret',
    title: 'E-Ticaret & Pazarlama',
    description: "Satışlarınızı artırın. Shopify, WooCommerce ve performans pazarlaması.",
    icon: 'shopping-bag',
    details: {
      problem: "Ziyaretçilerin siteye girip satın almadan çıkması (Düşük Dönüşüm Oranı).",
      solution: "Satış hunisi (Funnel) kurgulanmış, ödeme adımları optimize edilmiş satış makineleri.",
      deliverables: [
        "Shopify/WooCommerce Kurulum", 
        "Sanal POS Entegrasyonu", 
        "E-posta Pazarlama", 
        "CRO (Dönüşüm Optimizasyonu)",
        "Kategori & Menü Kurgusu", // Yeni
        "Hız & Cache Ayarları" // Yeni
      ],
      process: [
        { title: "Altyapı", desc: "Doğru platform seçilir ve mağaza kurulur." },
        { title: "Ürün Girişi", desc: "SEO uyumlu ürün açıklamaları ve görseller eklenir." },
        { title: "Ödeme & Kargo", desc: "Sistemlerin entegrasyonu ve testleri yapılır." },
        { title: "Lansman", desc: "Reklamlarla birlikte satışa başlanır." }
      ],
      faq: [
        { q: "Hangi altyapıyı önerirsiniz?", a: "İhtiyaca göre Shopify veya özel yazılım öneriyoruz." },
        { q: "Pazaryeri entegrasyonu var mı?", a: "Evet, Trendyol/Hepsiburada entegrasyonları yapıyoruz." },
        { q: "Kargo entegrasyonu yapıyor musunuz?", a: "Evet, anlaşmalı kargo firmalarınızın sistemini mağazanıza entegre ediyoruz." }, // Yeni
        { q: "Eğitim veriyor musunuz?", a: "Panel kullanımı, ürün yükleme ve sipariş yönetimi için detaylı eğitim veriyoruz." } // Yeni
      ]
    }
  },
  {
    slug: 'yapay-zeka',
    title: 'Yapay Zeka Otomasyon',
    description: "İş süreçlerinizi otopilota alın. AI botlar ve veri otomasyonu.",
    icon: 'bot',
    details: {
      problem: "Tekrarlayan işlerin zaman kaybettirmesi ve insan hatasına açık olması.",
      solution: "7/24 çalışan AI botlar ve otomasyon zincirleri ile verimlilik devrimi.",
      deliverables: [
        "Chatbot (Müşteri Temsilcisi)", 
        "Veri Giriş Otomasyonu", 
        "AI İçerik Üretimi", 
        "CRM Entegrasyonu",
        "Özel Prompt Mühendisliği", // Yeni
        "Veri Analiz Botları" // Yeni
      ],
      process: [
        { title: "Analiz", desc: "Manuel yapılan iş süreçleri tespit edilir." },
        { title: "Kurgu", desc: "En uygun AI modelleri ve senaryoları tasarlanır." },
        { title: "Entegrasyon", desc: "Sistemler birbirine bağlanır (API)." },
        { title: "Eğitim", desc: "Yapay zeka verilerinizle eğitilir ve devreye alınır." }
      ],
      faq: [
        { q: "Müşteriler bot olduğunu anlar mı?", a: "GPT-4 altyapısı kullandığımız için insan kadar doğal konuşur." },
        { q: "Maliyeti yüksek mi?", a: "Aksine, personel maliyetinden %70 tasarruf sağlar." },
        { q: "Mevcut yazılımlarıma uyar mı?", a: "API desteği olan neredeyse tüm CRM ve ERP sistemlerine entegre olur." }, // Yeni
        { q: "Bakım gerekiyor mu?", a: "Yapay zeka modelleri geliştikçe periyodik güncellemeler ve iyileştirmeler yapıyoruz." } // Yeni
      ]
    }
  },
  {
    slug: 'seo',
    title: 'SEO & Google Ads',
    description: "Aranan marka olun. Arama motorlarında zirveye oynayın.",
    icon: 'search',
    details: {
      problem: "Potansiyel müşterilerin Google aramalarında sizi bulamaması.",
      solution: "Anahtar kelime hakimiyeti ve teknik optimizasyon ile organik trafik patlaması.",
      deliverables: [
        "Teknik SEO Analizi", 
        "Backlink Yönetimi", 
        "Google Ads Kurulumu", 
        "Blog İçerik Stratejisi",
        "Rakip Kelime Analizi", // Yeni
        "Google Haritalar (Local SEO)" // Yeni
      ],
      process: [
        { title: "Audit", desc: "Site sağlığı ve hatalar kontrol edilir." },
        { title: "Kelime Analizi", desc: "Hangi kelimelerde fırsat olduğu bulunur." },
        { title: "İçerik", desc: "SEO uyumlu makaleler ve sayfalar üretilir." },
        { title: "Otorite", desc: "Dış kaynaklardan referans (Backlink) sağlanır." }
      ],
      faq: [
        { q: "Ne zaman ilk sayfaya çıkarım?", a: "SEO uzun vadelidir, rekabete göre ortalama 3-6 ay sürer." },
        { q: "Google Ads hemen sonuç verir mi?", a: "Evet, reklamlar onaylandığı an trafiğiniz başlar." },
        { q: "Garantili sıra veriyor musunuz?", a: "SEO'da %100 sıra garantisi verilmez, ancak büyüme garantisi veriyoruz." }, // Yeni
        { q: "Bütçeyi ben mi ödüyorum?", a: "Evet, reklam harcamaları doğrudan Google'a tarafınızdan ödenir." } // Yeni
      ]
    }
  }
];

export function getServiceBySlug(slug: string) {
  return SERVICES.find((service) => service.slug === slug);
}