// Bia's AI connection. Nothing secret is in this file.
// On your computer: the local proxy (worker/local-proxy.mjs) on port 8787 reads the key from .env.
// On Vercel: the Edge Function at /api/bia reads GROQ_API_KEY from the project's environment variables.
// If neither answers, Bia falls back to her scripted answers from the venue's facts.
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

export const CHAT_CONFIG = {
  endpoint: isLocal ? "http://localhost:8787" : "/api/bia",
  model: "openai/gpt-oss-120b", // the server side decides the model; this is informational
};
