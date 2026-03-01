"use client";

import ServiceCard from '@/components/ServiceCard';
import Link from 'next/link';
import { 
  Infinity, // DMO İkonu
  Instagram, 
  Code, 
  Video, 
  PenTool, 
  ShoppingBag, 
  Cpu, 
  Search 
} from 'lucide-react';

// --- HİZMET SIRALAMASI VE VERİLERİ ---
const SERVICES = [
  {
    title: "Deniz Meta Operate (DMO)",
    description: "İşletmenizin dijitaldeki CEO'su. Tam kapsamlı yönetim ve operasyon sistemi.",
    icon: Infinity,
    slug: "dmo", // Özel Link
    color: "text-ddo-accent"
  },
  {
    title: "Sosyal Medya Yönetimi",
    description: "Markanızın sesini yükseltin. Strateji, içerik üretimi ve topluluk yönetimi.",
    icon: Instagram,
    slug: "sosyal-medya",
    color: "text-pink-500"
  },
  {
    title: "Web Yazılım UI/UX",
    description: "Hızlı, güvenli ve dönüşüm odaklı web deneyimleri tasarlıyoruz.",
    icon: Code,
    slug: "web-yazilim",
    color: "text-blue-400"
  },
  {
    title: "Video Prodüksiyon",
    description: "Hikayenizi sinematik kalitede anlatın. Reels, tanıtım ve reklam filmleri.",
    icon: Video,
    slug: "video-produksiyon",
    color: "text-purple-500"
  },
  {
    title: "Kurumsal Kimlik",
    description: "Akılda kalan bir marka yüzü. Logo, tipografi ve görsel dil tasarımı.",
    icon: PenTool,
    slug: "kurumsal-kimlik",
    color: "text-orange-400"
  },
  {
    title: "E-Ticaret & Pazarlama",
    description: "Satışlarınızı artırın. Shopify, WooCommerce ve performans pazarlaması.",
    icon: ShoppingBag,
    slug: "e-ticaret",
    color: "text-green-400"
  },
  {
    title: "Yapay Zeka Otomasyon",
    description: "İş süreçlerinizi otopilota alın. AI botlar ve veri otomasyonu.",
    icon: Cpu,
    slug: "yapay-zeka",
    color: "text-teal-400"
  },
  {
    title: "SEO & Google Ads",
    description: "Aranan marka olun. Arama motorlarında zirveye oynayın.",
    icon: Search,
    slug: "seo",
    color: "text-yellow-400"
  }
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#020202] pt-32 pb-20 relative overflow-hidden font-sans">
      
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-ddo-accent/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* --- HERO HEADER --- */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter mb-6">
            Bütüncül <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-ddo-accent to-white">
              Dijital Çözümler.
            </span>
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed">
            İşletmenizi sadece görünür kılan değil, kârlı bir operasyona dönüştüren 
            uçtan uca sistem parçaları.
          </p>
        </div>

        {/* --- HİZMETLER GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {SERVICES.map((service, index) => (
            <div key={index} className="h-full">
              <ServiceCard 
                title={service.title}
                description={service.description}
                icon={service.icon} 
                color={service.color}
                // Eğer slug 'dmo' ise direkt /dmo sayfasına, değilse /hizmetler/ altına git
                href={service.slug === 'dmo' ? '/dmo' : `/hizmetler/${service.slug}`}
              />
            </div>
          ))}
        </div>

        {/* --- ALT CTA --- */}
        <div className="mt-32 text-center border-t border-white/5 pt-16">
          <h2 className="text-3xl font-bold text-white mb-8">
            Hangi hizmetin size uygun olduğundan emin değil misiniz?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/start" 
              className="px-8 py-4 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Analizi Başlat
            </Link>
            <Link 
              href="/iletisim" 
              className="px-8 py-4 bg-transparent border border-white/10 text-white font-bold rounded-lg hover:bg-white/5 transition-colors"
            >
              Bize Danışın
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}