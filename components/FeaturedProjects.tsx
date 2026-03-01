"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FeaturedProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 1. GLOBAL AYAR KONTROLÜ
    const storedSettings = localStorage.getItem("ddo_settings");
    if (storedSettings) {
      const settings = JSON.parse(storedSettings);
      if (settings.showFeaturedSection === false) {
        setIsVisible(false);
      }
    }

    // 2. PROJELERİ ÇEK
    const storedProjects = localStorage.getItem("ddo_projects");
    if (storedProjects) {
      const allProjects = JSON.parse(storedProjects);
      // Sadece "isFeatured" (Seçilmiş İş) olanları al
      const featured = allProjects.filter((p: any) => p.isFeatured === true);
      setProjects(featured);
    }
    
    setIsLoaded(true);
  }, []);

  // Yüklenene kadar veya kapalıysa/boşsa gösterme
  if (!isLoaded) return null; 
  if (!isVisible) return null;
  if (projects.length === 0) return null;

  return (
    <section className="py-24 border-t border-white/5 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Bölüm Başlığı */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">
              Seçilmiş İşler
            </h2>
            <p className="text-gray-400 text-lg max-w-xl">
              Markalar için yarattığımız dijital dönüşüm hikayeleri ve ölçülebilir sonuçlar.
            </p>
          </div>
          
          <Link href="/projeler" className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 text-white hover:bg-white hover:text-black transition-all group">
            Tüm Projeler
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* --- DİNAMİK BENTO GRID --- */}
        {/* Eğer 1 proje varsa tam ekran, 2 varsa yarı yarıya, 3 ve fazlası varsa Bento düzeni */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${projects.length === 1 ? 'h-[500px]' : 'auto-rows-[350px]'}`}>
          
          {projects.map((project, index) => {
            // İlk proje (index 0) sol tarafta büyük yer kaplar
            // (Eğer toplam proje sayısı 3 veya fazlaysa bu kural geçerli olsun)
            const isFirst = index === 0;
            const gridClass = isFirst && projects.length >= 3 
              ? "md:col-span-2 md:row-span-2" // Büyük Kart
              : "md:col-span-1";             // Küçük Kart

            return (
              <Link 
                key={project.id} 
                href={`/projeler/${project.slug}`}
                className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0A0A] ${gridClass}`}
              >
                {/* Arka Plan Resmi */}
                <div className="absolute inset-0">
                  <img 
                    src={project.gallery && project.gallery.length > 0 ? project.gallery[0] : "https://via.placeholder.com/800x600"} 
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-60 group-hover:opacity-80"
                  />
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                </div>

                {/* İçerik */}
                <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col items-start justify-end h-full">
                  <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-ddo-accent mb-3 border border-white/5">
                    {project.category}
                  </span>
                  <h3 className={`font-bold text-white mb-1 ${isFirst && projects.length >= 3 ? 'text-3xl' : 'text-xl'}`}>
                    {project.title}
                  </h3>
                  {/* Sadece büyük kartta açıklama gösterelim */}
                  {isFirst && projects.length >= 3 && (
                     <p className="text-gray-300 line-clamp-2 text-sm mt-2 max-w-md hidden md:block">
                        {project.description}
                     </p>
                  )}
                </div>
              </Link>
            );
          })}

        </div>

        {/* Mobil Buton */}
        <div className="mt-8 md:hidden">
           <Link href="/projeler" className="flex w-full items-center justify-center gap-2 px-6 py-4 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-colors">
            Tüm Projeleri Gör →
          </Link>
        </div>

      </div>
    </section>
  );
}