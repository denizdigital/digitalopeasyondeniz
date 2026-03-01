"use client";

import Link from "next/link";
import { ArrowRight, LucideIcon } from "lucide-react";

interface ServiceCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color?: string;
}

export default function ServiceCard({ title, description, icon: Icon, href, color = "text-white" }: ServiceCardProps) {
  return (
    <Link 
      href={href} 
      className="group relative h-[500px] w-full overflow-hidden rounded-[2.5rem] bg-[#080808] border border-white/5 transition-all duration-500 hover:border-ddo-accent/50 block"
    >
      
      {/* İçerik Düzeni */}
      <div className="absolute inset-0 flex flex-col justify-between p-10 z-20">
        
        {/* Üst Kısım: İkon ve Başlık */}
        <div>
           {/* İkon Kutusu - Orijinal Tasarım */}
           <div className={`w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-white/[0.08] transition-all duration-500 ${color}`}>
              <Icon size={32} />
           </div>

           <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-[1.1] tracking-tight group-hover:text-ddo-accent transition-colors duration-300">
             {title}
           </h3>
           
           <p className="text-gray-400 text-lg leading-relaxed line-clamp-3 font-medium">
             {description}
           </p>
        </div>

        {/* Alt Kısım: Buton */}
        <div className="flex items-center gap-4">
           <span className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center bg-white/0 group-hover:bg-white group-hover:text-black transition-all duration-300">
             <ArrowRight size={20} className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
           </span>
           <span className="text-sm font-bold uppercase tracking-widest text-white/40 group-hover:text-white transition-colors">
             İncele
           </span>
        </div>
      </div>

      {/* Hover Arka Plan Efekti (Orijinal) */}
      <div className="absolute inset-0 bg-gradient-to-t from-ddo-accent/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      {/* Hafif Noise Efekti (Texture) */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('/noise.png')] pointer-events-none mix-blend-overlay" />
    </Link>
  );
}