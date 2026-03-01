"use client";

import { useState, MouseEvent } from "react";
import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from "framer-motion";
import { 
  ArrowRight, Search, MousePointerClick, Lightbulb, 
  Monitor, ShoppingBag, Video, Code, Clock, Calendar,
  Infinity, // DMO İkonu
  PenTool,
  Cpu
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// --- GÜNCELLENMİŞ HİKAYELER (DMO EKLİ VE SIRALI) ---
const STORIES = [
  {
    id: "dmo",
    trigger: {
      icon: Infinity,
      title: "Deniz Meta Operate",
      subtitle: "\"Reklam veriyoruz ama sistemimiz yok, ölçekleyemiyoruz.\"",
      color: "from-teal-400 to-cyan-500" // DDO Accent Renkleri
    },
    narrative: {
        title: "Kaostan → Dijital Dominasyona",
        steps: [
            { 
                time: "1. Hafta",
                title: "Teşhis & Altyapı", 
                desc: "İşletmenizin dijital röntgenini çekiyoruz. Pixel, CAPI ve Katalog yapısını 'sıfır hata' ile kurup veri akışını başlatıyoruz.",
                image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "2-3. Hafta",
                title: "Kreatif Test Laboratuvarı", 
                desc: "Hangi görsel satıyor? Hangi metin tıklatıyor? Binlerce varyasyonu test edip 'Kazanan Formülü' buluyoruz.",
                image: "https://images.unsplash.com/photo-1551434678-e076c2236034?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Sürekli",
                title: "Hiper-Ölçekleme (Scaling)", 
                desc: "Kazanan reklamı bulduğumuz an bütçeyi artırıyoruz. Karlılığı bozmadan ciroyu katlayarak pazar payını domine ediyoruz.",
                image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "social",
    trigger: {
      icon: Lightbulb,
      title: "Sosyal Medya",
      subtitle: "\"Takipçi var ama etkileşim ve ruh yok.\"",
      color: "from-pink-500 to-rose-400"
    },
    narrative: {
        title: "Sessizlikten → Marka Aşkına",
        steps: [
            { 
                time: "1. Hafta",
                title: "Konsept & Kimlik", 
                desc: "Sadece post atmak yetmez. Sayfanızın renk tonunu, konuşma dilini ve 'Grid' düzenini tasarlayıp size özel bir şablon oluşturuyoruz.",
                image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Aylık Düzen",
                title: "İçerik Takvimi & Üretim", 
                desc: "Ay başında tüm post ve story planını size sunuyoruz. Onayınızla birlikte Reels çekimleri ve grafik tasarımları profesyonelce hazırlanıyor.",
                image: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Sürekli",
                title: "Topluluk Yönetimi", 
                desc: "Yorumlara ve mesajlara marka dilinizle cevap veriyoruz. Takipçilerinizle bağ kurup onları sadık müşterilere dönüştürüyoruz.",
                image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "web",
    trigger: {
      icon: Code,
      title: "Web Yazılım UI/UX",
      subtitle: "\"Sitemiz çok eski, yavaş ve mobilde bozuk.\"",
      color: "from-indigo-500 to-blue-400"
    },
    narrative: {
        title: "Eski Vitrinden → Dijital Mağazaya",
        steps: [
            { 
                time: "1-2. Hafta",
                title: "UX/UI Tasarım (Prototip)", 
                desc: "Kodlamadan önce sitenin nasıl görüneceğini çiziyoruz. Kullanıcı deneyimini (UX) merkeze alarak modern ve şık bir arayüz tasarlıyoruz.",
                image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "3-4. Hafta",
                title: "Kodlama & Geliştirme", 
                desc: "Tasarımı yaşayan bir siteye dönüştürüyoruz. Next.js gibi modern teknolojilerle ışık hızında açılan, mobil uyumlu bir yapı kuruyoruz.",
                image: "https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "5. Hafta",
                title: "Test & Canlıya Geçiş", 
                desc: "Tüm formları, butonları ve linkleri test ediyoruz. SEO ayarlarını yapıp sitenizi yayına alıyor ve Google'a bildiriyoruz.",
                image: "https://images.unsplash.com/photo-1467232004564-3266e139755f?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "production",
    trigger: {
      icon: Video,
      title: "Video Prodüksiyon",
      subtitle: "\"Ürünlerimiz harika ama fotoğraflar amatör duruyor.\"",
      color: "from-red-500 to-orange-500"
    },
    narrative: {
        title: "Amatör Çekimden → Sinematik Kaliteye",
        steps: [
            { 
                time: "Hazırlık",
                title: "Moodboard & Senaryo", 
                desc: "Çekime gitmeden önce ne çekeceğimizi kare kare planlıyoruz. Işık, mekan, model ve aksesuar hazırlıklarını tamamlıyoruz.",
                image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Çekim Günü",
                title: "Set & Prodüksiyon", 
                desc: "Profesyonel ekipmanlarla (4K Kamera, Işık, Drone) ürününüzü veya mekanınızı en estetik açılardan kayıt altına alıyoruz.",
                image: "https://images.unsplash.com/photo-1533221319765-b9244243a3d5?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "1. Hafta",
                title: "Kurgu (Post-Production)", 
                desc: "Görüntüleri renk düzenlemesi (Color Grading), müzik ve efektlerle işleyip, sosyal medyada izlemeye doyulmaz hale getiriyoruz.",
                image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44c?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "branding",
    trigger: {
      icon: PenTool,
      title: "Kurumsal Kimlik",
      subtitle: "\"Herkes birbirine benziyor, biz nasıl ayrışacağız?\"",
      color: "from-orange-500 to-amber-500"
    },
    narrative: {
        title: "Logodan → Marka Efsanesine",
        steps: [
            { 
                time: "1. Hafta",
                title: "Atölye & Strateji", 
                desc: "Sizi rakiplerden ayıran 'DNA'yı buluyoruz. Hedef kitleniz kim? Markanız bir insan olsa nasıl konuşurdu? Bunları netleştiriyoruz.",
                image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "2-3. Hafta",
                title: "Görsel Dünya Tasarımı", 
                desc: "Logonuz, renk paletiniz, yazı karakteriniz ve kurumsal evraklarınız... Markanızın her mecrada tutarlı ve 'Premium' durması için tutarlı bir set tasarlıyoruz.",
                image: "https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Teslim",
                title: "Marka Kitapçığı", 
                desc: "Markanızı gelecekte kim yönetirse yönetsin bozamasın diye, kullanım kurallarını içeren 'Brand Book'u teslim ediyoruz.",
                image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "ecommerce",
    trigger: {
      icon: ShoppingBag,
      title: "E-Ticaret",
      subtitle: "\"Sepete ekliyorlar ama satın almadan kaçıyorlar.\"",
      color: "from-green-500 to-emerald-400"
    },
    narrative: {
        title: "Ziyaretçiden → Müdavim Müşteriye",
        steps: [
            { 
                time: "1. Hafta",
                title: "Altyapı & Huni Analizi", 
                desc: "Müşteri nerede takılıyor? Ödeme sayfası mı karışık? Shopify veya IdeaSoft altyapınızı satış odaklı (Conversion First) hale getiriyoruz.",
                image: "https://images.unsplash.com/photo-1556742049-0c29bc35193f?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "2. Hafta",
                title: "Otomasyon & E-Posta", 
                desc: "Sepeti terk edene otomatik mail, sipariş verene SMS gitmesini sağlıyoruz. Müşteriyi tekrar siteye çekecek kurguları (Retargeting) yapıyoruz.",
                image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Sürekli",
                title: "Ciro Artırma (CRO)", 
                desc: "Sepet ortalamasını artıracak 'Bunu da al' (Upsell) teklifleri ve kampanyalarla kârlılığınızı maksimize ediyoruz.",
                image: "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "ai",
    trigger: {
      icon: Cpu,
      title: "Yapay Zeka",
      subtitle: "\"İşler çok manuel, personelin zamanı verimsiz.\"",
      color: "from-teal-500 to-cyan-400"
    },
    narrative: {
        title: "Manuelden → Otopilota",
        steps: [
            { 
                time: "1. Hafta",
                title: "Süreç Analizi", 
                desc: "Şirketinizde hangi işler tekrar ediyor? Müşteri soruları, veri girişi veya raporlama... AI ile neleri çözebileceğimizi belirliyoruz.",
                image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "2. Hafta",
                title: "Bot Entegrasyonu", 
                desc: "Web sitenize veya WhatsApp hattınıza 7/24 çalışan, müşteriyi tanıyan ve satış yapabilen akıllı botları entegre ediyoruz.",
                image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "Teslim",
                title: "Verimlilik Raporu", 
                desc: "Sistem çalışmaya başladıktan sonra ne kadar zaman ve personel maliyeti tasarrufu sağladığınızı raporluyoruz.",
                image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  },
  {
    id: "seo",
    trigger: {
      icon: Search,
      title: "SEO & Ads",
      subtitle: "\"Google'da görünmüyoruz, organik trafik sıfır.\"",
      color: "from-yellow-500 to-amber-400"
    },
    narrative: {
        title: "Görünmezlikten → Otoriteye",
        steps: [
            { 
                time: "1. Hafta",
                title: "Site Check-Up (Audit)", 
                desc: "Sitenizin teknik sağlığını tarıyoruz. Açılış hızı, kırık linkler ve Google'ın sevmediği hataları tespit edip teknik temizlik yapıyoruz.",
                image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "1-3. Ay",
                title: "İçerik & Kelime Stratejisi", 
                desc: "Müşterinizin aradığı kelimeleri (Intent) belirliyoruz. Bu kelimelere özel, doyurucu ve SEO uyumlu blog/sayfa içerikleri üretiyoruz.",
                image: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&q=80&w=800"
            },
            { 
                time: "6. Ay ve Sonrası",
                title: "Zirveye Tırmanış", 
                desc: "Backlink çalışmaları ve düzenli içerik girişleriyle otoriteniz artıyor. Reklama para vermeden, bedava ve kaliteli trafik almaya başlıyorsunuz.",
                image: "https://images.unsplash.com/photo-1664575602276-acd073f104c1?auto=format&fit=crop&q=80&w=800"
            }
        ]
    }
  }
];

export default function ProcessPage() {
  const [activeStoryId, setActiveStoryId] = useState<string | null>(STORIES[0].id);
  const activeStory = STORIES.find(s => s.id === activeStoryId);

  // --- FOOTER IŞIK EFEKTİ ---
  let mouseX = useMotionValue(0);
  let mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    let { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div className="min-h-screen bg-[#020202] pt-32 pb-20 relative overflow-hidden font-sans">
      
      {/* Arka Plan */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1200px] bg-ddo-accent/5 blur-[150px] pointer-events-none opacity-20" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* --- HEADER --- */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tighter leading-tight">
            Dijital Yol Haritanız <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-ddo-accent to-white">
              Burada Başlıyor.
            </span>
          </h1>
          <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Hangi hizmete ihtiyacınız varsa seçin; süreçlerin ne kadar süreceğini, 
            hangi aşamalardan geçeceğini ve sonucunda ne kazanacağınızı şeffafça görün.
          </p>
        </div>

        {/* --- BÖLÜM 1: 8 HİZMET SEÇİCİ --- */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {STORIES.map((story) => {
            const isActive = activeStoryId === story.id;
            return (
              <button
                key={story.id}
                onClick={() => setActiveStoryId(story.id)}
                className={`relative text-left p-4 md:p-6 rounded-2xl border transition-all duration-300 group overflow-hidden flex flex-col h-full
                  ${isActive 
                    ? `bg-white/[0.08] border-white/20 shadow-2xl scale-[1.02] z-10` 
                    : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10 opacity-70 hover:opacity-100'
                  }`}
              >
                {isActive && (
                  <div className={`absolute inset-0 opacity-10 pointer-events-none bg-gradient-to-br ${story.trigger.color}`} />
                )}
                <div className="relative z-10">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl mb-4 flex items-center justify-center transition-all duration-300
                    ${isActive 
                        ? `bg-gradient-to-br ${story.trigger.color} text-white shadow-lg` 
                        : 'bg-white/5 text-gray-400 group-hover:text-white'}`}>
                    <story.trigger.icon size={20} />
                  </div>
                  <h3 className={`text-sm md:text-lg font-bold mb-2 leading-tight ${isActive ? 'text-white' : 'text-gray-300'}`}>
                    {story.trigger.title}
                  </h3>
                  <p className={`text-xs md:text-sm line-clamp-2 ${isActive ? 'text-gray-300' : 'text-gray-600'}`}>
                    {story.trigger.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* --- BÖLÜM 2: DİNAMİK HİKAYE AKIŞI --- */}
        <div className="min-h-[600px]">
          <AnimatePresence mode="wait">
            {activeStory && (
              <motion.div
                key={activeStory.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4 }}
              >
                  {/* Başlık Alanı */}
                  <div className="text-center mb-12">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-white/5 text-white mb-4 border border-white/10`}>
                        Süreç Akışı
                      </span>
                      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                        {activeStory.narrative.title}
                      </h2>
                  </div>

                  {/* 3 Adım (YENİ TASARIM) */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
                    
                    {/* Bağlantı Çizgisi */}
                    <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-white/10 to-transparent z-0 -translate-y-6" />

                    {activeStory.narrative.steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            className="relative z-10 flex flex-col h-full gap-4"
                        >
                            
                            {/* 1. ÜST: HİKAYE KARTI */}
                            <div className="flex-1 bg-[#0A0A0A] border border-white/10 rounded-3xl overflow-hidden group hover:border-ddo-accent/30 transition-colors duration-300 flex flex-col shadow-2xl">
                                {/* Görsel */}
                                <div className="relative h-56 w-full overflow-hidden">
                                    <Image 
                                        src={step.image} 
                                        alt={step.title}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
                                    {/* Adım Numarası */}
                                    <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white font-bold border border-white/20">
                                        {index + 1}
                                    </div>
                                </div>

                                {/* İçerik */}
                                <div className="p-6 md:p-8 flex-1">
                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-ddo-accent transition-colors">
                                        {step.title}
                                    </h3>
                                    <p className="text-gray-400 leading-relaxed text-sm md:text-base">
                                        {step.desc}
                                    </p>
                                </div>
                            </div>

                            {/* 2. ALT: ZAMAN KUTUSU */}
                            <div className="w-full bg-[#111] border border-white/10 rounded-2xl p-4 flex items-center justify-center gap-3 shadow-lg">
                                <Clock size={16} className="text-ddo-accent" />
                                <span className="text-white font-bold text-sm tracking-wide uppercase">
                                    {step.time}
                                </span>
                            </div>

                        </motion.div>
                    ))}
                  </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- FLASHLIGHT CTA --- */}
        <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            onMouseMove={handleMouseMove}
            className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-[#0A0A0A] px-8 py-20 md:px-20 text-center group mt-32"
        >
            <motion.div
                className="pointer-events-none absolute -inset-px rounded-[3rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                    background: useMotionTemplate`
                        radial-gradient(
                        600px circle at ${mouseX}px ${mouseY}px,
                        rgba(45, 212, 191, 0.10),
                        transparent 80%
                        )
                    `,
                }}
            />

            <div className="relative z-10 flex flex-col items-center">
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6 tracking-tighter leading-tight">
                    Bu süreci başlatmaya <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-ddo-accent to-white">
                        hazır mısınız?
                    </span>
                </h2>
                <p className="text-lg text-gray-400 max-w-xl mx-auto mb-10">
                  İşletmenizi sıradaki adıma taşımak için ihtiyacınız olan her şey hazır.
                </p>
                
                <Link 
                    href="/start" 
                    className="group/btn relative inline-flex items-center gap-3 px-10 py-5 bg-white text-black font-bold text-lg rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(45,212,191,0.4)]"
                >
                    <span className="relative z-10">Analizi Başlat</span>
                    <ArrowRight size={20} className="relative z-10 transition-transform group-hover/btn:translate-x-1" />
                    <div className="absolute inset-0 bg-ddo-accent scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out" />
                </Link>
            </div>
        </motion.div>

      </div>
    </div>
  );
}