"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2, Zap, BarChart2, ArrowLeft } from 'lucide-react'; 
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// --- DETAYLI ANALİZ SORULARI ---
const QUESTIONS = [
  {
    id: 1,
    type: 'select',
    question: "Son 30 günde Meta reklamından kaç “gerçek talep” geldi?",
    options: ["0", "1–3", "4–10", "11–25", "25+", "Bilmiyorum"]
  },
  {
    id: 2,
    type: 'select',
    question: "Reklamdan gelenlerin kaç tanesi “sadece merak/fiyat sorusu”ydu?",
    options: ["%0–20", "%21–40", "%41–60", "%61–80", "%81–100", "Bilmiyorum"]
  },
  {
    id: 3,
    type: 'select',
    question: "Reklamdan gelenler en çok nerede kopuyor?",
    options: ["İlk mesajdan sonra", "Fiyatı duyunca", "Detay–kanıt isteyince", "Ödeme aşamasında", "Teslimat–sonrasında", "Bilmiyorum"]
  },
  {
    id: 4,
    type: 'select',
    question: "Sosyal medyada profiline giren biri son 9 içerikten sonra hangi hisle çıkıyor?",
    options: ["Güvenilir ve net", "İyi ama karışık", "Güzel görünüyor ama inandırmıyor", "Ne yaptığı belli değil", "Bilmiyorum–ölçmedim"]
  },
  {
    id: 5,
    type: 'select',
    question: "Son 30 günde Google’dan seni bulup arayan/yazan kaç kişi oldu?",
    options: ["0", "1–3", "4–10", "11–25", "25+", "Bilmiyorum"]
  },
  {
    id: 6,
    type: 'select',
    question: "Siteni ilk kez görenin 10 saniyede anlayamadığı şey hangisi?",
    options: ["Ne sattığın–ne hizmet verdiğin", "Kimler için uygun olduğun", "Neden sana güvenmesi gerektiği", "Nasıl satın alınacağı", "Biz de net değiliz"]
  },
  {
    id: 7,
    type: 'select',
    question: "Son 90 günde “kanıt gösteren” kaç video içeriğin var?",
    options: ["0", "1", "2–3", "4–10", "10+", "Video var ama kanıt yok"]
  },
  {
    id: 8,
    type: 'select',
    question: "Müşteri fiyatı duyunca en sık hangi tepki geliyor?",
    options: ["Pahalı", "Niye bu kadar?", "Başka yerde daha ucuz", "Tamam deyip kayboluyor", "Bu problem yok", "Bilmiyorum"]
  },
  {
    id: 9,
    type: 'select',
    question: "Son 30 günde sepete kadar gelip satın almayan kaç kişi oldu?",
    options: ["0", "1–5", "6–20", "21–60", "60+", "E-ticaret yok / Bilmiyorum"]
  },
  {
    id: 10,
    type: 'select',
    question: "Haftada kaç saat “aynı işleri tekrar ederek” kaybediyorsun?",
    options: ["0–2", "3–6", "7–12", "13–25", "25+"]
  },
  {
    id: 11,
    type: 'text',
    question: "Eklemek istediğiniz özel bir not veya detay var mı?",
    options: []
  }
];

export default function StartPage() {
  const router = useRouter();
  const [view, setView] = useState<'SELECTION' | 'QUICK' | 'DETAILED'>('SELECTION');
  
  // DETAILED TEST STATE
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isTestCompleted, setIsTestCompleted] = useState(false);
  const [customNote, setCustomNote] = useState("");

  // FORMS STATE
  const [formData, setFormData] = useState({ name: '', phone: '', business: '', message: '' });
  const [formStatus, setFormStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS'>('IDLE');

  // --- HANDLERS ---
  const handleOptionSelect = (option: string) => {
    setAnswers({ ...answers, [currentStep]: option });
    setTimeout(() => {
      goNext();
    }, 250);
  };

  const handleTextSubmit = () => {
    setAnswers({ ...answers, [currentStep]: customNote || "Belirtilmedi" });
    goNext();
  };

  const goNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsTestCompleted(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent, type: 'QUICK_OFFER' | 'ANALYSIS_TEST') => {
    e.preventDefault();
    setFormStatus('LOADING');

    // Simüle edilmiş gönderim (Buraya daha sonra Telegram kodunu bağlayacağız)
    setTimeout(() => {
        setFormStatus('SUCCESS');
        setTimeout(() => {
            router.push('/');
        }, 3000);
    }, 1500);
  };

  const progress = ((currentStep + 1) / QUESTIONS.length) * 100;
  const currentQuestion = QUESTIONS[currentStep];

  return (
    <div className="min-h-screen bg-[#020202] flex flex-col relative overflow-hidden font-sans text-white selection:bg-ddo-accent selection:text-black">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-ddo-accent/10 blur-[150px] pointer-events-none rounded-full opacity-30" />
      
      {/* --- HEADER TAMAMEN KALDIRILDI (Logo yok, X yok) --- */}

      <main className="flex-grow flex items-center justify-center p-4 relative z-20 pt-12 md:pt-0">
        <div className="w-full max-w-5xl">

          {/* VIEW 1: SEÇİM EKRANI */}
          {view === 'SELECTION' && (
            <>
                {/* YENİ EKLENEN: Ana Sayfaya Dön Butonu */}
                <div className="max-w-5xl mx-auto w-full mb-6">
                    <Link href="/" className="inline-flex items-center text-gray-500 hover:text-white transition-colors">
                        <ArrowLeft size={20} className="mr-2" /> Ana Sayfaya Dön
                    </Link>
                </div>

                <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
                >
                {/* KART 1: HIZLI TEKLİF */}
                <button 
                    onClick={() => setView('QUICK')}
                    className="group relative text-left h-full min-h-[320px] p-8 md:p-10 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-ddo-accent/50 transition-all duration-500 hover:bg-white/[0.05] hover:shadow-[0_0_50px_-20px_rgba(45,212,191,0.3)] flex flex-col justify-between overflow-hidden"
                >
                    <div className="relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:bg-ddo-accent group-hover:text-black transition-all duration-300">
                        <Zap size={28} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Hızlı Teklif</h2>
                    <p className="text-gray-400 text-lg leading-relaxed">
                        Vaktim kısıtlı. Ne istediğimi biliyorum, sadece fiyat ve süre öğrenmek istiyorum.
                    </p>
                    </div>
                    <div className="relative z-10 mt-8 flex items-center text-sm font-bold text-gray-500 uppercase tracking-widest group-hover:text-ddo-accent transition-colors">
                    Formu Doldur <ArrowRight className="ml-2 w-4 h-4 transform group-hover:translate-x-2 transition-transform" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-br from-ddo-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </button>

                {/* KART 2: DETAYLI ANALİZ */}
                <button 
                    onClick={() => setView('DETAILED')}
                    className="group relative text-left h-full min-h-[320px] p-8 md:p-10 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-ddo-accent/50 transition-all duration-500 hover:bg-white/[0.05] hover:shadow-[0_0_50px_-20px_rgba(45,212,191,0.3)] flex flex-col justify-between overflow-hidden"
                >
                    <div className="relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:bg-ddo-accent group-hover:text-black transition-all duration-300">
                        <BarChart2 size={28} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Detaylı Analiz</h2>
                    <p className="text-gray-400 text-lg leading-relaxed">
                        Sorunun nerede olduğunu bulamıyorum. İşletmemin dijital röntgenini çekmek istiyorum.
                    </p>
                    </div>
                    <div className="relative z-10 mt-8 flex items-center text-sm font-bold text-gray-500 uppercase tracking-widest group-hover:text-ddo-accent transition-colors">
                    Analizi Başlat <ArrowRight className="ml-2 w-4 h-4 transform group-hover:translate-x-2 transition-transform" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-br from-ddo-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </button>
                </motion.div>
            </>
          )}

          {/* VIEW 2: HIZLI TEKLİF FORMU */}
          {view === 'QUICK' && (
             <motion.div 
               initial={{ opacity: 0, x: 50 }}
               animate={{ opacity: 1, x: 0 }}
               className="max-w-2xl mx-auto"
             >
                {/* Buradaki buton SELECTION'a (seçim ekranına) geri döner */}
                <button onClick={() => setView('SELECTION')} className="flex items-center text-gray-500 hover:text-white mb-8 transition-colors">
                  <ArrowLeft size={16} className="mr-2" /> Geri Dön
                </button>

                {formStatus === 'SUCCESS' ? (
                  <div className="text-center py-12 bg-white/5 rounded-3xl border border-white/10 animate-in fade-in zoom-in">
                    <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                      <Check size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">Teklif Talebi Alındı!</h2>
                    <p className="text-gray-400">En kısa sürede WhatsApp veya Telefon üzerinden dönüş yapacağız.</p>
                  </div>
                ) : (
                  <div className="bg-[#0A0A0A] border border-white/10 p-8 md:p-12 rounded-3xl shadow-2xl">
                    <h2 className="text-3xl font-bold text-white mb-2">Hızlı Teklif Al</h2>
                    <p className="text-gray-400 mb-8">Projenizden kısaca bahsedin, hemen dönüş yapalım.</p>

                    <form onSubmit={(e) => handleSubmit(e, 'QUICK_OFFER')} className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <input 
                          required type="text" placeholder="Ad Soyad" 
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                        <input 
                          required type="tel" placeholder="Telefon" 
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        />
                      </div>
                      <input 
                          type="text" placeholder="İşletme Adı (Opsiyonel)" 
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                          onChange={(e) => setFormData({...formData, business: e.target.value})}
                      />
                      <textarea 
                        required rows={4} placeholder="Neye ihtiyacınız var? (Web sitesi, Reklam, vb.)"
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors resize-none"
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                      ></textarea>

                      <button 
                        type="submit" disabled={formStatus === 'LOADING'}
                        className="w-full py-4 bg-white text-black font-bold text-lg rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                      >
                        {formStatus === 'LOADING' ? <Loader2 className="animate-spin" /> : 'Gönder'}
                      </button>
                    </form>
                  </div>
                )}
             </motion.div>
          )}

          {/* VIEW 3: DETAYLI ANALİZ */}
          {view === 'DETAILED' && (
             <motion.div 
               initial={{ opacity: 0, x: 50 }}
               animate={{ opacity: 1, x: 0 }}
               className="max-w-2xl mx-auto"
             >
               {!isTestCompleted && (
                 // Buradaki buton SELECTION'a (seçim ekranına) geri döner
                 <button onClick={() => setView('SELECTION')} className="flex items-center text-gray-500 hover:text-white mb-6 transition-colors">
                   <ArrowLeft size={16} className="mr-2" /> Vazgeç
                 </button>
               )}

               {!isTestCompleted ? (
                 <div className="space-y-8">
                   {/* Progress Bar */}
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs font-bold text-gray-500 uppercase tracking-widest">
                       <span>Soru {currentStep + 1} / {QUESTIONS.length}</span>
                       <span>%{Math.round(progress)}</span>
                     </div>
                     <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                       <motion.div className="h-full bg-ddo-accent" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                     </div>
                   </div>

                   <AnimatePresence mode='wait'>
                     <motion.div
                       key={currentStep}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, y: -10 }}
                     >
                       <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 leading-tight">
                         {currentQuestion.question}
                       </h2>
                       
                       {currentQuestion.type === 'select' ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {currentQuestion.options.map((option, index) => (
                             <button
                               key={index}
                               onClick={() => handleOptionSelect(option)}
                               className="group relative flex items-center justify-between p-5 text-left rounded-xl bg-white/5 border border-white/5 hover:border-ddo-accent/50 hover:bg-white/10 transition-all duration-200"
                             >
                               <span className="text-gray-300 font-medium group-hover:text-white">{option}</span>
                               <div className="w-4 h-4 rounded-full border border-white/20 group-hover:border-ddo-accent group-hover:bg-ddo-accent transition-colors" />
                             </button>
                           ))}
                         </div>
                       ) : (
                         <div className="space-y-6">
                           <textarea 
                             autoFocus
                             rows={6}
                             placeholder="Aklınıza takılan başka bir şey? Buraya yazabilirsiniz..."
                             className="w-full bg-white/5 border border-white/10 rounded-xl p-6 text-white text-lg focus:outline-none focus:border-ddo-accent transition-colors resize-none placeholder:text-gray-600"
                             value={customNote}
                             onChange={(e) => setCustomNote(e.target.value)}
                           ></textarea>
                           
                           <button
                             onClick={handleTextSubmit}
                             className="px-8 py-3 bg-ddo-accent text-black font-bold rounded-lg hover:bg-white transition-colors flex items-center gap-2"
                           >
                             Devam Et <ArrowRight size={18} />
                           </button>
                         </div>
                       )}

                     </motion.div>
                   </AnimatePresence>
                 </div>
               ) : (
                 // --- TEST BİTTİ -> FORM ---
                 <div className="bg-[#0A0A0A] border border-white/10 p-8 md:p-12 rounded-3xl animate-in fade-in zoom-in duration-500">
                   {formStatus === 'SUCCESS' ? (
                     <div className="text-center">
                       <div className="w-16 h-16 bg-ddo-accent/10 text-ddo-accent rounded-full flex items-center justify-center mx-auto mb-4 border border-ddo-accent/20">
                         <Check size={32} />
                       </div>
                       <h2 className="text-2xl font-bold text-white mb-2">Analiz Tamamlandı!</h2>
                       <p className="text-gray-400 mb-6">Sonuçlar ekibimize ulaştı. En kısa sürede iletişime geçeceğiz.</p>
                       <Link href="/" className="text-ddo-accent hover:text-white underline text-sm">Ana Sayfaya Dön</Link>
                     </div>
                   ) : (
                     <>
                       <div className="mb-8">
                         <div className="w-12 h-12 bg-ddo-accent/10 text-ddo-accent rounded-full flex items-center justify-center mb-4">
                           <BarChart2 size={24} />
                         </div>
                         <h2 className="text-3xl font-bold text-white mb-2">Analiz Tamamlandı.</h2>
                         <p className="text-gray-400">
                           İşletmenizin durumu kaydedildi. Çözüm önerilerini ve raporu sunmak için bilgilerinizi girin.
                         </p>
                       </div>

                       <form onSubmit={(e) => handleSubmit(e, 'ANALYSIS_TEST')} className="space-y-4">
                         <input 
                           required type="text" placeholder="Ad Soyad"
                           className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                           onChange={(e) => setFormData({...formData, name: e.target.value})}
                         />
                         <input 
                           required type="text" placeholder="İşletme Adı"
                           className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                           onChange={(e) => setFormData({...formData, business: e.target.value})}
                         />
                         <input 
                           required type="tel" placeholder="Telefon Numarası"
                           className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-ddo-accent transition-colors"
                           onChange={(e) => setFormData({...formData, phone: e.target.value})}
                         />

                         <button 
                           type="submit" disabled={formStatus === 'LOADING'}
                           className="w-full py-5 bg-white text-black font-bold text-lg rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 mt-4"
                         >
                           {formStatus === 'LOADING' ? <Loader2 className="animate-spin" /> : <>Analizi Bitir <ArrowRight size={20} /></>}
                         </button>
                       </form>
                     </>
                   )}
                 </div>
               )}
             </motion.div>
          )}

        </div>
      </main>
    </div>
  );
}