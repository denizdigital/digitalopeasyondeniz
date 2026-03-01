import { NextResponse } from "next/server";

export const runtime = "nodejs"; // bazen edge ortamında farklı davranışları engellemek için

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

// Telegram HTML parse_mode için kritik: kullanıcı girdisini escape etmezsen 400 yiyebilirsin
function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeText(v: unknown) {
  if (v === null || v === undefined) return "";
  return String(v);
}

function formatAnswers(answers: unknown) {
  if (!answers) return "Yok";
  if (typeof answers === "string") return answers;
  try {
    return JSON.stringify(answers, null, 2);
  } catch {
    return String(answers);
  }
}

export async function POST(request: Request) {
  const reqId = crypto.randomUUID();

  try {
    console.log(`[${reqId}] /api/telegram HIT`);

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      console.error(`[${reqId}] Missing env TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID`);
      return NextResponse.json(
        { ok: false, error: "Server env missing", reqId },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      console.error(`[${reqId}] Invalid JSON body`);
      return NextResponse.json(
        { ok: false, error: "Invalid JSON body", reqId },
        { status: 400 }
      );
    }

    const type = safeText((body as any).type);

    // Kullanıcıdan gelen tüm metinleri escape et (HTML parse_mode güvenliği)
    const name = escapeHtml(safeText((body as any).name));
    const phone = escapeHtml(safeText((body as any).phone));
    const business = escapeHtml(safeText((body as any).business));
    const message = escapeHtml(safeText((body as any).message));
    const email = escapeHtml(safeText((body as any).email));
    const answers = escapeHtml(formatAnswers((body as any).answers));

    let text = "";

    if (type === "QUICK_OFFER") {
      text =
        `🔥 <b>YENİ HIZLI TEKLİF!</b>\n\n` +
        `👤 <b>Ad Soyad:</b> ${name || "-"}\n` +
        `📞 <b>Telefon:</b> ${phone || "-"}\n` +
        `🏢 <b>İşletme:</b> ${business || "Belirtilmedi"}\n` +
        `📝 <b>İhtiyaç/Mesaj:</b>\n${message || "-"}`;
    } else if (type === "ANALYSIS_TEST") {
      text =
        `📊 <b>DETAYLI ANALİZ RAPORU</b>\n\n` +
        `👤 <b>Ad Soyad:</b> ${name || "-"}\n` +
        `📞 <b>Telefon:</b> ${phone || "-"}\n` +
        `🏢 <b>İşletme:</b> ${business || "Belirtilmedi"}\n\n` +
        `🔻 <b>TEST CEVAPLARI:</b>\n--------------------------------\n${answers}\n--------------------------------`;
    } else {
      text =
        `📩 <b>YENİ İLETİŞİM MESAJI</b>\n\n` +
        `👤 <b>Ad Soyad:</b> ${name || "-"}\n` +
        `📧 <b>Email:</b> ${email || "Yok"}\n` +
        `📝 <b>Mesaj:</b>\n${message || "-"}`;
    }

    // Telegram sendMessage pratik limit ~4096. Güvenli tarafta kal.
    if (text.length > 3800) {
      text = text.slice(0, 3800) + "\n\n…(kısaltıldı)";
    }

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const tgRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID, // sayı gibi görünse de string sorun değil
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    const tgText = await tgRes.text();

    if (!tgRes.ok) {
      console.error(`[${reqId}] Telegram API Error:`, tgRes.status, tgText);
      return NextResponse.json(
        { ok: false, error: "Telegram Error", status: tgRes.status, details: tgText, reqId },
        { status: 500 }
      );
    }

    console.log(`[${reqId}] Telegram OK`);
    return NextResponse.json({ ok: true, reqId, telegram: tgText });
  } catch (e: any) {
    console.error(`[${reqId}] Route Error:`, e?.message || e);
    return NextResponse.json(
      { ok: false, error: "Server Error", details: e?.message || String(e), reqId },
      { status: 500 }
    );
  }
}