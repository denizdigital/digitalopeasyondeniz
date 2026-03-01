"use client";

import { useEffect, useState, MouseEvent } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, User, TrendingUp, CheckCircle2, AlertTriangle, ArrowRight, ExternalLink } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, Variants } from 'framer-motion';
import { PROJECTS as STATIC_PROJECTS } from '@/lib/data/projects-data';

// GÜVENLİK: URL Validasyonu (XSS Önleme)
const getSafeUrl = (url: string | undefined) => {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) {
    return url;
  }
  return undefined;
};

export default function ProjectDetail() {
  const params = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // --- MOUSE EFEKTİ ---
  let mouseX = useMotionValue(0);
  let mouseY = useMotionValue(0);

  let background = useMotionTemplate`
    radial-gradient(
      650px circle at ${mouseX}px ${mouseY}px,
      rgba(45, 212, 191, 0.15),
      transparent 80%
    )
  `;

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    let { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  // --- VERİ ÇEKME ---
  useEffect(() => {
    if (!params?.slug) return;
    const slug = params.slug as string;

    try {
        const localData = localStorage.getItem("ddo_projects");
        const localProjects = localData ? JSON.parse(localData) : [];
        
        const foundProject = localProjects.find((p: any) => p.slug === slug) || 
                             STATIC_PROJECTS.find((p: any) => p.slug === slug);

        setProject(foundProject);
    } catch (e) {
        console.error("Proje yüklenirken hata oluştu", e);
    } finally {
        setLoading(false);
    }
  }, [params]);

  // Animasyon Varyantları (Tip hatası düzeltildi)
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };
  
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  if (loading) return <div className="min-h-screen bg-[#020202] flex items-center justify-center text-white">Yükleniyor...</div>;
  
  if (!project) return (
    <div className="min-h-screen bg-[#020202] flex flex-col items-center justify-center text-white gap-4">
        <h1 className="text-4xl font-bold text-red-600">Proje Bulunamadı</h1>
        <Link href="/projeler" className="text-gray-400 hover:text-white underline">Geri Dön</Link>
    </div>
  );

  const results = project.results || [];
  const gallery = project.gallery || (project.images ? project.images : []);
  const services = project.services || (project.tags ? project.tags : []); 
  
  const safeVideoUrl = getSafeUrl(project.videoUrl);
  const safeExternalLink = getSafeUrl(project.link);

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-[#020202] pt-32 pb-20 relative overflow-hidden font-sans"
    >
      
      {/* Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-ddo-accent/5 blur-[150px] pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* --- GERİ DÖN --- */}
        <motion.div variants={itemVariants}>
            <Link href="/projeler" className="inline-flex items-center text-gray-500 hover:text-white mb-10 transition-colors group">
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Tüm Projelere Dön
            </Link>
        </motion.div>

        {/* --- HEADER --- */}
        <motion.div variants={itemVariants} className="text-center max-w-4xl mx-auto mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-white/5 border border-white/10 text-ddo-accent font-mono text-sm tracking-widest uppercase mb-6 backdrop-blur-sm">
            {project.category}
          </span>
          <h1 className="text-4xl md:text-7xl font-bold text-white mb-6 leading-tight tracking-tighter">
            {project.title}
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            {project.description}
          </p>
        </motion.div>

        {/* --- 1. VİDEO ALANI --- */}
        {safeVideoUrl && (
            <motion.div variants={itemVariants} className="w-full aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black relative group mb-24 shadow-[0_0_100px_-30px_rgba(45,212,191,0.2)]">
            <video 
                src={safeVideoUrl} 
                controls 
                className="w-full h-full object-cover"
                poster={getSafeUrl(gallery[0])}
            >
                Tarayıcınız video etiketini desteklemiyor.
            </video>
            </motion.div>
        )}

        {/* --- 2. SONUÇLAR (METRİKLER) --- */}
        {results.length > 0 && (
          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-32">
            {results.map((stat: any, i: number) => (
              <div key={i} className="relative p-6 md:p-10 rounded-3xl bg-white/[0.02] border border-white/5 text-center group hover:bg-white/[0.05] hover:border-ddo-accent/30 transition-all duration-300 overflow-hidden backdrop-blur-md">
                <div className="absolute inset-0 bg-ddo-accent/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className="text-4xl md:text-6xl font-black text-white mb-2 group-hover:text-ddo-accent transition-colors tracking-tight">
                      <span className="text-ddo-accent text-3xl mr-1">{stat.prefix}</span>{stat.value}
                  </div>
                  <div className="text-gray-500 text-sm font-bold uppercase tracking-widest">
                      {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* --- 3. HİKAYE - PROBLEM - ÇÖZÜM --- */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-32">
          
          <div className="lg:col-span-2 space-y-12">
            
            {/* Sorun (Challenge) */}
            {project.challenge && (
              <div className="p-10 rounded-3xl bg-[#0A0A0A] border border-red-500/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[80px] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
                <h3 className="flex items-center gap-4 text-2xl font-bold text-white mb-6 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20">
                      <AlertTriangle size={24} />
                  </div>
                  Sorun (Challenge)
                </h3>
                <p className="text-gray-400 text-lg leading-relaxed relative z-10">
                  {project.challenge}
                </p>
              </div>
            )}

            {/* Çözüm */}
            {project.solution && (
              <div className="p-10 rounded-3xl bg-[#0A0A0A] border border-ddo-accent/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ddo-accent/10 blur-[80px] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
                <h3 className="flex items-center gap-4 text-2xl font-bold text-white mb-6 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-ddo-accent/10 flex items-center justify-center text-ddo-accent border border-ddo-accent/20">
                      <CheckCircle2 size={24} />
                  </div>
                  Çözüm
                </h3>
                <p className="text-gray-300 font-medium text-lg leading-relaxed relative z-10">
                  {project.solution}
                </p>
              </div>
            )}

          </div>

          {/* Sağ: Proje Künyesi */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-8 backdrop-blur-md">
              {project.client && (
                <div>
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-bold mb-3 uppercase tracking-widest">
                    <User size={14} /> Müşteri
                  </div>
                  <div className="text-white font-bold text-xl tracking-tight">{project.client}</div>
                </div>
              )}
              
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-xs font-bold mb-3 uppercase tracking-widest">
                  <Calendar size={14} /> Yıl
                </div>
                <div className="text-white font-bold text-xl tracking-tight">{project.year}</div>
              </div>

              {services.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 text-gray-500 text-xs font-bold mb-4 uppercase tracking-widest">
                      <TrendingUp size={14} /> Hizmetler
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(services) && services.map((s: string, i: number) => (
                        <span key={i} className="px-4 py-2 bg-white/5 rounded-lg border border-white/5 text-sm text-gray-300 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                </div>
              )}

              {safeExternalLink && (
                 <div className="pt-4 border-t border-white/10">
                    <a 
                      href={safeExternalLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center justify-between w-full px-4 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors"
                    >
                        Canlı Site <ExternalLink size={16} />
                    </a>
                 </div>
              )}
            </div>
          </div>

        </motion.div>

        {/* --- 4. GALERİ --- */}
        {gallery.length > 0 && (
          <motion.div variants={itemVariants} className="mb-32">
            <h2 className="text-3xl font-bold text-white mb-12 text-center tracking-tight">Proje Galerisi</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {gallery.map((image: string, index: number) => {
                const safeImg = getSafeUrl(image);
                if (!safeImg) return null;

                return (
                  <div 
                    key={index} 
                    className="relative aspect-[4/5] md:aspect-square rounded-3xl overflow-hidden border border-white/5 group shadow-2xl"
                  >
                    <img 
                      src={safeImg} 
                      alt={`${project.title} - ${index + 1}`} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* --- ALT CTA --- */}
        <motion.div 
            variants={itemVariants}
            onMouseMove={handleMouseMove}
            className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-[#0A0A0A] px-8 py-24 md:px-20 text-center group"
        >
            <motion.div
                className="pointer-events-none absolute -inset-px rounded-[3rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background }}
            />

            <div className="relative z-10 flex flex-col items-center">
                <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tighter leading-[1.1] drop-shadow-xl">
                    Sıradaki başarı hikayesi <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-ddo-accent to-white">
                        sizinki olsun.
                    </span>
                </h2>
                
                <Link 
                    href="/start" 
                    className="group/btn relative inline-flex items-center gap-4 px-12 py-6 bg-white text-black font-bold text-xl rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(45,212,191,0.4)]"
                >
                    <span className="relative z-10">Analizi Başlat</span>
                    <ArrowRight className="relative z-10 transition-transform group-hover/btn:translate-x-2" />
                    
                    <div className="absolute inset-0 bg-ddo-accent scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out" />
                </Link>
            </div>
        </motion.div>

      </div>
    </motion.div>
  );
}