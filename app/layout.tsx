import type { Metadata, Viewport } from "next"; // Viewport eklendi
import { Inter } from "next/font/google";
import "./globals.css";
import Topbar from "@/components/Topbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  // GÜVENLİK: Base URL tanımı (Prod'da kendi domaininizle değiştirin)
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "SİSTEM | Dijital Operasyon",
  description: "İşletmenizi dijitalde büyüten bütüncül sistem.",
  // GÜVENLİK: Referrer Policy (Hassas URL parametrelerini dış sitelerden gizler)
  referrer: 'origin-when-cross-origin',
  robots: {
    index: true,
    follow: true,
  },
};

// GÜVENLİK/SEO: Viewport ayarı metadata'dan ayrıldı
export const viewport: Viewport = {
  themeColor: '#020202',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5, // Erişilebilirlik için zoom engellenmemeli
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={`${inter.className} bg-[#020202] text-white antialiased`}>
        <Topbar />
        
        <main className="min-h-screen">
          {children}
        </main>
        
        <Footer />
        
        <ScrollToTop />
      </body>
    </html>
  );
}