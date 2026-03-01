"use client";

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import ServiceCard from './ServiceCard';
import { 
  ChevronLeft, ChevronRight,
  Infinity, // DMO
  Instagram, Code, Video, PenTool, ShoppingBag, Cpu, Search 
} from 'lucide-react';

// --- AÇIKLAMALAR KISALTILDI VE NETLEŞTİRİLDİ ---
const SERVICES = [
  {
    title: "Deniz Meta Operate",
    description: "İşletmenizin META'daki CEO'su. Tam kapsamlı otopilot sistemi.",
    icon: Infinity,
    slug: "dmo", 
    color: "text-ddo-accent"
  },
  {
    title: "Sosyal Medya",
    description: "Marka sesinizi yükselten strateji, içerik ve topluluk yönetimi.",
    icon: Instagram,
    slug: "sosyal-medya",
    color: "text-pink-500"
  },
  {
    title: "Web Yazılım",
    description: "Hızlı, güvenli ve satış odaklı modern web deneyimleri.",
    icon: Code,
    slug: "web-yazilim",
    color: "text-blue-400"
  },
  {
    title: "Video Prodüksiyon",
    description: "Hikayenizi sinematik kalitede anlatan viral reklam filmleri.",
    icon: Video,
    slug: "video-produksiyon",
    color: "text-purple-500"
  },
  {
    title: "Kurumsal Kimlik",
    description: "Akılda kalan, güçlü ve tutarlı bir marka yüzü tasarımı.",
    icon: PenTool,
    slug: "kurumsal-kimlik",
    color: "text-orange-400"
  },
  {
    title: "E-Ticaret",
    description: "Shopify ve WooCommerce ile satış artıran mağaza altyapıları.",
    icon: ShoppingBag,
    slug: "e-ticaret",
    color: "text-green-400"
  },
  {
    title: "Yapay Zeka",
    description: "Tekrarlayan işleri otomatize eden akıllı AI botları.",
    icon: Cpu,
    slug: "yapay-zeka",
    color: "text-teal-400"
  },
  {
    title: "SEO & Ads",
    description: "Google'da zirveye oynayın, doğru hedef kitleye ulaşın.",
    icon: Search,
    slug: "seo",
    color: "text-yellow-400"
  }
];

export default function ServicesSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true,
    align: 'start',
    dragFree: true,
    skipSnaps: false
  });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    // DÜZELTME: border-t opacity düşürüldü, bg kaldırıldı. Tam siyah zemin.
    <section className="py-24 border-t border-white/5 relative group bg-[#050505]">
      
      {/* --- BAŞLIK ALANI --- */}
      <div className="relative z-30 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-16 flex flex-col md:flex-row items-end justify-between gap-8">
        <div>
          {/* FONT GÜNCELLEMESİ: Diğer başlıklarla (7xl/6xl) eşitlendi */}
          <h2 className="text-4xl md:text-7xl font-black text-white mb-6 tracking-tighter leading-none">
            Hizmetler.
          </h2>
          <p className="text-gray-400 text-xl max-w-xl leading-relaxed">
            İşletmenizi dijitalde bir adım değil, on adım öne taşıyan bütüncül çözümler.
          </p>
        </div>

        {/* Navigasyon Butonları */}
        <div className="hidden md:flex gap-4">
          <button 
            onClick={scrollPrev}
            className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all active:scale-90"
          >
            <ChevronLeft size={28} />
          </button>
          <button 
            onClick={scrollNext}
            className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all active:scale-90"
          >
            <ChevronRight size={28} />
          </button>
        </div>
      </div>

      {/* --- SLIDER ALANI --- */}
      <div className="relative w-full">
        
        {/* Sağ Fade - Siyah ile tam uyumlu */}
        <div className="absolute right-0 top-0 bottom-0 w-32 md:w-64 bg-gradient-to-l from-[#050505] to-transparent z-20 pointer-events-none" />

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex touch-pan-y gap-6 pl-4 md:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-4 md:pr-10"> 
            
            {SERVICES.map((service, index) => (
              <div 
                key={index} 
                className="flex-[0_0_85%] min-w-0 md:flex-[0_0_420px] py-4" 
              >
                <ServiceCard 
                  title={service.title} 
                  description={service.description}
                  icon={service.icon}
                  color={service.color}
                  href={service.slug === 'dmo' ? '/dmo' : `/hizmetler/${service.slug}`}
                />
              </div>
            ))}
            
          </div>
        </div>

      </div>

    </section>
  );
}