// netlify/functions/send.js
exports.handler = async (event) => {
  // Разрешаем только POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  // CORS-заголовки (можно ограничить вашым доменом вместо *)
  const headers = {
    "Access-Control-Allow-Origin": "https://elsanketa.netlify.app",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  // Обработка preflight-запроса
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  // Читаем URL вебхука из переменной окружения (на сервере, не в браузере!)
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Webhook not configured" }) };
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Discord: ${res.status} ${text}`);
    }

    // Возвращаем ID сообщения (если нужно для номера заявки)
    const data = await res.json().catch(() => ({}));
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, id: data.id || null }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ ok: false, error: err.message }),
    };
  }
};