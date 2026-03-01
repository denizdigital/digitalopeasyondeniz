export const SITE = {
  name: "DENİZ DIGITAL OPERATE",
  short: "DDO",
  domain: "denizdigitaloperate.com",
  email: "info@denizdigitaloperate.com",
  whatsappE164: "+905062392880",
  // wa.me sadece rakam ister (başındaki + yok)
  whatsappUrl: "https://wa.me/905062392880",
};

export const CTA = {
  label: "Başla",
  href: "/start",
};

// Menü max 5: Ana Sayfa menüde yok (logo zaten ana sayfa)
export const NAV_ITEMS = [
  { label: "Hizmetler", href: "/hizmetler" },
  { label: "Projeler", href: "/projeler" },
  { label: "DMO", href: "/dmo" },
  { label: "İletişim", href: "/iletisim" },
] as const;
