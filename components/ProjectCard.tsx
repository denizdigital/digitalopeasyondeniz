import Link from 'next/link';

interface ProjectCardProps {
  title: string;
  category: string;
  imageGradient: string; // Resim yerine şimdilik renk geçişi kullanacağız
  size?: 'large' | 'normal';
  href?: string;
}

export default function ProjectCard({ title, category, imageGradient, size = 'normal', href = '/projeler' }: ProjectCardProps) {
  return (
    <Link 
      href={href}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 ${
        size === 'large' ? 'md:col-span-2 md:row-span-2 min-h-[400px]' : 'min-h-[280px]'
      }`}
    >
      {/* 1. Arka Plan (Görsel veya Gradient) */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br ${imageGradient} opacity-60 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-80`} 
      />
      
      {/* 2. Karartma Katmanı (Yazı okunsun diye) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />

      {/* 3. İçerik */}
      <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full transform transition-transform duration-500 translate-y-2 group-hover:translate-y-0">
        
        {/* Kategori Etiketi */}
        <span className="inline-block px-3 py-1 mb-3 text-xs font-medium tracking-wider text-white uppercase bg-white/10 backdrop-blur-md rounded-full border border-white/5">
          {category}
        </span>

        {/* Başlık */}
        <h3 className={`font-bold text-white leading-tight mb-1 group-hover:text-ddo-accent transition-colors ${
          size === 'large' ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'
        }`}>
          {title}
        </h3>

        {/* 'İncele' Yazısı (Hover'da çıkar) */}
        <div className="overflow-hidden h-0 group-hover:h-6 transition-all duration-300 mt-2">
           <span className="text-sm text-gray-400 flex items-center gap-2">
             Projeyi İncele <span className="text-lg">→</span>
           </span>
        </div>
      </div>
    </Link>
  );
}