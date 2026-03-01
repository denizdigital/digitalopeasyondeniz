"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useAnimationFrame, useMotionValue } from 'framer-motion';
import { 
  ArrowRight, Chrome, Instagram, Facebook, ShoppingBag, 
  Code, Search, Zap, Globe, Database, PenTool, BarChart2, Server, Layers 
} from 'lucide-react';

import ServicesSlider from '@/components/ServicesSlider';
import FeaturedProjects from '@/components/FeaturedProjects';
import FlashlightSection from '@/components/FlashlightSection';

export default function Home() {
  const router = useRouter();
  const [isZooming, setIsZooming] = useState(false);
  const [isSpeeding, setIsSpeeding] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    router.prefetch('/start');
  }, [router]);

  const handleStart = () => {
    setIsNavigating(true);
    setIsZooming(true);
    setTimeout(() => {
      router.push('/start');
    }, 800);
  };

  const REEL_1 = [Chrome, Search, BarChart2, Zap, Server];
  const REEL_2 = [Instagram, Facebook, PenTool, Globe, Layers];
  const REEL_3 = [ShoppingBag, Code, Database, Layers, Chrome];

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col bg-[#050505]">
      
      <div className="hero-glow" />

      {/* --- HERO SECTION --- */}
      <section className="relative h-screen w-full flex flex-col items-center justify-center perspective-container overflow-hidden pt-10">
        
        {/* --- 3D SLOT MAKİNESİ --- */}
        <div 
          className="relative w-full max-w-4xl h-[300px] flex items-center justify-center mb-8 z-10 cursor-pointer" 
          style={{ perspective: '1200px' }}
          onMouseEnter={() => setIsSpeeding(true)}
          onMouseLeave={() => setIsSpeeding(false)}
          onMouseDown={() => setIsSpeeding(true)} 
          onMouseUp={() => setIsSpeeding(false)}
          onTouchStart={() => setIsSpeeding(true)}
          onTouchEnd={() => setIsSpeeding(false)}
        >
          <motion.div
            style={{ transformStyle: "preserve-3d" }}
            animate={isZooming ? { scale: 5, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="relative flex items-center justify-center gap-4 md:gap-12 scale-90 md:scale-100 will-change-transform"
          >
             <PhysicsSlotReel icons={REEL_1} baseSpeed={0.5} isSpeeding={isSpeeding} isNavigating={isNavigating} />
             <PhysicsSlotReel icons={REEL_2} baseSpeed={0.4} isSpeeding={isSpeeding} reverse isNavigating={isNavigating} />
             <PhysicsSlotReel icons={REEL_3} baseSpeed={0.6} isSpeeding={isSpeeding} isNavigating={isNavigating} />
             <div className="absolute inset-0 bg-white/5 blur-[40px] md:blur-[80px] -z-10 rounded-full pointer-events-none" />
          </motion.div>
        </div>

        {/* --- ALT METİN ALANI --- */}
        <motion.div 
           animate={isZooming ? { opacity: 0, y: 50 } : { opacity: 1, y: 0 }}
           transition={{ duration: 0.4 }}
           className="relative z-20 flex flex-col items-center text-center max-w-4xl mx-auto px-4"
        >
            <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none mb-6 drop-shadow-[0_0_40px_rgba(255,255,255,0.3)]">
              Dijitalin Çarklarını <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500">
                Çalıştır !
              </span>
            </h1>
            
            <p className="text-base md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
              İşletmenizi her dişlisi işleyen bir büyüme makinesine dönüştürüyoruz.
            </p>

            <button 
              onClick={handleStart}
              className="group relative px-12 py-5 bg-ddo-accent text-black font-black text-lg rounded-full overflow-hidden hover:scale-105 hover:shadow-[0_0_50px_rgba(45,212,191,0.6)] transition-all duration-300"
            >
              <span className="relative z-10 flex items-center gap-3">
                 HEMEN BAŞLA <ArrowRight className="group-hover:translate-x-1 transition-transform" strokeWidth={3} size={20} />
              </span>
              <div className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500 mix-blend-overlay" />
            </button>

        </motion.div>
      </section>

      {/* --- BEYAZ PATLAMA --- */}
      <AnimatePresence>
        {isZooming && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
            className="fixed inset-0 bg-white z-[9999] pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className="relative z-20 bg-[#050505]">
         
         {/* DÜZELTME: Gri kutu (wrapper) kaldırıldı, direkt bileşen çağrıldı */}
         <ServicesSlider />
         
         <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
            <FeaturedProjects />
         </div>
         
         <FlashlightSection />
      </div>
    </div>
  );
}

function PhysicsSlotReel({ icons, baseSpeed, isSpeeding, reverse = false, isNavigating }: { icons: any[], baseSpeed: number, isSpeeding: boolean, reverse?: boolean, isNavigating: boolean }) {
  const radius = 130; 
  const rotation = useMotionValue(0);
  const currentSpeed = useRef(baseSpeed);

  useAnimationFrame((t, delta) => {
    if (isNavigating) return;
    const targetSpeed = isSpeeding ? 8.0 : baseSpeed;
    currentSpeed.current = currentSpeed.current + (targetSpeed - currentSpeed.current) * 0.05;
    const direction = reverse ? 1 : -1;
    const safeDelta = Math.min(delta, 30);
    const newRotation = rotation.get() + (currentSpeed.current * (safeDelta / 16)) * direction;
    rotation.set(newRotation);
  });

  return (
    <div className="relative w-[140px] h-[260px]" style={{ perspective: '1000px' }}>
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[240px] rounded-full border-[3px] border-white/20 shadow-[0_0_10px_rgba(255,255,255,0.2)] -z-10 scale-x-[0.2] scale-y-[1.1]" />
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-full h-[240px] rounded-full border-[3px] border-white/20 shadow-[0_0_10px_rgba(255,255,255,0.2)] -z-10 scale-x-[0.2] scale-y-[1.1]" />
      <motion.div className="absolute inset-0 w-full h-full will-change-transform" style={{ transformStyle: 'preserve-3d', rotateX: rotation }}>
        {icons.map((Icon, index) => {
          const angle = (360 / icons.length) * index;
          return (
            <div key={index} className="absolute left-0 top-[50%] flex items-center justify-center w-[140px] h-[140px] bg-white/5 border border-white/10 shadow-[inset_0_0_10px_rgba(255,255,255,0.05)] rounded-xl" style={{ marginTop: -70, transform: `rotateX(${angle}deg) translateZ(${radius}px)`, backfaceVisibility: 'hidden' }}>
              <Icon size={70} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" strokeWidth={1.5} />
            </div>
          );
        })}
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505] z-10 pointer-events-none" />
    </div>
  );
}