// Cloudflare Pages Function: POST /api/contact
// Stores contact inquiries in WAITLIST KV (if bound) and forwards via Resend (if configured).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const esc = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function onRequestPost({ request, env, waitUntil }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: "Invalid request body." }, 400);
  }

  const name = String(body?.name || "").trim().slice(0, 120);
  const email = String(body?.email || "").trim().toLowerCase().slice(0, 254);
  const topic = String(body?.topic || "General").trim().slice(0, 48);
  const message = String(body?.message || "").trim().slice(0, 2000);

  if (!name || !email || !EMAIL_RE.test(email) || !message) {
    return json(
      { ok: false, message: "Please fill in your name, a valid email, and a message." },
      400,
    );
  }

  const record = {
    name,
    email,
    topic,
    message,
    sentAt: new Date().toISOString(),
  };

  if (env.WAITLIST) {
    const key = `contact:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    await env.WAITLIST.put(key, JSON.stringify(record));
  }

  if (env.RESEND_API_KEY) {
    waitUntil(
      forwardContactEmail(env, record).catch((err) =>
        console.error("[contact-mail] failed:", err.message),
      ),
    );
  } else if (!env.WAITLIST) {
    return json({ ok: false, message: "Contact service not configured." }, 503);
  }

  return json({ ok: true, message: "Message received! Team Zentra will reply soon." });
}

export function onRequest() {
  return json({ ok: false, message: "Not found" }, 404);
}

async function forwardContactEmail(env, { name, email, topic, message, sentAt }) {
  const to = env.CONTACT_TO || "fidallycompanion@gmail.com";
  const text = `Topic: ${topic}\nName: ${name}\nEmail: ${email}\nSent: ${sentAt}\n\n${message}\n`;
  const html = `
  <div style="font-family:Arial,sans-serif;background:#040a1e;padding:28px;color:#e8eeff">
    <div style="max-width:540px;margin:auto;background:#0e1c44;border:1px solid #1e3370;border-radius:16px;padding:28px">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;color:#38bdf8;text-transform:uppercase">${esc(topic)}</p>
      <h2 style="margin:0 0 16px;color:#ffffff">New FIDALLY Contact Message</h2>
      <p style="margin:0 0 6px;color:#cbd5f5"><strong>From:</strong> ${esc(name)} (&lt;${esc(email)}&gt;)</p>
      <div style="margin-top:16px;padding:16px;border-radius:10px;background:#07122e;border:1px solid #1e3a8a;color:#edf2ff;white-space:pre-wrap;line-height:1.6">${esc(message)}</div>
      <p style="margin-top:20px;font-size:12px;color:#94a3b8">FIDALLY · Zentra Technologies · ${esc(sentAt)}</p>
    </div>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.MAIL_FROM || "FIDALLY <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `[${topic}] FIDALLY Inquiry from ${name}`,
      text,
      html,
    }),
  });
  if (!res.ok) throw new Error("Resend " + res.status + ": " + (await res.text()));
}
