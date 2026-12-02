// Bia on Vercel: an Edge Function at /api/bia. The Groq key lives in the project's
// environment variables (GROQ_API_KEY) and never reaches the browser.
export const config = { runtime: "edge" };

const UPSTREAM = "https://api.groq.com/openai/v1/chat/completions";

export default async function handler(req) {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = process.env.GROQ_API_KEY;
  if (!key) return new Response("Bia is not configured", { status: 503 });
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  let body;
  try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
  // small, on-topic requests only: last few messages, capped length, fixed model and limits
  const messages = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
    .filter((m) => ["system", "user", "assistant"].includes(m.role))
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 6000) }));
  if (!messages.length) return new Response("No messages", { status: 400 });

  const up = await fetch(UPSTREAM, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, stream: true, temperature: 0.5, max_completion_tokens: 900,
      ...(model.includes("gpt-oss") ? { include_reasoning: false, reasoning_effort: "low" } : {}) }),
  });
  return new Response(up.body, {
    status: up.status,
    headers: { "Content-Type": up.ok ? "text/event-stream" : "application/json", "Cache-Control": "no-cache" },
  });
}
