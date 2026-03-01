"use server";

import { cookies } from "next/headers";

export async function verifyAdminLogin(key: string) {
  // Gecikme simülasyonu (Timing attack önlemek için de yararlıdır)
  await new Promise((resolve) => setTimeout(resolve, 500));

  // 1. Şifreyi ENV'den kontrol et (Kodda görünmez)
  if (key === process.env.ADMIN_PASSWORD) {
    
    // 2. Güvenli HTTP-Only Cookie oluştur
    (await cookies()).set("admin_session", "true", {
      httpOnly: true, // JavaScript ile okunamaz (XSS koruması)
      secure: process.env.NODE_ENV === "production", // Sadece HTTPS
      path: "/",
      maxAge: 60 * 60 * 24, // 1 gün
      sameSite: "strict",
    });

    return { success: true };
  }

  return { success: false };
}