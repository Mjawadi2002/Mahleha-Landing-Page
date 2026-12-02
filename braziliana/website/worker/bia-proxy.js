// Cloudflare Worker: keeps the AI key secret and streams Bia's replies to the website.
// Deploy: `npx wrangler deploy worker/bia-proxy.js --name bia-proxy`
// Secret: `npx wrangler secret put GROQ_API_KEY`
// Set ALLOWED_ORIGIN to the site's address (e.g. https://braziliana.gr) once it is live.
const ALLOWED_ORIGIN = "*";
const UPSTREAM = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    let body;
    try { body = await request.json(); } catch { return new Response("Bad JSON", { status: 400, headers: cors }); }
    // keep requests small and on-topic: only the last few messages, capped length, fixed model
    const messages = (body.messages || []).slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));

    const upstream = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify({ model: MODEL, messages, stream: true, temperature: 0.5, max_completion_tokens: 900,
        include_reasoning: false, reasoning_effort: "low" }),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });
  },
};
