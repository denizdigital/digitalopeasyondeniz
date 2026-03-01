"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface ProjectDetailContentProps {
  initialProject: any; // Sunucudan gelen veri (varsa)
  slug: string;        // URL'deki slug
}

export default function ProjectDetailContent({ initialProject, slug }: ProjectDetailContentProps) {
  const [project, setProject] = useState<any>(initialProject);
  const [loading, setLoading] = useState(!initialProject); // Eğer sunucudan veri geldiyse yüklemeye gerek yok

  useEffect(() => {
    // Eğer sunucudan veri geldiyse başka işleme gerek yok
    if (initialProject) return;

    // Sunucuda yoksa, Tarayıcı Hafızasına (LocalStorage) bak
    const localData = localStorage.getItem("ddo_projects");
    if (localData) {
      const localProjects = JSON.parse(localData);
      const found = localProjects.find((p: any) => p.slug === slug);
      if (found) {
        setProject(found);
      }
    }
    setLoading(false);
  }, [initialProject, slug]);

  // YÜKLENİYOR
  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white">Yükleniyor...</div>;
  }

  // BULUNAMADI (404)
  if (!project) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white gap-4">
        <h1 className="text-4xl font-bold text-red-500">Proje Bulunamadı</h1>
        <p className="text-gray-400">Bu proje ne sunucuda ne de yerel kayıtlarda mevcut.</p>
        <Link href="/projeler" className="px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200">
          Geri Dön
        </Link>
      </div>
    );
  }

  // GÖRSELLERİ AYARLA
  const displayImages = project.images && project.images.length > 0 
      ? project.images 
      : (project.image ? [project.image] : []);

  // --- İÇERİK RENDERING ---
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pt-24 pb-20">
      
      {/* Arka Plan */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-ddo-accent/10 to-transparent blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Navigasyon */}
        <Link href="/projeler" className="inline-flex items-center gap-2 text-gray-500 hover:text-white mb-10 transition-colors">
            <ArrowLeft size={18} /> Tüm Projeler
        </Link>

        {/* Başlık Alanı */}
        <div className="mb-16">
            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                <span className="text-ddo-accent font-bold uppercase tracking-widest bg-ddo-accent/10 px-3 py-1 rounded">{project.category}</span>
                <span className="w-1 h-1 bg-gray-600 rounded-full" />
                <span className="text-gray-400 font-mono">{project.year}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">{project.title}</h1>
            <p className="text-xl text-gray-300 max-w-3xl leading-relaxed">{project.subtitle || project.description}</p>
            
            {/* Etiketler */}
            {project.tags && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-8">
                    {project.tags.map((tag: string, i: number) => (
                        <span key={i} className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-gray-300">
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Canlı Link */}
            {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-8 px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">
                    Projeyi İncele <ExternalLink size={18} />
                </a>
            )}
        </div>

        {/* --- VİDEO ALANI --- */}
        {project.video && (
            <div className="mb-16 rounded-3xl overflow-hidden border border-white/10 bg-black aspect-video relative group shadow-2xl">
                <video src={project.video} controls className="w-full h-full object-cover" />
            </div>
        )}

        {/* --- GALERİ ALANI (3 Slot) --- */}
        {displayImages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              {displayImages.map((img: string, idx: number) => (
                  <div key={idx} className={`relative rounded-2xl overflow-hidden border border-white/10 bg-[#0A0A0A] group ${
                      displayImages.length === 1 || (displayImages.length === 3 && idx === 0) ? "md:col-span-2 aspect-video" : "aspect-[4/3]"
                  }`}>
                      <img src={img} alt={`${project.title} - ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
              ))}
          </div>
        )}

        {/* Detaylı Açıklama */}
        <div className="max-w-4xl mx-auto border-t border-white/10 pt-16">
            <h3 className="text-2xl font-bold mb-6 text-white">Proje Detayları</h3>
            <div className="prose prose-invert prose-lg text-gray-400 leading-relaxed whitespace-pre-wrap">
                {project.description}
            </div>
        </div>

      </div>
    </div>
  );
}