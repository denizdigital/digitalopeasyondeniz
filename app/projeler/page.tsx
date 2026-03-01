"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { PROJECTS as DEFAULT_PROJECTS } from '@/lib/data/projects-data';

// GÜVENLİK: Görüntü kaynağını doğrula (XSS ve Bozuk Link Koruması)
const getSafeSrc = (url: string | undefined) => {
  if (!url) return "";
  // Sadece güvenli protokollere izin ver
  if (url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return ""; // Güvensiz ise boş döndür (veya placeholder)
};

// GÜVENLİK: URL Slug temizliği
const getSafeSlug = (slug: string) => {
  if (!slug) return "#";
  // Sadece alfanumerik ve tire karakterlerine izin ver
  return slug.replace(/[^a-z0-9-]/gi, '');
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>(DEFAULT_PROJECTS);
  const [isLoaded, setIsLoaded] = useState(false); // Hydration mismatch önlemek için

  useEffect(() => {
    // NOT: Bu veriler sadece bu tarayıcıda görünür. Gerçek bir backend gerekir.
    try {
      const storedData = localStorage.getItem("ddo_projects");
      if (storedData) {
        setProjects(JSON.parse(storedData));
      } else {
        localStorage.setItem("ddo_projects", JSON.stringify(DEFAULT_PROJECTS));
      }
    } catch (e) {
      console.error("Veri okuma hatası", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Yüklenene kadar varsayılanı göster veya loading spinner koy
  // (Burada SEO için varsayılanı göstermeye devam ediyoruz)

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#050505] relative overflow-hidden font-sans">
      
      {/* Arka Plan Glow Efekti */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-ddo-accent/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* --- BAŞLIK ALANI --- */}
        <div className="max-w-2xl mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-6">
            Dijital Dönüşüm <br />
            <span className="text-ddo-accent">Hikayeleri.</span>
          </h1>
          <p className="text-xl text-gray-400">
            Sadece "güzel" tasarımlar değil; işletmelere ölçülebilir değer katan,
            gelir artıran ve süreçleri hızlandıran sistemler kuruyoruz.
          </p>
        </div>

        {/* --- PROJE LİSTESİ (DİNAMİK) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {projects.map((project, index) => {
            // GÜVENLİK: Link ve Resim güvenliği
            const safeImage = getSafeSrc(project.image);
            const safeLink = `/projeler/${getSafeSlug(project.slug)}`;
            const hasImage = safeImage && !safeImage.includes("via.placeholder");

            return (
              <Link 
                key={project.id || index}
                href={safeLink}
                className="group block relative"
              >
                {/* Kart Konteyner */}
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-[#0A0A0A] mb-6">
                  
                  {/* 1. Görsel / Gradient Alanı */}
                  {hasImage ? (
                     <>
                       <div className={`absolute inset-0 bg-gradient-to-br ${project.themeColor || 'from-gray-800 to-black'} opacity-40 group-hover:opacity-60 transition-all duration-700 z-10 mix-blend-overlay`} />
                       <img 
                         src={safeImage} 
                         alt={project.title || "Proje Görseli"} 
                         className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                       />
                     </>
                  ) : (
                     <div className={`absolute inset-0 bg-gradient-to-br ${project.themeColor || 'from-gray-800 to-black'} opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 ease-out`} />
                  )}
                  
                  {/* 2. İçerik Overlay */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500 z-20" />

                  {/* 3. "İncele" Butonu */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30">
                    <span className="px-6 py-3 rounded-full bg-white text-black font-bold tracking-wide transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      Vaka Analizini İncele
                    </span>
                  </div>

                  {/* 4. Kategori Badge */}
                  <div className="absolute top-6 left-6 z-30">
                    <span className="px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/90 bg-black/30 backdrop-blur-md border border-white/10 rounded-full">
                      {project.category || "Genel"}
                    </span>
                  </div>
                </div>

                {/* Başlık ve Açıklama */}
                <div>
                  <div className="flex justify-between items-baseline mb-2">
                    <h2 className="text-2xl md:text-3xl font-bold text-white group-hover:text-ddo-accent transition-colors">
                      {project.title}
                    </h2>
                    <span className="text-gray-600 font-mono text-sm">{project.year}</span>
                  </div>
                  <p className="text-gray-400 line-clamp-2 leading-relaxed group-hover:text-gray-300 transition-colors">
                    {project.subtitle || project.description}
                  </p>
                </div>

              </Link>
            );
          })}
        </div>

        {/* --- ALT CTA --- */}
        <div className="mt-24 text-center border-t border-white/5 pt-16">
          <h3 className="text-2xl font-bold text-white mb-6">Sıradaki başarı hikayesi sizin olsun.</h3>
          <Link 
            href="/start" 
            className="inline-flex items-center px-8 py-4 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
          >
            Projenizi Başlatın
          </Link>
        </div>

      </div>
    </div>
  );
}