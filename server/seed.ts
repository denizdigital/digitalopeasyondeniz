import type { ReferenceInput } from './store.ts';

// DDO's own two projects as they stood before the panel existed. Imported once into an empty database.
export const SEED_REFERENCES = [
  {
    slug: 'ddo-acilis', title: 'Dokuz parçadan bir sistem', category: 'software', kind: 'DDO web deneyimi',
    summary: 'Kendi web sitemizin açılışında dokuz uzmanlığı tek bir mekanik kürenin parçaları olarak kurguladık.',
    disciplines: ['Web tasarım', 'Front-end', '3D animasyon'],
    sections: [
      { heading: 'Tasarım sorusu', body: 'Dokuz farklı hizmet aynı anda gösterildiğinde aralarındaki ilişki nasıl anlaşılır? Başlangıç noktamız hizmetleri bir menüde sıralamak yerine ortak bir nesnede birleştirmekti.' },
      { heading: 'Uygulama', body: 'Grafit kabuk dokuz bağımsız yüzeyden oluşuyor. Kaydırmayla dönen parçaların birleşim yerlerinden turkuaz ışık geçiyor. Her parça kendi hizmet ikonunu ve adını taşıyarak açılıyor.' },
      { heading: 'Çıktı', body: 'Aynı dokuz parça 3×3 düzene geçiyor. Mobilde ve masaüstünde hareketi geri kaydırabiliyor, hareket azaltma tercihinde hizmetleri statik olarak okuyabiliyorsunuz.' },
    ],
    cover: { url: '/references/sphere-desktop-open.png', alt: 'DDO açılış küresinin dokuz parçaya ayrıldığı masaüstü görünümü' },
    logo: null,
    gallery: [
      { url: '/references/sphere-mobile-half.png', alt: 'Telefonda yarı açık küre' },
      { url: '/references/sphere-desktop-closed.png', alt: 'Masaüstünde kapalı küre' },
      { url: '/references/sphere-mobile-open.png', alt: 'Telefonda açılmış hizmet parçaları' },
      { url: '/references/sphere-desktop-half.png', alt: 'Masaüstünde birleşim yerlerinden geçen turkuaz ışık' },
      { url: '/references/sphere-mobile-closed.png', alt: 'Telefonda kapalı küre' },
    ],
    preview: { label: 'Deneyimi aç', href: '/' }, status: 'published' as const, domain: null, stage: 'completed' as const, visualNote: '',
  },
  {
    slug: 'form-urun-sunumu', title: 'FORM ürün sunumu', category: 'creative', kind: 'Stüdyo konsepti',
    summary: 'Kurgusal bir aydınlatma ürünü için görsel, tipografi ve ürün bilgisini bir araya getiren bir sunum çalışması.',
    disciplines: ['Sanat yönetimi', 'Ürün görselleştirme'],
    sections: [
      { heading: 'Tasarım sorusu', body: 'Bir masa lambasının formunu tek karede anlatmak için hangi bilgiye öncelik verilmeli? İlk eskizde ürünün dış hattını kapatan unsurları ayırdık.' },
      { heading: 'Kompozisyon', body: 'Açık renk ürün ve koyu sunum yüzeyi birbirinden ayrılıyor. Ürün fotoğrafı tasarım paftasına yerleşirken renk örnekleri ve tipografi ikinci bir okuma katmanı oluşturuyor.' },
      { heading: 'Çıktı', body: 'Ürün portresi, yüzey detayı ve tasarım paftası proje galerisinde birlikte incelenebilir. Çalışma bir müşteri kampanyası veya satış sonucu iddiası taşımıyor.' },
    ],
    cover: { url: '/worlds/product.webp', alt: 'FORM masa lambası ürün portresi' },
    logo: null,
    gallery: [
      { url: '/services/type.webp', alt: 'Sunum tipografisi' },
      { url: '/brand/identity-table.webp', alt: 'Tasarım paftası masada' },
      { url: '/services/print.webp', alt: 'Baskı provası' },
    ],
    preview: { label: 'Görsel etüdü aç', href: '/ddo-originals/isik-ve-yuzey' }, status: 'published' as const, domain: null, stage: 'completed' as const, visualNote: '',
  },
];

// Client projects added 27.11.2026 from the owner's own list of delivered work. Names follow each site's public
// og:site_name/title on that date. Scope is what the owner stated, nothing inferred from the sites; no results are claimed.
// Covers are screenshots of the public sites taken on 27.11.2026 (scripts/capture-reference-sites.mjs) until the
// owner uploads project visuals from the panel; visualNote says so in the panel.
const shot = (slug: string, title: string) => ({
  cover: { url: `/references/sites/${slug}/desktop.webp`, alt: `${title} web sitesinin masaüstü ana sayfası` },
  gallery: [
    { url: `/references/sites/${slug}/mobile.webp`, alt: `${title} web sitesinin telefondaki ilk ekranı` },
    { url: `/references/sites/${slug}/scroll.webp`, alt: `${title} ana sayfasının masaüstünde aşağı doğru devamı` },
  ],
});
const SHOT_NOTE = 'Kapak ve galeri: yayındaki sitenin 27.11.2026 tarihli ekran görüntüsü. Proje görselleri panelden yüklenince değiştirin.';
export const SEED_REFERENCES_2: ReferenceInput[] = [
  {
    slug: 'nobetci-kepenk', domain: 'nobetcikepenk.com', title: 'Nöbetçi Kepenk', category: 'software', kind: 'Web sitesi',
    summary: 'İstanbul’da kepenk tamiri ve servis hizmeti veren Nöbetçi Kepenk için web sitesi.',
    disciplines: ['Web sitesi'], stage: 'completed', visualNote: SHOT_NOTE,
    sections: [{ heading: 'Kapsam', body: 'Nöbetçi Kepenk için web sitesini tasarlayıp geliştirdik. Sayfa, hizmet bilgisini ve iletişim adımlarını telefonda ve masaüstünde kolay erişilir şekilde sunuyor.' }],
    ...shot('nobetci-kepenk', 'Nöbetçi Kepenk'), logo: null,
    preview: { label: 'Siteyi ziyaret et', href: 'https://nobetcikepenk.com/' }, status: 'published',
  },
  {
    slug: 'lumo-puppies', domain: 'lumopupies.com', title: 'Lumo Puppies', category: 'software', kind: 'Web sitesi + Meta Ads',
    summary: 'Lumo Puppies için web sitesi ve Meta reklam yönetimi.',
    disciplines: ['Web sitesi', 'Meta Ads'], stage: 'completed', visualNote: SHOT_NOTE,
    sections: [
      { heading: 'Web sitesi', body: 'Lumo Puppies için markanın görsel diliyle uyumlu bir web sitesi tasarlayıp geliştirdik.' },
      { heading: 'Meta Ads', body: 'Sitenin yanında Meta reklam kampanyalarının kurulumunu ve yönetimini yürüttük.' },
    ],
    ...shot('lumo-puppies', 'Lumo Puppies'), logo: null,
    preview: { label: 'Siteyi ziyaret et', href: 'https://lumopupies.com/' }, status: 'published',
  },
  {
    slug: 'gokirmak-insaat', domain: 'gokirmakinsaat.com', title: 'Gökırmak İnşaat', category: 'software', kind: 'Web sitesi',
    summary: 'İstanbul’da kat karşılığı ve kentsel dönüşüm projeleri yürüten Gökırmak İnşaat için web sitesi.',
    disciplines: ['Web sitesi'], stage: 'completed', visualNote: SHOT_NOTE,
    sections: [{ heading: 'Kapsam', body: 'Gökırmak İnşaat için web sitesini tasarlayıp geliştirdik. Sayfa, firmanın hizmetlerini ve arsa sahipleriyle iletişim adımını bir arada sunuyor.' }],
    ...shot('gokirmak-insaat', 'Gökırmak İnşaat'), logo: null,
    preview: { label: 'Siteyi ziyaret et', href: 'https://gokirmakinsaat.com/' }, status: 'published',
  },
  {
    slug: 'eva-iklimlendirme', domain: 'evaiklimlendirme.com', title: 'Eva İklimlendirme', category: 'software', kind: 'Web sitesi + SEO',
    summary: 'Eva İklimlendirme için yeni web sitesi ve SEO çalışması sürüyor. Görseller şimdilik önceki siteden.',
    disciplines: ['Web sitesi', 'SEO'], stage: 'in_progress',
    visualNote: 'Kapak ve galeri: ÖNCEKİ sitenin 27.11.2026 tarihli ekran görüntüsü. Yeni site hazır değil; yeni site yayına girince görselleri ve durumu güncelleyin.',
    sections: [{ heading: 'Çalışma sürüyor', body: 'Eva İklimlendirme için yeni web sitesi ve SEO çalışmasını yürütüyoruz. Yeni site henüz yayında değil; bu sayfadaki görseller firmanın önceki sitesine ait.' }],
    ...shot('eva-iklimlendirme', 'Eva İklimlendirme (önceki site)'), logo: null,
    preview: null, status: 'published',
  },
  {
    slug: 'sessiz-teknoloji', domain: 'sessizteknoloji.com', title: 'Sessiz Teknoloji', category: 'software', kind: 'Web sitesi',
    summary: 'Güvenlik kamerası, alarm ve geçiş kontrol kurulumu yapan Sessiz Teknoloji için web sitesi.',
    disciplines: ['Web sitesi'], stage: 'completed', visualNote: SHOT_NOTE,
    sections: [{ heading: 'Kapsam', body: 'Sessiz Teknoloji için web sitesini tasarlayıp geliştirdik. Sayfa, kurulum hizmetlerini ve keşif talebi adımını açık bir sırayla anlatıyor.' }],
    ...shot('sessiz-teknoloji', 'Sessiz Teknoloji'), logo: null,
    preview: { label: 'Siteyi ziyaret et', href: 'https://sessizteknoloji.com/' }, status: 'published',
  },
  {
    slug: 'medcezir-cicekcilik', domain: 'medcezircicekcilik.com', title: 'Medcezir Çiçekçilik', category: 'software', kind: 'Web sitesi',
    summary: 'Tuzla’daki Medcezir Çiçekçilik için web sitesi.',
    disciplines: ['Web sitesi'], stage: 'completed', visualNote: SHOT_NOTE,
    sections: [{ heading: 'Kapsam', body: 'Medcezir Çiçekçilik için web sitesini tasarlayıp geliştirdik. Sayfa, çiçek seçeneklerini ve sipariş için iletişim adımını telefonda rahat incelenir şekilde sunuyor.' }],
    ...shot('medcezir-cicekcilik', 'Medcezir Çiçekçilik'), logo: null,
    preview: { label: 'Siteyi ziyaret et', href: 'https://medcezircicekcilik.com/' }, status: 'published',
  },
  {
    slug: 'fzt-busra-secilmis-erdogan', domain: null, title: 'Fzt. Büşra Seçilmiş Erdoğan', category: 'software', kind: 'Web sitesi + SEO & GEO',
    summary: 'Web sitesi ile SEO & GEO kapsamında görüşme sürüyor; anlaşma tamamlanmadı.',
    disciplines: ['Web sitesi', 'SEO & GEO'], stage: 'in_progress',
    visualNote: 'TASLAK: görüşme/anlaşma tamamlanmadı, alan adı verilmedi. Görsel yok. Anlaşma sonrası bilgileri ve görselleri ekleyip yayınlayın.',
    sections: [], cover: null, gallery: [], logo: null, preview: null, status: 'draft',
  },
];
