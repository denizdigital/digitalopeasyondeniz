"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Key, ChevronRight, AlertCircle } from "lucide-react";
// Server Action'ı import ediyoruz
import { verifyAdminLogin } from "./actions"; 

export default function AdminLogin() {
  const router = useRouter();
  const [accessKey, setAccessKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(false);

    try {
      // Server Action'ı çağırıyoruz (Cookie orada oluşacak)
      const result = await verifyAdminLogin(accessKey);

      if (result.success) {
        // Başarılı! Dashboard'a yönlendir.
        // router.push yerine window.location kullanmak bazen cookie'nin algılanmasını garantiler.
        window.location.href = "/admin/dashboard";
      } else {
        setError(true);
        setIsLoading(false);
      }
    } catch (err) {
      console.error("Giriş hatası:", err);
      setError(true);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white flex items-center justify-center relative overflow-hidden font-mono selection:bg-red-500 selection:text-white">
      
      {/* Arka Plan */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/10 via-[#020202] to-[#020202]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm relative z-10 p-4"
      >
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden text-center">
          
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
            <Key className="text-red-500" size={24} />
          </div>
          
          <h1 className="text-xl font-bold tracking-widest text-white mb-8">PROJE YÖNETİM ERİŞİMİ</h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input 
                type="password" 
                className="w-full bg-black/50 border border-white/10 rounded-lg py-4 px-4 text-center text-lg tracking-[0.5em] focus:outline-none focus:border-red-500 transition-colors text-white placeholder:text-gray-800 font-bold"
                placeholder="••••••"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-red-500 text-xs mt-2">
                <AlertCircle size={12} /> Hatalı Anahtar
              </div>
            )}

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-4 bg-white text-black font-bold text-sm uppercase tracking-wider rounded-lg hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? "Doğrulanıyor..." : "Giriş Yap"}
            </button>
          </form>

        </div>
      </motion.div>
    </div>
  );
}