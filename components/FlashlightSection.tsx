"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BrainCircuit, Workflow, Layers, Zap, 
  Fingerprint, ScanFace, GlobeLock, Cpu, 
  Network, Blocks, Binary, LineChart, 
  PieChart, Share2, Rocket, Key, 
  ShieldCheck, Smartphone, MonitorSmartphone, Server
} from "lucide-react";

export default function FlashlightSection() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  
  const [isHovering, setIsHovering] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [mounted, setMounted] = useState(false);

  // İkon listesi
  const iconList = useMemo(() => [
    BrainCircuit, Workflow, Layers, Zap, 
    Fingerprint, ScanFace, GlobeLock, Cpu, 
    Network, Blocks, Binary, LineChart, 
    PieChart, Share2, Rocket, Key, 
    ShieldCheck, Smartphone, MonitorSmartphone, Server
  ], []);

  // İkonları sabitleme
  const staticIcons = useMemo(() => {
    return [...Array(40)].map((_, i) => { // Sayıyı 50'den 40'a çektik (Mobil performans için)
      const Icon = iconList[i % iconList.length];
      const left = `${(i * 17) % 100}%`;
      const top = `${(i * 23) % 100}%`;
      const size = Math.random() > 0.7 ? 40 : (Math.random() > 0.4 ? 24 : 16);
      const opacity = Math.random() > 0.5 ? 0.6 : 0.2; // Opaklığı biraz düşürdük, daha gizemli olsun
      return { Icon, left, top, size, opacity, id: i };
    });
  }, [iconList]);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // --- HIZLI MOUSE TAKİBİ (RAF) ---
  const updatePosition = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    
    // Önceki kareyi iptal et (Gereksiz işlemi önler)
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      // CSS değişkenlerini güncelle
      containerRef.current.style.setProperty('--x', `${x}px`);
      containerRef.current.style.setProperty('--y', `${y}px`);
    });
      
    if (!isHovering) setIsHovering(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => updatePosition(e.clientX, e.clientY);
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    updatePosition(touch.clientX, touch.clientY);
  };

  const handleClick = () => {
    setIsClicked(true);
    setTimeout(() => {
      router.push("/start");
    }, 1000);
  };

  if (!mounted) return null;

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setIsHovering(false)}
      onTouchStart={(e) => updatePosition(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setIsHovering(false)}
      className="relative w-full py-40 md:py-56 bg-[#020202] overflow-hidden flex flex-col items-center justify-center border-t border-white/5 cursor-crosshair group select-none"
      // Başlangıç pozisyonu
      style={{ '--x': '50%', '--y': '50%' } as React.CSSProperties}
    >
      
      {/* --- KATMAN 1: İKONLAR (ALTA SABİT) --- */}
      {/* Bu katman hep var ama üzerindeki siyah perde (Overlay) yüzünden görünmüyor. */}
      <div className="absolute inset-0 z-0 pointer-events-none">
         {/* Hafif grid dokusu */}
         <div className="absolute inset-0 bg-[radial-gradient(#1a1a1a_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />

         <div className="w-full h-full relative">
            {staticIcons.map((item) => (
                <div 
                    key={item.id} 
                    className="absolute transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: item.left, top: item.top }}
                >
                    <item.Icon
                        size={item.size}
                        className="text-ddo-accent drop-shadow-[0_0_15px_rgba(45,212,191,0.6)]" 
                        style={{ opacity: item.opacity }}
                    />
                </div>
            ))}
         </div>
      </div>

      {/* --- KATMAN 2: SİYAH PERDE (OVERLAY) --- */}
      {/* İŞTE ÇÖZÜM BURADA: mask-image yerine background gradient kullanıyoruz. */}
      <div 
        className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-500"
        style={{
            // Eğer tıklandıysa veya hover yoksa tamamen siyah (#020202)
            // Hover varsa mouse noktasında şeffaf (%0), dışarıya doğru siyahlaşan bir gradient
            background: isClicked 
                ? `radial-gradient(circle at center, transparent 0%, transparent 100%)` // Tıklayınca perde kalkar (Patlama efekti için)
                : isHovering 
                    ? `radial-gradient(350px circle at var(--x) var(--y), transparent 0%, #020202 80%)` // Fener efekti
                    : `#020202`, // Tamamen kapalı
            willChange: 'background' // Tarayıcıya optimize etmesi için ipucu
        }}
      />

      {/* --- MOUSE İMLECİ (KURSÖR HALKASI) --- */}
      {isHovering && !isClicked && (
        <div
          className="absolute w-8 h-8 border-2 border-ddo-accent rounded-full pointer-events-none z-50 mix-blend-difference transition-opacity duration-200"
          style={{ 
            left: 'var(--x)', 
            top: 'var(--y)',
            transform: 'translate(-50%, -50%)',
            willChange: 'left, top'
          }}
        />
      )}

      {/* --- KATMAN 3: PATLAMA EFEKTLERİ --- */}
      {isClicked && (
        <>
            <motion.div
                initial={{ scale: 0, opacity: 0.8, borderWidth: "2px" }}
                animate={{ scale: 30, opacity: 0, borderWidth: "0px" }}
                transition={{ duration: 1.2, ease: "circOut" }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-ddo-accent bg-ddo-accent/20 z-20 pointer-events-none"
            />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }} // Daha belirgin bir flaş
                transition={{ duration: 0.8 }}
                className="absolute inset-0 bg-white z-50 pointer-events-none mix-blend-overlay"
            />
        </>
      )}

      {/* --- KATMAN 4: METİN VE BUTON --- */}
      <div className="relative z-30 text-center px-4 pointer-events-none">
        <motion.div 
            animate={isClicked ? { scale: 1.1, opacity: 0, filter: "blur(20px)" } : { scale: 1, opacity: 1, filter: "blur(0px)" }} 
            transition={{ duration: 0.6 }}
        >
            
            {/* BAŞLIK */}
            <h2 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 drop-shadow-2xl transition-colors duration-300 bg-gradient-to-b from-white via-gray-300 to-gray-600 bg-clip-text text-transparent">
              Nerede kaybediyorsun?
            </h2>
            
            {/* ALT BAŞLIK */}
            <p className="text-xl md:text-4xl text-ddo-accent font-black mb-12 tracking-widest uppercase drop-shadow-[0_0_30px_rgba(45,212,191,0.6)]">
              KÖR NOKTAYI GÖR !
            </p>

            <div className="pointer-events-auto inline-block">
                <button
                onClick={handleClick}
                className="group relative flex items-center gap-4 px-10 py-5 bg-white text-black font-bold text-lg rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 hover:shadow-[0_0_60px_rgba(255,255,255,0.5)]"
                >
                    <span className="relative z-10">ANALİZİ BAŞLAT</span>
                    <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center relative z-10 group-hover:rotate-45 transition-transform duration-300">
                        <Zap size={16} fill="currentColor" />
                    </div>
                    
                    <div className="absolute inset-0 bg-ddo-accent scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out" />
                </button>
            </div>

        </motion.div>
      </div>
      
      {!isHovering && !isClicked && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/30 text-xs uppercase tracking-[0.3em] animate-pulse pointer-events-none z-30">
            <span className="hidden md:block">Işığı açmak için gezin</span>
            <span className="md:hidden">Işığı açmak için dokun</span>
        </div>
      )}

    </section>
  );
}