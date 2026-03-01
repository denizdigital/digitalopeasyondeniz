"use client";

import { motion } from "framer-motion";
import { 
  BarChart3, 
  Users, 
  Globe, 
  Activity, 
  ArrowUpRight, 
  MoreHorizontal,
  PieChart,
  Zap
} from "lucide-react";

export default function DashboardPanel() {
  return (
    <div className="relative w-full max-w-5xl mx-auto p-4 md:p-0">
      
      {/* --- Dashboard Çerçevesi --- */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0A0A0A] border border-white/10 shadow-2xl shadow-ddo-accent/5">
        
        {/* Üst Bar (Mockup) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-3">
             <div className="flex gap-1.5">
               <div className="w-3 h-3 rounded-full bg-red-500/50" />
               <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
               <div className="w-3 h-3 rounded-full bg-green-500/50" />
             </div>
             <div className="h-4 w-[1px] bg-white/10 mx-2" />
             <span className="text-xs font-mono text-gray-500">DMO v2.0 // System Operational</span>
          </div>
          <div className="text-xs font-bold text-ddo-accent flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-ddo-accent animate-pulse" />
             CANLI
          </div>
        </div>

        {/* Ana İçerik Grid */}
        <div className="grid grid-cols-12 min-h-[500px]">
           
           {/* SOL MENÜ (Sidebar) */}
           <div className="col-span-12 md:col-span-3 border-r border-white/5 bg-white/[0.01] p-4 hidden md:block">
              <div className="space-y-1">
                 <SidebarItem icon={Activity} label="Genel Bakış" active />
                 <SidebarItem icon={BarChart3} label="Performans" />
                 <SidebarItem icon={Users} label="Müşteriler" />
                 <SidebarItem icon={Globe} label="Web Trafiği" />
                 <SidebarItem icon={PieChart} label="Finansallar" />
                 <SidebarItem icon={Zap} label="Otomasyonlar" />
              </div>

              <div className="mt-8 px-4 py-4 rounded-xl bg-ddo-accent/10 border border-ddo-accent/20">
                 <div className="text-xs font-bold text-ddo-accent mb-1">AI Önerisi</div>
                 <p className="text-[10px] text-gray-400 leading-relaxed">
                    Reklam bütçenizi %15 artırırsanız, dönüşümlerde %24 artış öngörülüyor.
                 </p>
              </div>
           </div>

           {/* SAĞ İÇERİK (Main) */}
           <div className="col-span-12 md:col-span-9 p-6 md:p-8">
              
              {/* Üst Kartlar (Stats) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                 <StatCard title="Toplam Ciro" value="₺842.500" trend="+12.5%" />
                 <StatCard title="Aktif Kullanıcı" value="12.450" trend="+5.2%" />
                 <StatCard title="Dönüşüm Oranı" value="%3.8" trend="+0.4%" />
              </div>

              {/* Büyük Grafik Alanı (Mockup) */}
              <div className="rounded-xl bg-white/[0.03] border border-white/5 p-6 h-[250px] relative overflow-hidden group">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-bold text-white">Gelir Analizi</h3>
                    <MoreHorizontal className="text-gray-600" size={16} />
                 </div>
                 
                 {/* Çubuklar (Animasyonlu) */}
                 <div className="flex items-end justify-between h-[150px] gap-2 px-2">
                    {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((h, i) => (
                       <motion.div 
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 1, delay: i * 0.05 }}
                          className="w-full bg-white/10 rounded-t-sm hover:bg-ddo-accent transition-colors cursor-pointer relative group/bar"
                       >
                          {/* Tooltip */}
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                             %{h}
                          </div>
                       </motion.div>
                    ))}
                 </div>
                 
                 {/* Zemin Çizgileri */}
                 <div className="absolute inset-0 z-0 pointer-events-none opacity-10 flex flex-col justify-between py-6 px-6">
                    <div className="w-full h-[1px] bg-white" />
                    <div className="w-full h-[1px] bg-white" />
                    <div className="w-full h-[1px] bg-white" />
                    <div className="w-full h-[1px] bg-white" />
                 </div>
              </div>

           </div>
        </div>

      </div>
    </div>
  );
}

// --- Yardımcı Bileşenler ---

function SidebarItem({ icon: Icon, label, active = false }: { icon: any, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${active ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
       <Icon size={16} />
       {label}
    </div>
  );
}

function StatCard({ title, value, trend }: { title: string, value: string, trend: string }) {
   return (
      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors">
         <div className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wide">{title}</div>
         <div className="flex items-end justify-between">
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="flex items-center text-xs font-bold text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">
               <ArrowUpRight size={12} className="mr-0.5" />
               {trend}
            </div>
         </div>
      </div>
   );
}