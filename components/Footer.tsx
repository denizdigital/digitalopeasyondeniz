import Link from 'next/link';
import { Twitter, Instagram, Linkedin } from 'lucide-react';
import Logo from '@/components/Logo'; 

export default function Footer() {
  return (
    <footer className="bg-[#050505] border-t border-white/5 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Ana Izgara: 4 Eşit Sütun */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-16 items-start">
          
          {/* --- 1. SÜTUN: LOGO VE AÇIKLAMA --- */}
          <div className="flex flex-col items-start space-y-4">
            
            <Link href="/" className="inline-block relative">
              {/* DÜZELTME: 
                 1. w-64 (256px) yapıldı. (Önceki w-72 idi, bir tık küçüldü)
                 2. h-28 (112px) yapıldı. (Önceki h-24 idi, yükseklik arttı böylece kesilme olmaz)
                 3. -mt-6 ile hafif yukarı çekildi ki diğer başlıklarla hizalı dursun.
              */}
              <div className="w-64 h-28 overflow-hidden relative -mt-6">
                <Logo className="absolute top-1/2 left-0 -translate-y-1/2 w-full h-auto text-white hover:text-ddo-accent transition-colors duration-300" />
              </div>
            </Link>
            
            {/* Açıklama metni */}
            <div className="space-y-4 -mt-2">
                <p className="text-gray-500 text-sm leading-relaxed">
                İşletmeler için uçtan uca dijital operasyon kurulumu ve yönetim sistemi.
                </p>
                <div className="text-white font-medium text-sm border-l-2 border-ddo-accent pl-3">
                İstanbul, TR
                </div>
            </div>
          </div>

          {/* --- 2. SÜTUN: KURUMSAL --- */}
          <div className="flex flex-col space-y-6 lg:pt-2 lg:pl-8"> 
            <h4 className="text-white font-bold text-lg tracking-tight">Kurumsal</h4>
            <ul className="space-y-3 text-sm text-gray-500 font-medium">
              <li><Link href="/" className="hover:text-ddo-accent transition-colors block py-1">Ana Sayfa</Link></li>
              <li><Link href="/dmo" className="hover:text-ddo-accent transition-colors block py-1">DMO (Meta Partner)</Link></li>
              <li><Link href="/iletisim" className="hover:text-ddo-accent transition-colors block py-1">İletişim</Link></li>
            </ul>
          </div>

          {/* --- 3. SÜTUN: SİSTEM --- */}
          <div className="flex flex-col space-y-6 lg:pt-2">
            <h4 className="text-white font-bold text-lg tracking-tight">Sistem</h4>
            <ul className="space-y-3 text-sm text-gray-500 font-medium">
              <li><Link href="/surec" className="hover:text-ddo-accent transition-colors block py-1">Nasıl Çalışır?</Link></li>
              <li><Link href="/hizmetler" className="hover:text-ddo-accent transition-colors block py-1">Tüm Hizmetler</Link></li>
              <li><Link href="/projeler" className="hover:text-ddo-accent transition-colors block py-1">Örnek Projeler</Link></li>
            </ul>
          </div>

          {/* --- 4. SÜTUN: TAKİP ET --- */}
          <div className="flex flex-col space-y-6 lg:pt-2">
            <h4 className="text-white font-bold text-lg tracking-tight">Takip Et</h4>
            <ul className="space-y-3 text-sm text-gray-500 font-medium">
              <li>
                <a href="#" className="flex items-center gap-3 hover:text-white transition-colors group py-1">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-ddo-accent group-hover:text-black transition-all">
                      <Instagram size={18} />
                  </div>
                  Instagram
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-3 hover:text-white transition-colors group py-1">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-ddo-accent group-hover:text-black transition-all">
                      <Linkedin size={18} />
                  </div>
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-3 hover:text-white transition-colors group py-1">
                   <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-ddo-accent group-hover:text-black transition-all">
                      <Twitter size={18} />
                  </div>
                  Twitter (X)
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* --- ALT BAR --- */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-600 font-medium">
            © 2026 Deniz Digital Operate. Tüm hakları saklıdır.
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-xs text-gray-600 hover:text-white transition-colors">Gizlilik Politikası</Link>
            <Link href="#" className="text-xs text-gray-600 hover:text-white transition-colors">Kullanım Şartları</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}