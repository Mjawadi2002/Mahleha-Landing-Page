// Local proxy for Bia (demo on your own computer). The key stays in braziliana/website/.env,
// is read here on the server side, and never reaches the browser.
// Run: node braziliana/website/worker/local-proxy.mjs   (listens on http://localhost:8787)
// For the live site, deploy worker/bia-proxy.js to Cloudflare instead.
import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const envFile = join(here, "..", ".env");
const env = { ...process.env };
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const KEY = env.GROQ_API_KEY;
const MODEL = env.GROQ_MODEL || "openai/gpt-oss-120b";
const PORT = Number(env.BIA_PORT || 8787);
const ALLOWED = ["http://localhost:5320", "http://127.0.0.1:5320"];
const UPSTREAM = "https://api.groq.com/openai/v1/chat/completions";

if (!KEY) {
  console.error("No GROQ_API_KEY found. Put it in braziliana/website/.env as GROQ_API_KEY=...");
  process.exit(1);
}

http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const cors = {
    "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  if (req.method === "GET" && req.url === "/health") { res.writeHead(200, { ...cors, "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: true, model: MODEL })); }
  if (req.method !== "POST") { res.writeHead(405, cors); return res.end(); }

  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 100_000) break; }
  let body;
  try { body = JSON.parse(raw); } catch { res.writeHead(400, cors); return res.end("Bad JSON"); }
  const messages = (body.messages || []).slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 6000) }));

  try {
    const up = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      // gpt-oss reasons before answering: keep that hidden and short, stream only the reply
      body: JSON.stringify({ model: MODEL, messages, stream: true, temperature: 0.5, max_completion_tokens: 900,
        ...(MODEL.includes("gpt-oss") ? { include_reasoning: false, reasoning_effort: "low" } : {}) }),
    });
    res.writeHead(up.status, { ...cors, "Content-Type": up.ok ? "text/event-stream" : "application/json", "Cache-Control": "no-cache" });
    if (!up.body) return res.end();
    for await (const chunk of up.body) res.write(chunk);
    res.end();
    if (!up.ok) console.error(`Groq answered ${up.status}`);
  } catch (e) {
    res.writeHead(502, cors); res.end("Upstream error");
    console.error("Upstream error:", e.message);
  }
}).listen(PORT, () => console.log(`Bia proxy on http://localhost:${PORT} (model ${MODEL})`));
