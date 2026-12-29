export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "Missing Telegram env vars" });
  }

  const { uid, email, name, coins } = req.body || {};
  if (!uid || !email) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const text = [
    "🧧 *YÊU CẦU CẤP LẠI 10.000 XU — BẦU CUA TẾT*",
    `• Người chơi: *${escapeMd(name || email)}*`,
    `• Email: \`${escapeMd(String(email).toLowerCase())}\``,
    `• UID: \`${escapeMd(uid)}\``,
    `• Xu hiện tại: *${Number(coins) || 0}*`,
    `• Thao tác: Vào Firestore → \`rooms/main-room/players/${escapeMd(uid)}\` → cộng \`+10000\` xu.`
  ].join("\n");

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown"
      })
    });

    const data = await tgRes.json();
    if (!tgRes.ok || !data.ok) {
      return res.status(502).json({ error: "Telegram API error", detail: data });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "Network error", detail: String(err) });
  }
}

function escapeMd(s) {
  return String(s).replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
}
