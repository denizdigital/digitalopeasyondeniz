"use client";

import { useMemo, useState } from "react";
import CardSurface from "@/components/CardSurface";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/constants";

type Step = {
  key: string;
  title: string;
  hint?: string;
  type: "choice" | "text";
  choices?: string[];
  placeholder?: string;
};

const STEPS: Step[] = [
  {
    key: "sector",
    title: "Sektör",
    hint: "Kısa yaz.",
    type: "text",
    placeholder: "örn: nail studio / taşımacılık / iklimlendirme",
  },
  {
    key: "primaryGoal",
    title: "Ana hedef",
    type: "choice",
    choices: ["Satış", "Randevu", "Görünürlük", "Düzenli içerik", "Ölçüm/raporlama"],
  },
  {
    key: "currentState",
    title: "Mevcut durum",
    type: "choice",
    choices: [
      "Yeni başlıyorum",
      "Var ama dağınık",
      "Var ama ölçümsüz",
      "Var ama sonuç zayıf",
      "Var ve düzenli (iyileştirme istiyorum)",
    ],
  },
  {
    key: "assets",
    title: "Elinizde olanlar",
    hint: "Birini seç; detay sonra.",
    type: "choice",
    choices: ["Site var", "Instagram var", "Reklam geçmişi var", "Hiçbiri yok"],
  },
  {
    key: "mainProblem",
    title: "En net problem",
    type: "text",
    placeholder: "örn: reklam harcıyorum ama dönüş yok / içerik var ama düzen yok",
  },
  {
    key: "timeline",
    title: "Zaman",
    type: "choice",
    choices: ["Acil (1–7 gün)", "Kısa (2–4 hafta)", "Normal (1–2 ay)"],
  },
];

function buildSummary(payload: Record<string, string>) {
  const lines = [
    "DDO — Detaylı Teşhis (Test)",
    `Sektör: ${payload.sector || "-"}`,
    `Ana hedef: ${payload.primaryGoal || "-"}`,
    `Mevcut durum: ${payload.currentState || "-"}`,
    `Elinizde olanlar: ${payload.assets || "-"}`,
    `Problem: ${payload.mainProblem || "-"}`,
    `Zaman: ${payload.timeline || "-"}`,
  ];
  return lines.join("\n");
}

export default function StartDetailedTest() {
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const canNext = useMemo(() => {
    const v = values[step.key];
    return Boolean(v && v.trim().length > 0);
  }, [step.key, values]);

  const summary = useMemo(() => buildSummary(values), [values]);

  // --- TELEGRAM GÖNDERİM FONKSİYONU ---
  const sendToTelegram = async () => {
    try {
      // ÖNEMLİ: Localhost ise API'yi, değilse PHP'yi kullan
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const endpoint = isLocal ? '/api/telegram' : '/telegram.php';

      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'ANALYSIS_TEST',
          name: "Anonim Ziyaretçi",
          phone: "Belirtilmedi",
          business: values["sector"] || "Belirtilmedi",
          answers: summary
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
    const subject = encodeURIComponent("DDO — Detaylı Teşhis");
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

  return (
    <CardSurface className="p-5 sm:p-6">
      <div className="text-xs tracking-wide text-dim">DETAYLI TEŞHİS (TEST)</div>

      <div className="mt-4">
        <div className="text-sm font-semibold">{step.title}</div>
        {step.hint ? <div className="mt-1 text-xs text-dim">{step.hint}</div> : null}
      </div>

      <div className="mt-4">
        {step.type === "choice" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {step.choices!.map((c) => {
              const active = values[step.key] === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValues((p) => ({ ...p, [step.key]: c }))}
                  className={cn(
                    "min-h-[44px] rounded-md border px-3 text-left text-sm",
                    "focus:outline-none focus:ring-2 focus:ring-ddo-accent/40",
                    "motion-reduce:transition-none",
                    active ? "border-ddo-accent/70" : "border-ddo-white/10 hover:border-ddo-accent/60"
                  )}
                >
                  {c}
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            value={values[step.key] || ""}
            onChange={(e) => setValues((p) => ({ ...p, [step.key]: e.target.value }))}
            rows={4}
            placeholder={step.placeholder}
            className={cn(
              "w-full rounded-md border border-ddo-white/10 bg-ddo-black px-3 py-3 text-sm text-ddo-white/90",
              "placeholder:text-ddo-white/40",
              "focus:outline-none focus:ring-2 focus:ring-ddo-accent/40"
            )}
          />
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
          className={cn(
            "min-h-[44px] rounded-md border px-4 text-sm",
            "border-ddo-white/10 text-ddo-white",
            stepIndex === 0 ? "opacity-40" : "hover:border-ddo-accent/60"
          )}
        >
          Geri
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => canNext && setStepIndex((i) => i + 1)}
            disabled={!canNext}
            className={cn(
              "min-h-[44px] rounded-md border px-4 text-sm",
              canNext ? "border-ddo-accent/70 hover:border-ddo-accent" : "border-ddo-white/10 opacity-40"
            )}
          >
            İleri
          </button>
        ) : (
          <button
            type="button"
            onClick={copy}
            className="min-h-[44px] rounded-md border border-ddo-accent/70 px-4 text-sm hover:border-ddo-accent"
          >
            Kopyala
          </button>
        )}
      </div>

      {isLast ? (
        <div className="mt-5 space-y-3 border-t border-ddo-white/10 pt-5">
          <div className="text-sm font-semibold">Özet</div>
          <pre className="whitespace-pre-wrap rounded-md border border-ddo-white/10 bg-ddo-black p-4 text-xs text-ddo-white/80">
            {summary}
          </pre>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <a
              href={waUrl}
              onClick={sendToTelegram}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] rounded-md border border-ddo-white/10 px-4 py-3 text-sm hover:border-ddo-accent/60 focus:outline-none focus:ring-2 focus:ring-ddo-accent/40 block text-center flex items-center justify-center"
            >
              WhatsApp’ta gönder →
            </a>
            <a
              href={mailUrl}
              onClick={sendToTelegram}
              className="min-h-[44px] rounded-md border border-ddo-white/10 px-4 py-3 text-sm hover:border-ddo-accent/60 focus:outline-none focus:ring-2 focus:ring-ddo-accent/40 block text-center flex items-center justify-center"
            >
              E-posta taslağı →
            </a>
          </div>
        </div>
      ) : null}
    </CardSurface>
  );
}