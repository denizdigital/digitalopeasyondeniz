"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { 
  ArrowRight, Check, X, AlertTriangle, 
  Database, BrainCircuit, TrendingUp, 
  ChevronDown, AlertCircle, Clock, 
  ShieldCheck, Zap, Activity, Layers, Lock, FileText, 
  BarChart3, CheckCircle2, ArrowUpRight, Microscope
} from "lucide-react";

export default function DMOPage() {
  return (
    <div className="min-h-screen bg-[#020202] text-white font-sans selection:bg-[#2dd4bf] selection:text-black overflow-x-hidden">
      
      {/* --- GLOBAL ARKA PLAN EFEKTLERİ --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-[#2dd4bf]/5 blur-[150px]" />
      </div>

      {/* --- 1. HERO: DOMİNASYON --- */}
      {/* DÜZELTME: Padding değerleri düşürüldü (pt-40 -> pt-24) */}
      <section className="relative pt-24 pb-20 md:pt-36 md:pb-32 px-4 z-10">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          
          {/* LOGO KALDIRILDI */}

          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-6xl md:text-9xl font-black tracking-tighter mb-8 leading-[1.1] drop-shadow-2xl"
          >
            DOMİNASYON <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#2dd4bf] to-gray-500">
              MİMARİSİ.
            </span>
          </motion.h1>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl md:text-3xl text-gray-200 font-medium mb-6 max-w-3xl mx-auto"
          >
            Reklam veriyorsun. Para gidiyor. <br className="hidden md:block" />
            Ama <span className="text-red-400 font-bold">“nereden sızıyor”</span> bilmiyorsun.
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Sadece reklam yönetimi değil; Meta ekosisteminde (Instagram / Facebook / WhatsApp) 
            talebin nerede öldüğünü netleştiren ve pazarı ele geçiren operasyon protokolü.
          </motion.p>

          {/* Renkli Kutular */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
             <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2dd4bf]/10 border border-[#2dd4bf]/30 text-[#2dd4bf] font-bold text-sm shadow-[0_0_15px_rgba(45,212,191,0.1)]">
                <Microscope size={16} /> 10 Soruluk Teşhis
             </div>
             <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2dd4bf]/10 border border-[#2dd4bf]/30 text-[#2dd4bf] font-bold text-sm shadow-[0_0_15px_rgba(45,212,191,0.1)]">
                <Zap size={16} /> 2 Dakika
             </div>
             <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm">
                Ücretsiz
             </div>
             <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm">
                Kayıt Gerekmez
             </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            <Link 
              href="/start" 
              className="group relative px-10 py-5 bg-[#2dd4bf] text-black font-black text-xl rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(45,212,191,0.5)]"
            >
              <span className="relative z-10 flex items-center gap-2">
                TESTE BAŞLA <ArrowRight className="group-hover:translate-x-1 transition-transform" strokeWidth={3} />
              </span>
              <div className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 mix-blend-overlay" />
            </Link>
            
            <div className="flex items-center gap-6 text-sm font-bold text-gray-500 tracking-wide uppercase">
               <Link href="#proof" className="hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">Kanıt Gör</Link>
               <span className="text-gray-800">•</span>
               <Link href="#qualify" className="hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">Kimlere Uygun?</Link>
            </div>
          </motion.div>

        </div>
      </section>

      {/* --- 2. KİMLERE UYGUN --- */}
      <section id="qualify" className="py-32 relative z-10 border-t border-white/5 bg-gradient-to-b from-[#020202] to-[#050505]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-white tracking-tight">Bu sayfa herkese göre değil.</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                Vaktinizi boşa harcamayalım. Eğer aşağıdakilerden biri sizseniz, en baştan yollarımızı ayıralım.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
            <div className="group relative p-10 rounded-[2.5rem] bg-[#2dd4bf]/[0.02] border border-[#2dd4bf]/20 overflow-hidden hover:bg-[#2dd4bf]/[0.05] transition-colors duration-500">
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity"><Check size={80} className="text-[#2dd4bf]" /></div>
               <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#2dd4bf] to-transparent opacity-50" />
               <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-[#2dd4bf]/10 flex items-center justify-center text-[#2dd4bf] border border-[#2dd4bf]/20">
                    <Check size={20} />
                 </div>
                 Uygun Profiller
               </h3>
               <ul className="space-y-5 text-gray-300">
                 <CheckItem text="Meta'dan düzenli trafik alıp satışa çeviremeyen" />
                 <CheckItem text="“Mesaj var ama kalite çöp” diyen" />
                 <CheckItem text="Satış var ama kâr bırakmıyor diyen" />
                 <CheckItem text="“Bizde iş var ama sistem yok” itirafını yapan" />
                 <CheckItem text="Gerçeği görmek isteyen (bahane değil veri)" />
               </ul>
            </div>

            <div className="group relative p-10 rounded-[2.5rem] bg-red-500/[0.02] border border-red-500/20 overflow-hidden hover:bg-red-500/[0.05] transition-colors duration-500">
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity"><X size={80} className="text-red-500" /></div>
               <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50" />
               <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20">
                    <X size={20} />
                 </div>
                 Uygun Değil
               </h3>
               <ul className="space-y-5 text-gray-400">
                 <CrossItem text="Günde 50 TL ile mucize bekleyen" />
                 <CrossItem text="“Sadece kurulum yapıp çıkın” kafasında olan" />
                 <CrossItem text="Gelen talebe 3+ saat sonra dönen" />
                 <CrossItem text="Ürünü/teklifi net olmayan (“ne sattığım belli değil”)" />
                 <CrossItem text="Kanıt göstermeyi reddeden (“yorum/video istemem”)" />
               </ul>
            </div>
          </div>

          <div className="text-center mt-16">
             <Link href="/start" className="inline-flex items-center gap-2 text-[#2dd4bf] font-bold border-b-2 border-[#2dd4bf]/30 hover:border-[#2dd4bf] pb-1 transition-all text-lg">
               Ben uygun taraftayım, teste başla <ArrowRight size={18} />
             </Link>
          </div>
        </div>
      </section>

      {/* --- 3. KIRILMA NOKTALARI --- */}
      <section className="py-32 relative z-10 bg-[#020202]">
         <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-4xl md:text-6xl font-black text-center mb-20 leading-tight">
              Meta&apos;da 3 yerde ölürsün. <br /> <span className="text-[#2dd4bf]">Hangisindesin?</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <BreakpointCard 
                 title="Trafik Var / Talep Yok"
                 symptom="“İzlenme var. Beğeni var. Mesaj yok.”"
                 confession="“Reklam çalışıyor gibi. Aslında boşa dönüyor.”"
                 color="yellow"
               />
               <BreakpointCard 
                 title="Talep Var / Satış Yok"
                 symptom="“Mesaj geliyor ama ‘fiyat’ deyince kayboluyorlar.”"
                 confession="“Talep var ama güven yok.”"
                 color="orange"
               />
               <BreakpointCard 
                 title="Satış Var / Kâr Yok"
                 symptom="“Satış oluyor ama para kalmıyor.”"
                 confession="“Büyüyorsun gibi. Aslında yoruluyorsun.”"
                 color="red"
               />
            </div>
         </div>
      </section>

      {/* --- 4. KARŞILAŞTIRMA --- */}
      <section className="py-32 bg-[#050505] border-y border-white/5 relative overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.05),transparent_70%)]" />
         <div className="max-w-6xl mx-auto px-4 relative z-10">
            <h2 className="text-3xl md:text-5xl font-black text-center mb-20">
               Yaklaşım Farkı: <span className="text-gray-600 line-through decoration-red-500/50">Ajans</span> değil, <span className="text-white">Operasyon.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 relative">
               <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
               <div className="space-y-8 opacity-50 hover:opacity-100 transition-opacity duration-500">
                  <h3 className="font-bold text-2xl mb-8 text-red-500 flex items-center gap-3">
                      <AlertTriangle size={24} /> Standart Yaklaşım
                  </h3>
                  <div className="space-y-6">
                     <ComparisonItem text="Deneme–yanılma hedef kitle" type="bad" />
                     <ComparisonItem text="“Öne Çıkar” mantığı" type="bad" />
                     <ComparisonItem text="Korkak bütçe yönetimi" type="bad" />
                     <ComparisonItem text="Rapor var ama sebep yok" type="bad" />
                  </div>
               </div>
               <div className="space-y-8">
                  <h3 className="font-bold text-2xl mb-8 text-[#2dd4bf] flex items-center gap-3">
                      <ShieldCheck size={24} /> DMO Protokolü
                  </h3>
                  <div className="space-y-6">
                     <ComparisonItem text="Veri temelli “Pinpoint” hedefleme" type="good" />
                     <ComparisonItem text="Full-Funnel mühendisliği" type="good" />
                     <ComparisonItem text="Kârlı ölçekleme disiplini" type="good" />
                     <ComparisonItem text="Kreatif test sistemi" type="good" />
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* --- 5. SİSTEMİN KALBİ --- */}
      <section className="py-32 relative overflow-hidden">
         <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="text-center mb-20">
               <h2 className="text-4xl md:text-6xl font-black mb-6">Sistemin Kalbi: <br/> 3 Operasyonel Sütun</h2>
               <p className="text-gray-500 uppercase tracking-widest text-sm font-bold">Biz “reklam açmıyoruz”. Operasyon kuruyoruz.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <PillarCard icon={Database} title="Veri Madenciliği" desc="Sinyal & takip akışını işletmenin lehine çeviren disiplin." output="“Nerede sızıntı var: netleşir.”" />
               <PillarCard icon={BrainCircuit} title="Nöro-Kreatif" desc="İnsan psikolojisine dayalı durdurucu kreatif dili." output="“Mesaj kalitesi ayrışır.”" />
               <PillarCard icon={TrendingUp} title="Hiper-Ölçekleme" desc="Kazanan senaryo bulunduğunda kârı bozmadan büyütme." output="“Büyüme ‘hissedilmez’, görünür olur.”" />
            </div>
         </div>
      </section>

      {/* --- 6. TIMELINE --- */}
      <section className="py-32 bg-[#020202] border-y border-white/5 relative">
         <div className="max-w-5xl mx-auto px-4">
            <h2 className="text-3xl md:text-5xl font-black text-center mb-20">Operasyon 3 Aşamada İlerler.</h2>
            <div className="space-y-20 relative">
               <div className="absolute left-[28px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#2dd4bf] via-[#2dd4bf]/20 to-transparent md:left-1/2 md:-ml-[1px]" />
               <TimelineItem step="01" title="Teşhis (İlk günler)" desc="“Talep nerede ölüyor?” sorusu cevaba bağlanır. “Bilmiyorum” alanları ayrı risk olarak işaretlenir." side="left" icon={Activity} />
               <TimelineItem step="02" title="Deney (İlk haftalar)" desc="“Hangi mesaj–hangi kitle–hangi teklif” netleşmeye başlar. Şans değil, tekrar edilebilir düzen görünür." side="right" icon={BrainCircuit} />
               <TimelineItem step="03" title="Hakimiyet (Devam)" desc="Kazanan senaryo baskınlaşır. Operasyon “kampanya” olmaktan çıkar, yaşayan bir sistem olur." side="left" icon={Layers} />
            </div>
         </div>
      </section>

      {/* --- 7. KANIT DUVARI --- */}
      <section id="proof" className="py-32 relative z-10">
         <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-20">
               <h2 className="text-5xl md:text-7xl font-black mb-6 text-white tracking-tighter">Söz değil. <span className="text-[#2dd4bf]">Kanıt.</span></h2>
               <p className="text-xl text-gray-400">İsimleri gizleriz. Sayıları saklamayız.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               <ProofCard sector="E-Ticaret" metric="ROAS 12x" description="Lead kalitesi netleşti, kopma noktası tespit edildi." strategy="Creative Testing" trend="up" />
               <ProofCard sector="Yerel İşletme" metric="+%230 Randevu" description="Talep yolu görünür hale geldi, telefon trafiği arttı." strategy="Local SEO + Ads" trend="up" />
               <ProofCard sector="Hizmet / Danışmanlık" metric="Sıfır İtiraz" description="Güven açığı kapatıldı, 'Pahalı' tepkisi yok edildi." strategy="Authority Funnel" trend="up" />
               <ProofCard sector="Sağlık Turizmi" metric="-%40 Maliyet" description="Hedef kitle daraltıldı, boş tıklamalar engellendi." strategy="Sniper Targeting" trend="down" />
               <ProofCard sector="Eğitim / Kurs" metric="Erken Kayıt" description="Son gün sıkışıklığı bitti, akış zamana yayıldı." strategy="Launch System" trend="up" />
               <ProofCard sector="B2B Üretim" metric="Global Lead" description="Linkedin & Meta entegrasyonu ile karar vericilere ulaşıldı." strategy="Cross-Platform" trend="up" />
            </div>

            <div className="text-center mt-16">
               <p className="text-xs text-gray-500 mb-6 font-mono tracking-wider">“Bu bir ‘reklam başarısı’ değil, sistem çıktısı.”</p>
               <Link href="/start" className="inline-block px-10 py-4 bg-white/5 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all font-bold text-lg">
                  Sıradaki Kanıt Sen Ol
               </Link>
            </div>
         </div>
      </section>

      {/* --- 8. TEST BLOĞU --- */}
      <section className="py-32 relative overflow-hidden bg-[#050505]">
         <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
            
            <div className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-[#0A0A0A] px-8 py-24 md:px-20 text-center group">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#2dd4bf]/5 blur-[120px] rounded-full pointer-events-none" />
               
               <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter text-white relative z-10">
                  2 Dakikalık Teşhis.
               </h2>
               <p className="text-xl md:text-2xl font-medium mb-12 text-gray-400 max-w-2xl mx-auto leading-relaxed relative z-10">
                  Bu test “tavsiye” vermez. <br/>
                  Sadece şunu söyler: <strong className="text-white">Nerede kaybediyorsun?</strong>
               </p>
               
               <Link 
                  href="/start" 
                  className="relative z-10 inline-flex items-center gap-4 px-12 py-6 bg-white text-black font-black text-xl rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(45,212,191,0.4)]"
               >
                  TESTİ BAŞLAT <ArrowRight strokeWidth={3} />
               </Link>

               <div className="flex flex-wrap justify-center gap-6 mt-10 text-xs font-bold uppercase tracking-widest text-gray-600 relative z-10">
                   <span className="flex items-center gap-2"><Lock size={12}/> Kayıt gerekmez</span>
                   <span className="flex items-center gap-2"><ShieldCheck size={12}/> Cevaplar gizli kalır</span>
                   <span className="flex items-center gap-2"><FileText size={12}/> Sonuç: Durum profili</span>
               </div>
            </div>

         </div>
      </section>

      {/* --- 9. KIRMIZI BAYRAKLAR (6 MADDE) --- */}
      <section className="py-32 relative">
         <div className="max-w-5xl mx-auto px-4">
            <div className="border border-red-500/30 bg-gradient-to-br from-red-900/10 to-transparent rounded-[3rem] p-10 md:p-16 backdrop-blur-sm relative overflow-hidden">
               <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-600/20 blur-[100px] rounded-full pointer-events-none" />
               <div className="flex flex-col md:flex-row md:items-start gap-8 mb-12 relative z-10">
                  <div className="p-4 bg-red-500/20 rounded-2xl text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)] shrink-0 w-fit">
                      <AlertTriangle size={40} />
                  </div>
                  <div>
                     <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Şu 6 işaret varsa para yanıyordur.</h2>
                     <p className="text-red-400 font-medium text-lg">Bunlar “kötü reklam” değil. Sistem açığıdır.</p>
                  </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  <RedFlagItem text="“Bilmiyorum” cevabın çok" />
                  <RedFlagItem text="Lead’e dönüş 3+ saat sürüyor" />
                  <RedFlagItem text="Fiyat duyunca kaybolma normalleşmiş" />
                  <RedFlagItem text="Kanıt yok (yorum/video/süreç)" />
                  <RedFlagItem text="Satış var ama kâr yok" />
                  <RedFlagItem text="Ölçekleme yaparken ROI çakılıyor" />
               </div>
            </div>
         </div>
      </section>

      {/* --- 10. SSS --- */}
      <section className="py-32 max-w-3xl mx-auto px-4">
         <h2 className="text-4xl font-black text-center mb-16">Operasyonel SSS</h2>
         <div className="space-y-4">
            <AccordionItem q="Hesabım kapanma riski var mı?" a="Risk sıfır değildir. Biz riskin nereden doğduğunu netleştiririz. Garanti satmayız." />
            <AccordionItem q="Sektörüm niş, yine de olur mu?" a="Niş olmak sorun değil. Sorun: teklif net mi, talep yolu net mi?" />
            <AccordionItem q="Sadece kurulum mu yapıyorsunuz?" a="Hayır. Kurulum iş değil; operasyonun başlangıcı." />
            <AccordionItem q="Ne kadar sürede sonuç görürüm?" a="‘Sonuç’ tanımına göre değişir. İlk hedefimiz: kaybın nerede olduğunu görünür yapmak." />
            <AccordionItem q="Bütçem küçük, olur mu?" a="Bütçeden önce gerçek soru şu: Kâr ve süreç buna hazır mı?" />
            <AccordionItem q="E-ticaret mi, hizmet mi daha iyi?" a="İkisi de olur. Ama ikisinin ‘ölme noktası’ farklıdır." />
            <AccordionItem q="Neden ajans değil de protokol diyorsunuz?" a="Çünkü biz içerik paylaşmıyoruz; işletme davranışını değiştiriyoruz." />
            <AccordionItem q="Kimlerle çalışmıyorsunuz?" a="‘Mucize’ isteyenlerle çalışmıyoruz. Veriye dayalı karar almak istemeyenlerle çalışmıyoruz." />
         </div>
      </section>

      {/* --- FİNAL CTA --- */}
      <section className="py-40 text-center relative overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-t from-[#2dd4bf]/5 via-transparent to-transparent pointer-events-none" />
         <div className="max-w-4xl mx-auto px-4 relative z-10">
            <h2 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter">Harekete Geç.</h2>
            <Link 
               href="/start" 
               className="inline-flex items-center gap-4 px-12 py-6 bg-white text-black font-black text-xl rounded-full hover:scale-105 hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] transition-all duration-300"
            >
               ANALİZİ BAŞLAT <ArrowRight strokeWidth={3} />
            </Link>
         </div>
      </section>

    </div>
  );
}

// --- YARDIMCI BİLEŞENLER ---

function CheckItem({ text }: { text: string }) {
  return (
    <li className="flex gap-4 items-start group">
      <div className="mt-1 min-w-[24px] h-6 rounded-full bg-[#2dd4bf]/10 flex items-center justify-center border border-[#2dd4bf]/30 group-hover:bg-[#2dd4bf] group-hover:text-black transition-colors duration-300">
          <Check size={14} className="text-[#2dd4bf] group-hover:text-black" />
      </div>
      <span className="text-base font-medium text-gray-300 group-hover:text-white transition-colors">{text}</span>
    </li>
  );
}

function CrossItem({ text }: { text: string }) {
  return (
    <li className="flex gap-4 items-start group">
      <div className="mt-1 min-w-[24px] h-6 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/30 group-hover:bg-red-500 group-hover:text-white transition-colors duration-300">
          <X size={14} className="text-red-500 group-hover:text-white" />
      </div>
      <span className="text-base font-medium text-gray-400 group-hover:text-white transition-colors">{text}</span>
    </li>
  );
}

function BreakpointCard({ title, symptom, confession, color }: { title: string, symptom: string, confession: string, color: 'yellow' | 'orange' | 'red' }) {
  const colorMap = {
      yellow: 'text-yellow-400 border-yellow-400/20 bg-yellow-400/5 hover:border-yellow-400/50',
      orange: 'text-orange-400 border-orange-400/20 bg-orange-400/5 hover:border-orange-400/50',
      red: 'text-red-500 border-red-500/20 bg-red-500/5 hover:border-red-500/50'
  };
  return (
    <div className={`p-8 rounded-[2rem] border transition-all duration-300 ${colorMap[color]} group`}>
       <h3 className="font-black text-2xl mb-6 uppercase tracking-tight">{title}</h3>
       <div className="space-y-4 text-base relative pl-4 border-l-2 border-current/20">
          <div><strong className="opacity-50 uppercase text-xs block mb-1 tracking-widest">Semptom</strong><p className="text-white font-medium">"{symptom}"</p></div>
          <div><strong className="opacity-50 uppercase text-xs block mb-1 tracking-widest">İtiraf</strong><p className="opacity-80 italic">"{confession}"</p></div>
       </div>
    </div>
  );
}

function ComparisonItem({ text, type }: { text: string, type: 'good' | 'bad' }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/[0.03] transition-colors">
       {type === 'good' ? <div className="p-1 bg-[#2dd4bf] rounded-full text-black shrink-0"><Check size={14} strokeWidth={3} /></div> : <div className="p-1 bg-red-500/20 text-red-500 rounded-full shrink-0"><X size={14} /></div>}
       <span className={type === 'good' ? 'text-white font-bold text-lg' : 'text-gray-500 font-medium'}>{text}</span>
    </div>
  );
}

function PillarCard({ icon: Icon, title, desc, output }: { icon: any, title: string, desc: string, output: string }) {
  return (
    <div className="group relative h-full bg-[#080808] border border-white/10 rounded-[2rem] p-10 overflow-hidden hover:border-[#2dd4bf]/50 transition-all duration-500">
       <div className="absolute inset-0 bg-[linear-gradient(rgba(45,212,191,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(45,212,191,0.03)_1px,transparent_1px)] bg-[size:20px_20px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
       <div className="relative z-10 flex flex-col h-full">
          <div className="w-16 h-16 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-center mb-8 text-gray-400 group-hover:bg-[#2dd4bf] group-hover:text-black group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(45,212,191,0.4)] transition-all duration-300"><Icon size={32} /></div>
          <h3 className="text-3xl font-black text-white mb-4 tracking-tight">{title}</h3>
          <p className="text-gray-400 text-base leading-relaxed mb-8 flex-grow border-l-2 border-white/10 pl-4">{desc}</p>
          <div className="pt-6 border-t border-white/10 group-hover:border-[#2dd4bf]/20 transition-colors"><div className="flex items-center gap-3 text-sm font-bold"><span className="w-2 h-2 rounded-full bg-[#2dd4bf] animate-pulse" /><span className="text-[#2dd4bf]">SONUÇ:</span><span className="text-white italic">{output}</span></div></div>
       </div>
    </div>
  );
}

function TimelineItem({ step, title, desc, side, icon: Icon }: { step: string, title: string, desc: string, side: 'left' | 'right', icon: any }) {
  return (
    <div className={`relative flex items-center md:justify-between ${side === 'right' ? 'md:flex-row-reverse' : ''} group`}>
       <div className="hidden md:block w-5/12" />
       <div className="absolute left-[8px] md:left-1/2 md:-ml-[20px] w-[40px] h-[40px] rounded-full bg-[#020202] border border-[#2dd4bf]/30 z-10 flex items-center justify-center text-[#2dd4bf] shadow-[0_0_20px_rgba(45,212,191,0.2)] group-hover:scale-110 transition-transform duration-500"><Icon size={20} /></div>
       <div className="pl-16 md:pl-0 w-full md:w-5/12">
          <div className="p-8 bg-[#0A0A0A] border border-white/10 rounded-[2rem] hover:border-[#2dd4bf]/30 transition-colors duration-300 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-6 opacity-5 font-black text-8xl text-white pointer-events-none select-none">{step}</div>
             <h3 className="text-2xl font-bold text-white mb-3 relative z-10">{title}</h3>
             <p className="text-gray-400 text-base leading-relaxed relative z-10">{desc}</p>
          </div>
       </div>
    </div>
  );
}

function ProofCard({ sector, metric, description, strategy, trend }: { sector: string, metric: string, description: string, strategy: string, trend: 'up' | 'down' }) {
  return (
    <div className="group relative h-full bg-[#0A0A0A] border border-white/10 rounded-[2rem] p-8 overflow-hidden hover:border-[#2dd4bf]/40 transition-all duration-500">
       <div className="absolute top-0 right-0 p-20 bg-[#2dd4bf]/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-[#2dd4bf]/10 transition-colors" />
       
       <div className="flex justify-between items-center mb-8 relative z-10">
          <span className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-black text-white uppercase tracking-widest group-hover:bg-white group-hover:text-black transition-all">
             {sector}
          </span>
          <div className="flex items-center gap-1 text-[#2dd4bf] text-[10px] font-bold uppercase tracking-widest bg-[#2dd4bf]/10 px-2 py-1 rounded-full">
             <CheckCircle2 size={12} /> Verified
          </div>
       </div>

       <div className="mb-6 relative z-10">
          <div className="flex items-baseline gap-2">
             <h3 className="text-4xl font-black text-white group-hover:text-[#2dd4bf] transition-colors">{metric}</h3>
             <ArrowUpRight size={24} className={`text-[#2dd4bf] ${trend === 'down' ? 'rotate-90 text-green-400' : ''}`} />
          </div>
          <div className="h-1 w-full bg-white/10 rounded-full mt-4 overflow-hidden">
             <div className="h-full bg-[#2dd4bf] w-3/4 rounded-full shadow-[0_0_10px_#2dd4bf]" />
          </div>
       </div>

       <p className="text-gray-400 text-sm leading-relaxed mb-6 relative z-10 font-medium">
          {description}
       </p>

       <div className="pt-6 border-t border-white/10 flex items-center justify-between relative z-10">
          <span className="text-xs text-gray-600 font-bold uppercase">Strateji</span>
          <span className="text-xs text-white font-mono bg-white/10 px-2 py-1 rounded border border-white/5">
             {strategy}
          </span>
       </div>
    </div>
  );
}

function RedFlagItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-black/40 rounded-xl border border-red-500/10 hover:bg-red-900/10 transition-colors">
       <AlertCircle size={20} className="text-red-500 shrink-0" />
       <span className="text-gray-200 font-bold text-lg">{text}</span>
    </div>
  );
}

function AccordionItem({ q, a }: { q: string, a: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/10 group">
       <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-6 text-left hover:text-[#2dd4bf] transition-colors">
          <span className="font-bold text-xl pr-4">{q}</span>
          <ChevronDown className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#2dd4bf]' : 'text-gray-500'}`} />
       </button>
       <AnimatePresence>
          {isOpen && (
             <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="pb-8 text-gray-400 leading-relaxed text-lg pl-2 border-l-2 border-[#2dd4bf]/20">{a}</p>
             </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}