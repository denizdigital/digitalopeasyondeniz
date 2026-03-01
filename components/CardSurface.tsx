"use client";

import React from "react";

interface CardSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export default function CardSurface({ children, className = "", ...props }: CardSurfaceProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2.5rem] bg-[#080808] border border-white/5 ${className}`}
      {...props}
    >
      {/* --- Opsiyonel: Noise Texture (Doku) --- */}
      {/* Eğer public klasöründe noise.png yoksa bu satır hata vermez ama doku görünmez. */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('/noise.png')] pointer-events-none mix-blend-overlay" />

      {/* --- İçerik --- */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}