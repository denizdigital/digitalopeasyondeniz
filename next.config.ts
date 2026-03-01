import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GÜVENLİK: Sunucu teknolojisini gizle (X-Powered-By: Next.js header'ını kaldırır)
  poweredByHeader: false,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'commondatastorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
    ],
    // GÜVENLİK: SVG yüklemelerinde script çalışmasını engelle
    dangerouslyAllowSVG: false, 
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // GÜVENLİK: HTTP Başlıkları
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload' // HTTPS zorunlu kıl (HSTS)
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN' // Clickjacking koruması (Sadece kendi domaininde iframe olabilir)
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff' // MIME-sniffing koruması
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin' // Gizlilik koruması
          }
        ],
      },
    ];
  },
};

export default nextConfig;