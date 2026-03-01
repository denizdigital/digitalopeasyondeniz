// lib/data/projects-data.ts

// 1. Önce veriyi "projects" (küçük harf) olarak tanımlıyoruz.
export const projects = [
  {
    id: "1",
    slug: "atlas-mimarlik",
    title: "Atlas Mimarlık",
    category: "Web Tasarım & SEO",
    description: "Modern mimari anlayışını dijital dünyaya taşıyan, ödüllü bir portfolyo sitesi ve yerel SEO çalışması.",
    client: "Atlas Yapı A.Ş.",
    year: "2024",
    services: ["UI/UX Tasarım", "Next.js Geliştirme", "SEO"],
    challenge: "Atlas Mimarlık, sektörde çok güçlü referanslara sahip olmasına rağmen dijitalde görünmezdi. Web siteleri mobilde çalışmıyor, potansiyel müşteriler Google aramalarında rakiplerine gidiyordu.",
    solution: "Sadece görsel bir yenileme değil, tam bir dijital dönüşüm yaptık. Next.js ile ışık hızında açılan bir site kurduk, mimari projeleri sinematik bir dille sunduk ve 'İstanbul Mimarlık Ofisi' gibi anahtar kelimelerde 1. sayfaya taşıdık.",
    results: [
      { label: "Organik Trafik", value: "%450", prefix: "+" },
      { label: "Teklif Talebi", value: "x3", prefix: "" },
      { label: "Sayfa Hızı", value: "99", prefix: "/100" },
      { label: "Hemen Çıkma", value: "%20", prefix: "↓" }
    ],
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", 
    gallery: [
      "https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1600566752355-35792bedcfe1?auto=format&fit=crop&q=80&w=2000"
    ]
  },
  {
    id: "2",
    slug: "novus-moda",
    title: "Novus Moda",
    category: "E-Ticaret & Sosyal Medya",
    description: "Global pazara açılan bir giyim markası için yüksek dönüşümlü Shopify altyapısı ve lansman filmi.",
    client: "Novus Tekstil",
    year: "2023",
    services: ["Shopify", "Reklam Yönetimi", "Prodüksiyon"],
    challenge: "Marka yeni kurulmuştu ve rekabetin çok yüksek olduğu giyim sektöründe sıyrılması gerekiyordu. Reklam bütçesi sınırlıydı ve web sitesindeki sepet terk oranları %80'in üzerindeydi.",
    solution: "Shopify altyapısı ile sürtünmesiz bir ödeme deneyimi tasarladık. Meta reklamlarında 'Lifestyle' odaklı video içerikler kullandık ve sepeti terk edenlere yönelik agresif bir e-posta pazarlama kurgusu oluşturduk.",
    results: [
      { label: "ROAS (Reklam Getirisi)", value: "8.4", prefix: "x" },
      { label: "Sepet Dönüşümü", value: "%4.2", prefix: "↑" },
      { label: "İlk Ay Ciro", value: "850K", prefix: "₺" },
      { label: "Takipçi Artışı", value: "12K", prefix: "+" }
    ],
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    gallery: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=2000"
    ]
  },
  {
    id: "3",
    slug: "terra-coffee",
    title: "Terra Coffee Co.",
    category: "Kurumsal Kimlik",
    description: "Yeni nesil kahve zinciri için logo, ambalaj ve mağaza içi görsel kimlik tasarımı.",
    client: "Terra Gıda",
    year: "2024",
    services: ["Branding", "Print Design", "Sosyal Medya"],
    challenge: "Birbirinin aynısı kahve zincirleri arasında Terra'nın 'doğal ve premium' algısını yansıtacak bir kimliği yoktu. Logo ve ambalajlar raflarda dikkat çekmiyordu.",
    solution: "Toprak tonları ve minimalist tipografi ile markanın köklerine inen bir kimlik tasarladık. Bardaklardan tabelaya, personel kıyafetlerinden sosyal medya şablonlarına kadar tutarlı bir görsel dil oluşturduk.",
    results: [
      { label: "Marka Bilinirliği", value: "%65", prefix: "↑" },
      { label: "Mağaza Trafiği", value: "%40", prefix: "+" },
      { label: "Sosyal Etkileşim", value: "x5", prefix: "" },
      { label: "Franchise Talebi", value: "15", prefix: "+" }
    ],
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    gallery: [
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=2000",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=2000"
    ]
  }
];

// 2. KRİTİK HAMLE: "PROJECTS" (Büyük harf) isteyen dosyalar için takma ad (alias) oluşturuyoruz.
// Böylece hem "projects" hem de "PROJECTS" diyenler hatasız çalışacak.
export const PROJECTS = projects;

// 3. Helper fonksiyon
export function getProjectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}