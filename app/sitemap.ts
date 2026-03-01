import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

// DÜZELTME BURADA: 
// Dosyadan 'SERVICES' geliyor, biz onu 'services' takma adıyla kullanacağız.
// Aynı şekilde 'PROJECTS' geliyor, onu 'projects' olarak alacağız.
import { SERVICES as services } from "@/lib/data/services-data";
import { PROJECTS as projects } from "@/lib/data/projects-data"; 

export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${SITE.domain}`;

  const staticRoutes = [
    "",
    "/hizmetler",
    "/projeler",
    "/dmo",
    "/start",
    "/iletisim",
  ].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${base}/hizmetler/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${base}/projeler/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes];
}