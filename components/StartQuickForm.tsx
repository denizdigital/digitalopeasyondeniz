"use client";

import { useMemo, useState } from "react";
import CardSurface from "@/components/CardSurface";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";

type FormState = {
  fullName: string;
  city: string;
  phone: string;
  business: string;
  goalText: string;
};

const initial: FormState = {
  fullName: "",
  city: "",
  phone: "",
  business: "",
  goalText: "",
};

function buildQuickSummary(v: FormState) {
  const lines = [
    "DDO — Hızlı Teşhis (Form)",
    `İsim Soyisim: ${v.fullName || "-"}`,
    `Şehir/İlçe: ${v.city || "-"}`,
    `Telefon (WhatsApp): ${v.phone || "-"}`,
    `İşletme adı: ${v.business || "-"}`,
    `Hedef / sorun / hizmet: ${v.goalText || "-"}`,
  ];
  return lines.join("\n");
}

export default function StartQuickForm() {
  const [v, setV] = useState<FormState>(initial);
  const [touched, setTouched] = useState(false);

  const isPhoneValid = (phone: string) => /^[0-9+\s-]{10,20}$/.test(phone.trim());

  const valid = useMemo(() => {
    return (
      v.fullName.trim().length > 2 &&
      v.city.trim().length > 2 &&
      isPhoneValid(v.phone) &&
      v.business.trim().length > 1 &&
      v.goalText.trim().length > 5
    );
  }, [v]);

  const summary = useMemo(() => buildQuickSummary(v), [v]);

  // --- TELEGRAM GÖNDERİM FONKSİYONU ---
  const sendToTelegram = async () => {
    if (!valid) return;
    try {
      // ÖNEMLİ: Localhost ise API'yi, değilse PHP'yi kullan
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const endpoint = isLocal ? '/api/telegram' : '/telegram.php';

      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'QUICK_OFFER',
          name: v.fullName,
          phone: v.phone,
          business: `${v.business} (${v.city})`, 
          message: v.goalText
        }),
      });
    } catch (e) {
      console.error("Telegram hatası:", e);
    }
  };

  const waUrl = useMemo(() => {
    const txt = encodeURIComponent(summary);
    return `${SITE.whatsappUrl}?text=${txt}`;
  }, [summary]);

  const mailUrl = useMemo(() => {
    const subject = encodeURIComponent("DDO — Hızlı Teşhis");
    const body = encodeURIComponent(summary);
    return `mailto:${SITE.email}?subject=${subject}&body=${body}`;
  }, [summary]);

  async function copy() {
    sendToTelegram(); 
    try {
      await navigator.clipboard.writeText(summary);
      alert("Kopyalandı.");
    } catch {
      alert("Kopyalanamadı. Manuel seçip kopyala.");
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    copy();
  }

  const err = touched && !valid;

  return (
    <CardSurface className="p-5 sm:p-6">
      <div className="text-xs tracking-wide text-dim">HIZLI TEŞHİS (FORM)</div>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <Field
          label="İsim Soyisim"
          value={v.fullName}
          onChange={(x) => setV((p) => ({ ...p, fullName: x }))}
          placeholder="örn: İbrahim Dağcı"
          maxLength={60}
        />
        <Field
          label="Şehir / İlçe"
          value={v.city}
          onChange={(x) => setV((p) => ({ ...p, city: x }))}
          placeholder="örn: İstanbul / Avcılar"
          maxLength={60}
        />
        <Field
          label="Telefon (WhatsApp)"
          value={v.phone}
          type="tel"
          onChange={(x) => setV((p) => ({ ...p, phone: x }))}
          placeholder="örn: 05xx xxx xx xx"
          maxLength={20}
        />
        <Field
          label="İşletme adı"
          value={v.business}
          onChange={(x) => setV((p) => ({ ...p, business: x }))}
          placeholder="örn: Salai Nails"
          maxLength={100}
        />
        <div>
          <div className="mb-1 text-sm text-ddo-white/80">
            Hedef (kısaca sorun ya da almak istediğiniz hizmet)
          </div>
          <textarea
            rows={4}
            value={v.goalText}
            maxLength={1000}
            onChange={(e) => setV((p) => ({ ...p, goalText: e.target.value }))}
            className={cn(
              "w-full rounded-md border border-ddo-white/10 bg-ddo-black px-3 py-3 text-sm text-ddo-white/90",
              "placeholder:text-ddo-white/40",
              "focus:outline-none focus:ring-2 focus:ring-ddo-accent/40"
            )}
            placeholder="örn: reklam var ama dönüş yok; ölçüm kurulum + optimizasyon istiyorum"
          />
          <div className="text-[10px] text-right text-ddo-white/30 mt-1">
            {v.goalText.length}/1000
          </div>
        </div>

        {err ? (
          <div className="rounded-md border border-ddo-white/10 bg-ddo-black p-3 text-sm text-ddo-white/70">
            Lütfen tüm alanları geçerli şekilde doldurun.
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="submit"
            className="min-h-[44px] rounded-md border border-ddo-accent/70 px-4 text-sm hover:border-ddo-accent"
          >
            Kopyala
          </button>
          <a
            href={valid ? waUrl : undefined}
            onClick={() => { setTouched(true); sendToTelegram(); }}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "min-h-[44px] rounded-md border px-4 py-3 text-sm text-center flex items-center justify-center",
              valid
                ? "border-ddo-white/10 hover:border-ddo-accent/60"
                : "border-ddo-white/10 opacity-40 pointer-events-none"
            )}
          >
            WhatsApp →
          </a>
          <a
            href={valid ? mailUrl : undefined}
            onClick={() => { setTouched(true); sendToTelegram(); }}
            className={cn(
              "min-h-[44px] rounded-md border px-4 py-3 text-sm text-center flex items-center justify-center",
              valid
                ? "border-ddo-white/10 hover:border-ddo-accent/60"
                : "border-ddo-white/10 opacity-40 pointer-events-none"
            )}
          >
            E-posta →
          </a>
        </div>
      </form>
    </CardSurface>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  type?: string;
}) {
  return (
    <div>
      <div className="mb-1 text-sm text-ddo-white/80">{label}</div>
      <input
        type={type}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full min-h-[44px] rounded-md border border-ddo-white/10 bg-ddo-black px-3 text-sm text-ddo-white/90",
          "placeholder:text-ddo-white/40",
          "focus:outline-none focus:ring-2 focus:ring-ddo-accent/40"
        )}
      />
    </div>
  );
}