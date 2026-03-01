import { getServiceBySlug, SERVICES } from '@/lib/data/services-data';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { 
  ArrowRight, Check, Search, Monitor, Instagram, Video, PenTool, ShoppingBag, Bot, Infinity,
  Info, Layers, BarChart, Zap, ChevronDown
} from 'lucide-react';

// --- İKON HARİTASI ---
const IconMap: any = {
  'search': Search,
  'monitor': Monitor,
  'instagram': Instagram,
  'video': Video,
  'pen-tool': PenTool,
  'shopping-bag': ShoppingBag,
  'bot': Bot,
  'infinity': Infinity,
};

export async function generateStaticParams() {
  return SERVICES.map((service) => ({
    slug: service.slug,
  }));
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return notFound();
  }

  const IconComponent = IconMap[service.icon] || Monitor;

  return (
    <div className="min-h-screen bg-[#020202] text-white font-sans selection:bg-[#2dd4bf] selection:text-black overflow-x-hidden">
      
      {/* --- GLOBAL AMBIENCE --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         {/* Izgara Arka Plan */}
         <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] opacity-20" />
         {/* Ana Glow */}
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[#2dd4bf]/10 blur-[150px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-32 pb-20">
        
        {/* --- 1. HERO BÖLÜMÜ --- */}
        <div className="relative text-center max-w-5xl mx-auto mb-32">
          
          {/* İkon Arkası Efekt */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-tr from-[#2dd4bf]/20 to-transparent blur-[80px] rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 mb-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-[0_0_50px_rgba(45,212,191,0.15)] ring-1 ring-[#2dd4bf]/20">
                  <IconComponent size={48} className="text-[#2dd4bf]" />
              </div>

              {/* DÜZELTME: "Premium Operasyon" kaldırıldı */}

              {/* DÜZELTME: Başlık kesilmemesi için pb-2 ve leading-tight eklendi */}
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-tight pb-2 text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-gray-500 drop-shadow-2xl">
                {service.title}
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-400 leading-relaxed max-w-3xl mx-auto font-light">
                {service.description}
              </p>
          </div>
        </div>

        {/* --- 2. HİZMET DETAYLARI --- */}
        <div className="mb-32">
          <div className="relative rounded-[3rem] border border-white/10 bg-[#080808]/80 backdrop-blur-md overflow-hidden p-8 md:p-16">
            
            {/* Dekoratif Işıklar */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#2dd4bf]/5 blur-[100px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row gap-16 relative z-10">
                {/* Sol: Başlık & Özet */}
                <div className="lg:w-1/3 space-y-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 text-white">
                        <Info size={32} />
                    </div>
                    <div>
                        <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
                            Kapsam & <br/> <span className="text-[#2dd4bf]">Strateji</span>
                        </h2>
                        <div className="h-1 w-24 bg-gradient-to-r from-[#2dd4bf] to-transparent rounded-full" />
                    </div>
                    <p className="text-gray-400 text-sm font-medium uppercase tracking-widest leading-loose">
                        Bu hizmet, standart bir çözüm değil; <br/> işletmeniz için özel olarak kurgulanmış bir büyüme protokolüdür.
                    </p>
                </div>

                {/* Sağ: Detaylı İçerik */}
                <div className="lg:w-2/3">
                    <div className="prose prose-invert prose-lg max-w-none text-gray-300 font-light leading-relaxed">
                        <p className="text-xl text-white font-medium mb-8 border-l-4 border-[#2dd4bf] pl-6">
                            {service.description}
                        </p>
                        <div className="space-y-6 text-lg">
                            <p>
                                İşletmenizin dijital varlığını bir üst seviyeye taşımak için veri odaklı analizler ve yaratıcı stratejileri birleştiriyoruz. 
                                Sadece "yapmış olmak" için değil, <strong>ölçülebilir sonuçlar</strong> üretmek için çalışıyoruz.
                            </p>
                            <p>
                                Sürecimiz, {service.details.problem.toLowerCase()} gibi tıkanıklıkları tespit ederek başlar ve 
                                {service.details.solution.toLowerCase()} ile sürdürülebilir bir sistem inşasıyla devam eder.
                            </p>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5 flex gap-4 mt-8">
                                <Zap className="text-[#2dd4bf] shrink-0" size={24} />
                                <p className="text-sm text-gray-400 m-0">
                                    Amacımız, markanızı sektörde takip edilen, otoriter ve kârlı bir yapıya kavuşturmaktır.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* --- 3. TESLİMAT PAKETİ --- */}
        <div className="mb-32">
          {/* DÜZELTME: Başlık yapısı değiştirildi, "01 Envanter" kaldırıldı */}
          <div className="mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">
                  Teslimat Paketi
              </h2>
              <p className="text-gray-400 text-lg font-light leading-relaxed border-l-2 border-[#2dd4bf]/50 pl-4">
                  Operasyon sonunda sahip olacağınız somut değerler ve sistemler.
              </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Sadece 6 Adet Gösterilir */}
            {service.details.deliverables.slice(0, 6).map((item: string, index: number) => (
              <div 
                key={index} 
                className="group relative p-8 rounded-[2rem] bg-[#0A0A0A] border border-white/5 hover:border-[#2dd4bf]/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#2dd4bf]/0 via-transparent to-[#2dd4bf]/0 group-hover:from-[#2dd4bf]/5 group-hover:to-transparent transition-all duration-500" />
                
                <div className="relative z-10 flex flex-col h-full justify-between gap-6">
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:bg-[#2dd4bf] group-hover:text-black group-hover:scale-110 transition-all duration-300 shadow-lg">
                        <Check size={20} strokeWidth={3} />
                    </div>
                    <span className="text-xl font-bold text-gray-300 group-hover:text-white leading-snug transition-colors">
                        {item}
                    </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- 4. OPERASYON AKIŞI --- */}
        <div className="mb-32">
            {/* DÜZELTME: "02. Yol Haritası" kaldırıldı */}
            <div className="mb-16 text-center md:text-left">
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter">Süreç Nasıl İşler?</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {service.details.process.map((step: any, i: number) => (
                <div key={i} className="relative group">
                    <div className="h-full p-8 rounded-[2rem] bg-gradient-to-b from-[#0F0F0F] to-[#050505] border border-white/5 hover:border-[#2dd4bf]/30 transition-all duration-500 flex flex-col">
                        <div className="flex justify-between items-start mb-8">
                            <span className="text-5xl font-black text-white/5 group-hover:text-[#2dd4bf]/20 transition-colors select-none">
                                0{i + 1}
                            </span>
                            <div className="w-10 h-10 rounded-full bg-[#2dd4bf]/10 flex items-center justify-center text-[#2dd4bf]">
                                {i === 0 ? <Search size={18}/> : i === 1 ? <Layers size={18}/> : i === 2 ? <Zap size={18}/> : <BarChart size={18}/>}
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-4 group-hover:text-[#2dd4bf] transition-colors">{step.title}</h3>
                        <p className="text-sm text-gray-400 leading-relaxed border-t border-white/5 pt-4 mt-auto">
                            {step.desc}
                        </p>
                    </div>
                </div>
                ))}
            </div>
        </div>

        {/* --- 5. SSS --- */}
        <div className="mb-32 max-w-4xl mx-auto">
          <div className="text-center mb-16">
              {/* DÜZELTME: "Şeffaflık" kaldırıldı */}
              <h2 className="text-4xl font-black text-white tracking-tight">Merak Edilenler</h2>
          </div>
          
          <div className="space-y-4">
            {/* Sadece 4 Adet Gösterilir */}
            {service.details.faq.slice(0, 4).map((faq: any, i: number) => (
              <details key={i} className="group p-1 rounded-3xl bg-transparent open:bg-white/[0.02] border border-transparent open:border-white/10 transition-all duration-300">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none select-none">
                  <div className="flex items-center gap-4">
                      <div className="text-[#2dd4bf]/50 font-mono text-sm">0{i+1}</div>
                      <span className="text-lg font-bold text-white group-hover:text-[#2dd4bf] transition-colors">
                        {faq.q}
                      </span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-open:bg-[#2dd4bf] group-open:text-black transition-all">
                      <ChevronDown size={16} className="group-open:rotate-180 transition-transform duration-300" />
                  </div>
                </summary>
                <div className="px-6 pb-8 pl-16">
                    <p className="text-gray-400 leading-relaxed text-base border-l-2 border-[#2dd4bf]/20 pl-6">
                        {faq.a}
                    </p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* --- 6. FINAL CTA --- */}
        <div className="relative rounded-[3rem] overflow-hidden bg-[#0A0A0A] border border-white/10 py-24 px-6 text-center group">
          
          {/* Hareketli Arka Plan */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.15),transparent_60%)] group-hover:scale-110 transition-transform duration-1000" />
          
          <div className="relative z-10 flex flex-col items-center">
              <h2 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter">
                  Hazır mısınız?
              </h2>
              <p className="text-xl text-gray-400 max-w-xl mx-auto mb-12">
                  Bu hizmet için kapasitemiz sınırlıdır. <br/> Projenizi analiz edip süreci başlatalım.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 w-full justify-center">
                  <Link 
                    href="/start" 
                    className="inline-flex items-center justify-center gap-3 px-12 py-6 bg-white text-black font-black text-xl rounded-full hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all duration-300"
                  >
                    <span>Projeyi Başlat</span>
                    <ArrowRight strokeWidth={3} size={20} />
                  </Link>
                  
                  <Link 
                    href="/projeler" 
                    className="inline-flex items-center justify-center gap-3 px-12 py-6 bg-transparent border border-white/20 text-white font-bold text-xl rounded-full hover:bg-white/5 transition-all"
                  >
                    <span>İşleri İncele</span>
                  </Link>
              </div>
          </div>
        </div>

      </div>
    </div>
  );
}