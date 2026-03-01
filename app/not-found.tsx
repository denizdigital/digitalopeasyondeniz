import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020202] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
       
       {/* Arka Plan Efekti */}
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-ddo-accent/5 blur-[100px] rounded-full pointer-events-none" />

       <div className="relative z-10 flex flex-col items-center">
         {/* Büyük 404 Yazısı */}
         <h1 className="text-9xl font-black text-white mb-2 tracking-tighter opacity-10 select-none">
           404
         </h1>
         
         <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
           Kaybolmuş Gibisiniz.
         </h2>
         
         <p className="text-gray-400 text-lg max-w-md mb-10 leading-relaxed">
           Aradığınız sayfa silinmiş, taşınmış veya hiç var olmamış olabilir. 
           Merkeze dönüp operasyona devam edelim.
         </p>

         <Link
           href="/"
           className="inline-flex items-center px-8 py-4 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]"
         >
           <ArrowLeft className="mr-2" size={20} /> Ana Sayfaya Dön
         </Link>
       </div>
       
    </div>
  );
}