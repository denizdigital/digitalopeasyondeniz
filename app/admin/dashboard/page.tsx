"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, Trash2, LogOut, Image as ImageIcon, Save, X, Edit3, 
  Video as VideoIcon, UploadCloud, LayoutGrid, Star, Eye, EyeOff 
} from "lucide-react";

// GÜVENLİK: URL Validasyonu
const isValidUrl = (url: string) => {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch (e) {
    return false;
  }
};

// GÜVENLİK: Çıkış işlemi
const logoutAdmin = async () => {
  document.cookie = "admin_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  window.location.href = "/";
};

// Varsayılan Proje Yapısı
const DEFAULT_PROJECTS = [
  { 
    id: 1, 
    title: "Atlas Mimarlık", 
    category: "Web Tasarım & SEO", 
    year: "2024",
    client: "Atlas Yapı A.Ş.",
    description: "Modern mimari anlayışını dijital dünyaya taşıyan ödüllü portfolyo.",
    slug: "atlas-mimarlik",
    gallery: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2653&auto=format&fit=crop"],
    isFeatured: true, // YENİ: Seçilmiş iş mi?
  },
];

export default function ProjectDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // YENİ: Global Ayarlar State'i
  const [globalSettings, setGlobalSettings] = useState({
    showFeaturedSection: true // Ana sayfadaki bölüm açık mı?
  });

  // FORM STATE
  const [formData, setFormData] = useState({ 
    title: "", category: "Web Yazılım", year: "2024", client: "", slug: "", 
    description: "", challenge: "", solution: "",
    gallery: [] as string[], videoUrl: "", link: "", services: "",
    isFeatured: false, // YENİ ÖZELLİK
    result1: { prefix: "+%", value: "0", label: "Metrik 1" },
    result2: { prefix: "", value: "0", label: "Metrik 2" },
    result3: { prefix: "", value: "0", label: "Metrik 3" },
    result4: { prefix: "", value: "0", label: "Metrik 4" },
  });

  useEffect(() => {
    // 1. Projeleri Yükle
    const storedProjects = localStorage.getItem("ddo_projects");
    if (storedProjects) {
      setProjects(JSON.parse(storedProjects));
    } else {
      setProjects(DEFAULT_PROJECTS);
      localStorage.setItem("ddo_projects", JSON.stringify(DEFAULT_PROJECTS));
    }

    // 2. Global Ayarları Yükle
    const storedSettings = localStorage.getItem("ddo_settings");
    if (storedSettings) {
      setGlobalSettings(JSON.parse(storedSettings));
    } else {
      localStorage.setItem("ddo_settings", JSON.stringify({ showFeaturedSection: true }));
    }
  }, []);

  // Global Ayarı Değiştir ve Kaydet
  const toggleFeaturedSection = () => {
    const newSettings = { ...globalSettings, showFeaturedSection: !globalSettings.showFeaturedSection };
    setGlobalSettings(newSettings);
    localStorage.setItem("ddo_settings", JSON.stringify(newSettings));
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    if ((formData.link && !isValidUrl(formData.link)) || (formData.videoUrl && !isValidUrl(formData.videoUrl))) {
      alert("Lütfen geçerli bir URL girin (http:// veya https:// ile başlayan)");
      return;
    }

    const servicesArray = formData.services.split(',').map(tag => tag.trim()).filter(tag => tag !== "");
    const finalSlug = formData.slug || formData.title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
    const finalGallery = formData.gallery.length > 0 ? formData.gallery : ["https://via.placeholder.com/800x600?text=No+Image"];

    const projectData = {
      id: editingId || Date.now(),
      title: formData.title,
      category: formData.category,
      year: formData.year,
      client: formData.client,
      slug: finalSlug,
      description: formData.description,
      challenge: formData.challenge,
      solution: formData.solution,
      videoUrl: formData.videoUrl,
      link: formData.link,
      services: servicesArray,
      gallery: finalGallery,
      isFeatured: formData.isFeatured, // KAYDEDİLİYOR
      results: [formData.result1, formData.result2, formData.result3, formData.result4]
    };

    let updatedProjects;
    if (editingId) {
      updatedProjects = projects.map(p => p.id === editingId ? projectData : p);
    } else {
      updatedProjects = [projectData, ...projects];
    }

    setProjects(updatedProjects);
    localStorage.setItem("ddo_projects", JSON.stringify(updatedProjects));
    closeModal();
  };

  const startEditing = (project: any) => {
    setEditingId(project.id);
    const res = project.results || [{},{},{},{}];
    
    setFormData({
      title: project.title,
      category: project.category,
      year: project.year,
      client: project.client || "",
      slug: project.slug,
      description: project.description || "",
      challenge: project.challenge || "",
      solution: project.solution || "",
      gallery: project.gallery || [],
      videoUrl: project.videoUrl || "",
      link: project.link || "",
      services: project.services ? project.services.join(", ") : "",
      isFeatured: project.isFeatured || false, // DÜZENLERKEN YÜKLE
      result1: res[0] || { prefix: "", value: "", label: "" },
      result2: res[1] || { prefix: "", value: "", label: "" },
      result3: res[2] || { prefix: "", value: "", label: "" },
      result4: res[3] || { prefix: "", value: "", label: "" },
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Projeyi silmek istediğinize emin misiniz?")) {
      const filtered = projects.filter(p => p.id !== id);
      setProjects(filtered);
      localStorage.setItem("ddo_projects", JSON.stringify(filtered));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ 
        title: "", category: "Web Tasarım", year: "2024", client: "", slug: "", 
        description: "", challenge: "", solution: "",
        gallery: [], videoUrl: "", link: "", services: "", isFeatured: false,
        result1: { prefix: "+%", value: "", label: "" },
        result2: { prefix: "", value: "", label: "" },
        result3: { prefix: "", value: "", label: "" },
        result4: { prefix: "", value: "", label: "" },
    });
  };

  const handleAddImage = (url: string) => {
    if (formData.gallery.length < 5) { // Limit artırıldı
      setFormData({ ...formData, gallery: [...formData.gallery, url] });
    }
  };

  // Galerideki görselleri sıralama fonksiyonu (Kapak resmini değiştirmek için)
  const setCoverImage = (index: number) => {
    if (index === 0) return;
    const newGallery = [...formData.gallery];
    const temp = newGallery[0];
    newGallery[0] = newGallery[index];
    newGallery[index] = temp;
    setFormData({ ...formData, gallery: newGallery });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-ddo-accent selection:text-black">
      <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-[#080808] sticky top-0 z-40">
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <div className="w-3 h-3 bg-ddo-accent rounded-full animate-pulse" /> ADMİN PANEL
        </h1>
        <button onClick={logoutAdmin} className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-500 transition-colors">
            <LogOut size={16} /> Çıkış
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        
        {/* --- GLOBAL AYARLAR KARTI --- */}
        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <h3 className="text-xl font-bold text-white mb-1">Ana Sayfa Ayarları</h3>
                <p className="text-gray-400 text-sm">"Seçilmiş İşler" bölümünün görünürlüğünü buradan yönetin.</p>
            </div>
            
            <div className="flex items-center gap-4 bg-black/50 p-3 rounded-xl border border-white/5">
                <span className={`text-sm font-bold ${globalSettings.showFeaturedSection ? "text-ddo-accent" : "text-gray-500"}`}>
                    {globalSettings.showFeaturedSection ? "Bölüm AÇIK" : "Bölüm KAPALI"}
                </span>
                <button 
                    onClick={toggleFeaturedSection}
                    className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${globalSettings.showFeaturedSection ? "bg-ddo-accent" : "bg-gray-700"}`}
                >
                    <div className={`absolute top-1 left-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 ${globalSettings.showFeaturedSection ? "translate-x-6" : "translate-x-0"}`} />
                </button>
            </div>
        </div>


        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">Projeler</h2>
            <p className="text-gray-400">Web sitesi vitrinini buradan yönetin.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-8 py-4 bg-ddo-accent text-black font-bold text-lg rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(45,212,191,0.3)]">
            <Plus size={24} /> Yeni Proje
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="group bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden hover:border-ddo-accent/50 transition-all relative flex flex-col">
              
              {/* Kapak Görseli */}
              <div className="relative h-56 w-full bg-white/5 overflow-hidden">
                <img src={project.gallery?.[0]} alt={project.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500" />
                
                {/* Seçilmiş İş Rozeti */}
                {project.isFeatured && (
                    <div className="absolute top-4 left-4 bg-ddo-accent text-black text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                        <Star size={12} fill="black" /> Vitrinde
                    </div>
                )}

                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button onClick={() => startEditing(project)} className="w-10 h-10 bg-white text-black rounded-lg flex items-center justify-center hover:bg-gray-200 shadow-lg"><Edit3 size={18} /></button>
                    <button onClick={() => handleDelete(project.id)} className="w-10 h-10 bg-red-600 text-white rounded-lg flex items-center justify-center hover:bg-red-700 shadow-lg"><Trash2 size={18} /></button>
                </div>
              </div>
              <div className="p-6">
                <span className="text-xs font-bold text-ddo-accent uppercase tracking-wider">{project.category}</span>
                <h3 className="text-xl font-bold text-white mb-1">{project.title}</h3>
                <p className="text-xs text-gray-500">{project.client}</p>
              </div>
            </div>
          ))}
        </div>

        {/* MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
            <div className="bg-[#111] border border-white/10 w-full max-w-6xl rounded-3xl p-8 shadow-2xl relative my-10 animate-in fade-in zoom-in duration-300">
              
              <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
                  <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                      {editingId ? "Projeyi Düzenle" : "Yeni Proje Oluştur"}
                  </h2>
                  <button onClick={closeModal} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSaveProject} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* SOL KOLON: Genel Bilgiler */}
                <div className="space-y-6">
                    <h3 className="text-ddo-accent text-sm font-bold uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Genel Bilgiler</h3>
                    
                    {/* YENİ: Seçilmiş İş Checkbox */}
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center justify-between cursor-pointer" onClick={() => setFormData({...formData, isFeatured: !formData.isFeatured})}>
                        <div>
                            <span className="font-bold text-white block">Seçilmiş İş (Featured)</span>
                            <span className="text-xs text-gray-500">Bu proje ana sayfada "Seçilmiş İşler" kısmında görünsün mü?</span>
                        </div>
                        <div className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${formData.isFeatured ? "bg-ddo-accent border-ddo-accent" : "border-gray-500"}`}>
                            {formData.isFeatured && <Star size={16} className="text-black" fill="black" />}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="label-text">Proje Başlığı</label>
                            <input required type="text" className="input-field" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                        </div>
                        <div>
                            <label className="label-text">Müşteri (Client)</label>
                            <input type="text" className="input-field" value={formData.client} onChange={(e) => setFormData({...formData, client: e.target.value})} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="label-text">Kategori</label>
                            <input type="text" className="input-field" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                        </div>
                        <div>
                            <label className="label-text">Yıl</label>
                            <input type="text" className="input-field" value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})} />
                        </div>
                    </div>

                    <div>
                        <label className="label-text">Hizmetler / Etiketler (Virgülle ayır)</label>
                        <input type="text" className="input-field" placeholder="UI/UX, SEO, Next.js" value={formData.services} onChange={(e) => setFormData({...formData, services: e.target.value})} />
                    </div>

                    <div>
                        <label className="label-text">Proje Açıklaması (Hero Alanı)</label>
                        <textarea rows={4} className="input-field" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                    </div>
                </div>

                {/* SAĞ KOLON */}
                <div className="space-y-6">
                    <h3 className="text-ddo-accent text-sm font-bold uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Görseller & Kapak</h3>

                    {/* GÖRSELLER */}
                    <div>
                        <label className="label-text mb-2">Proje Görselleri (İlki Kapak Olur)</label>
                        <div className="flex flex-wrap gap-4">
                            {formData.gallery.map((img, idx) => (
                                <div key={idx} className="relative w-32 h-32 rounded-lg overflow-hidden border border-white/20 group cursor-pointer" onClick={() => setCoverImage(idx)} title={idx === 0 ? "Kapak Görseli" : "Kapak yapmak için tıkla"}>
                                    <img src={img} className={`w-full h-full object-cover ${idx === 0 ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`} />
                                    
                                    {/* Kapak Rozeti */}
                                    {idx === 0 && <span className="absolute bottom-0 left-0 w-full bg-ddo-accent text-black text-[10px] font-bold text-center py-1">KAPAK</span>}
                                    
                                    {/* Silme Butonu */}
                                    <button type="button" onClick={(e) => {
                                        e.stopPropagation();
                                        const newGal = [...formData.gallery];
                                        newGal.splice(idx, 1);
                                        setFormData({...formData, gallery: newGal});
                                    }} className="absolute top-1 right-1 bg-red-600 p-1 rounded text-white opacity-0 group-hover:opacity-100"><Trash2 size={12}/></button>
                                </div>
                            ))}
                            
                            {/* Resim Ekleme Butonu */}
                            <label className="w-32 h-32 flex flex-col items-center justify-center border border-dashed border-white/20 rounded-lg cursor-pointer hover:bg-white/5 hover:border-ddo-accent transition-colors">
                                <UploadCloud className="text-gray-500 mb-1" />
                                <span className="text-[10px] text-gray-500 text-center px-2">Resim Yükle</span>
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if(file) handleAddImage(URL.createObjectURL(file));
                                }} />
                            </label>
                        </div>
                    </div>

                    <h3 className="text-ddo-accent text-sm font-bold uppercase tracking-widest border-b border-white/10 pb-2 mb-4 pt-4">İstatistikler</h3>
                    
                    <div>
                        <div className="grid grid-cols-2 gap-3">
                            {[1, 2, 3, 4].map((num) => {
                                const key = `result${num}` as keyof typeof formData;
                                const data = formData[key] as any;
                                return (
                                    <div key={num} className="bg-white/5 p-3 rounded-lg border border-white/10">
                                        <input type="text" placeholder="+%" className="bg-transparent text-xs text-ddo-accent w-full mb-1 focus:outline-none" value={data.prefix} onChange={(e) => setFormData({...formData, [key]: { ...data, prefix: e.target.value }})} />
                                        <input type="text" placeholder="Değer" className="bg-transparent font-bold text-white w-full mb-1 focus:outline-none" value={data.value} onChange={(e) => setFormData({...formData, [key]: { ...data, value: e.target.value }})} />
                                        <input type="text" placeholder="Etiket" className="bg-transparent text-[10px] text-gray-500 w-full focus:outline-none" value={data.label} onChange={(e) => setFormData({...formData, [key]: { ...data, label: e.target.value }})} />
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 pt-2 border-t border-white/10 mt-6">
                    <button type="submit" className="w-full py-5 bg-ddo-accent text-black font-black text-xl rounded-2xl hover:bg-white transition-all hover:scale-[1.01] flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(45,212,191,0.4)]">
                        <Save size={24} /> {editingId ? "Projeyi Güncelle" : "Projeyi Yayınla"}
                    </button>
                </div>

              </form>
            </div>
          </div>
        )}
      </main>
      
      <style jsx>{`
        .label-text { @apply block text-xs font-bold text-gray-500 uppercase mb-2; }
        .input-field { @apply w-full bg-black border border-white/10 rounded-xl p-4 text-white focus:border-ddo-accent focus:outline-none transition-colors text-sm; }
      `}</style>
    </div>
  );
}