"use client";

import { motion } from "framer-motion";
import { Mail, MapPin, Phone, ArrowRight, Instagram, Linkedin, Twitter, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#020202] pt-32 pb-20 relative overflow-hidden font-sans flex items-center">
      
      {/* Arka Plan Işıkları */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-ddo-accent/10 blur-[150px] pointer-events-none opacity-40" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 blur-[150px] pointer-events-none opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          
          {/* --- SOL TARAF (İLETİŞİM BLOKLARI) --- */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col h-full justify-center"
          >
            {/* Başlık Alanı - "Bize Ulaşın" etiketi kaldırıldı */}
            <div className="mb-10">
                <h1 className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tighter leading-[1.1]">
                Fikirden <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-ddo-accent to-white">
                    Gerçeğe.
                </span>
                </h1>
                <p className="text-lg text-gray-400 leading-relaxed max-w-lg">
                Markanızı büyütmek için bir mesaj uzağınızdayız. 
                </p>
            </div>

            {/* --- İLETİŞİM GRID YAPISI --- */}
            <div className="space-y-4">
                
                {/* 1. WHATSAPP (EN ÖNEMLİ - DEV KART) */}
                <a 
                    href="https://wa.me/905551234567" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group relative flex items-center justify-between w-full p-6 rounded-3xl bg-[#25D366]/10 border border-[#25D366]/20 hover:bg-[#25D366]/20 transition-all duration-300 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[#25D366]/5 blur-xl group-hover:blur-2xl transition-all" />
                    
                    <div className="relative z-10 flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-[#25D366] flex items-center justify-center text-black shadow-[0_0_30px_rgba(37,211,102,0.4)] group-hover:scale-110 transition-transform">
                            <Phone size={32} fill="currentColor" />
                        </div>
                        <div>
                            <div className="text-[#25D366] text-xs font-black uppercase tracking-widest mb-1">Hızlı İletişim</div>
                            <div className="text-white text-2xl font-bold tracking-tight">WhatsApp Hattı</div>
                            <div className="text-[#25D366]/80 text-sm mt-1 font-medium">7/24 Aktif • +90 555 123 45 67</div>
                        </div>
                    </div>
                    
                    <div className="relative z-10 w-10 h-10 rounded-full border border-[#25D366]/30 flex items-center justify-center text-[#25D366] group-hover:bg-[#25D366] group-hover:text-black transition-all">
                        <ArrowRight size={20} className="-rotate-45 group-hover:rotate-0 transition-transform" />
                    </div>
                </a>

                {/* 2. MAİL & MERKEZ (YAN YANA KARTLAR) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Mail Kartı */}
                    <a href="mailto:hello@sistem.agency" className="group p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-ddo-accent/30 hover:bg-white/[0.05] transition-all">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-4 group-hover:bg-ddo-accent group-hover:text-black transition-colors">
                            <Mail size={20} />
                        </div>
                        <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">E-Posta</div>
                        <div className="text-white font-bold truncate">hello@sistem.agency</div>
                    </a>

                    {/* Merkez Kartı */}
                    <div className="group p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-ddo-accent/30 hover:bg-white/[0.05] transition-all cursor-default">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-4 group-hover:bg-ddo-accent group-hover:text-black transition-colors">
                            <MapPin size={20} />
                        </div>
                        <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Merkez</div>
                        <div className="text-white font-bold truncate">İstanbul</div>
                    </div>

                </div>

            </div>

            {/* SOSYAL MEDYA KARTLARI */}
            <div className="mt-8 pt-8 border-t border-white/5">
               <span className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-4">Sosyal Medya</span>
               <div className="grid grid-cols-3 gap-4">
                   <SocialCard icon={Instagram} label="Instagram" href="#" />
                   <SocialCard icon={Linkedin} label="Linkedin" href="#" />
                   <SocialCard icon={Twitter} label="Twitter" href="#" />
               </div>
            </div>

          </motion.div>

          {/* --- SAĞ TARAF (CTA KARTI) --- */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-full flex flex-col justify-center"
          >
            {/* Kart */}
            <div className="relative overflow-hidden rounded-[3rem] bg-[#0A0A0A] border border-white/10 p-10 md:p-16 text-center group hover:border-ddo-accent/30 transition-colors duration-500 flex flex-col justify-center min-h-[600px]">
                
                {/* Arka Plan Efekti */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.08),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 bg-ddo-accent/10 rounded-3xl flex items-center justify-center text-ddo-accent mb-10 border border-ddo-accent/20 shadow-[0_0_40px_rgba(45,212,191,0.15)] group-hover:scale-110 transition-transform duration-300">
                        <MessageCircle size={48} />
                    </div>

                    <h3 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">
                        Projenizi Başlatın
                    </h3>
                    
                    <p className="text-gray-400 text-lg mb-12 leading-relaxed max-w-sm mx-auto">
                        Uzun formlarla vakit kaybetmeyin. <br/>
                        Hızlı analiz testimizi çözün, projenizin ihtiyaçlarını <strong className="text-white">saniyeler içinde</strong> belirleyelim.
                    </p>

                    <Link 
                        href="/start" 
                        className="group/btn relative w-full inline-flex items-center justify-center gap-4 px-8 py-6 bg-white text-black font-black text-xl rounded-2xl overflow-hidden transition-all hover:scale-[1.02] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)]"
                    >
                        <span className="relative z-10">ANALİZE BAŞLA</span>
                        <ArrowRight size={24} className="relative z-10 transition-transform group-hover/btn:translate-x-1" strokeWidth={3} />
                        <div className="absolute inset-0 bg-ddo-accent scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out" />
                    </Link>

                    <p className="mt-8 text-xs text-gray-600 font-bold uppercase tracking-widest">
                        * Kayıt gerekmez. Ücretsizdir.
                    </p>
                </div>
            </div>

          </motion.div>

        </div>

      </div>
    </div>
  );
}

// --- YARDIMCI BİLEŞENLER ---

function SocialCard({ icon: Icon, label, href }: { icon: any, label: string, href: string }) {
    return (
        <a 
            href={href} 
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-ddo-accent/30 hover:-translate-y-1 transition-all group"
        >
            <div className="text-gray-400 group-hover:text-white transition-colors">
                <Icon size={24} />
            </div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider group-hover:text-ddo-accent transition-colors">
                {label}
            </span>
        </a>
    );
}