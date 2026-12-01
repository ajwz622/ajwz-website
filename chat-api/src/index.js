// Live chat for Zhen's AI avatar. The browser sends the conversation; this Worker adds the persona
// (built from the site's own content) and asks Claude for a reply in Zhen's voice.
// The API key stays here as a Worker secret. Message text is not logged or stored.
import Anthropic from "@anthropic-ai/sdk";
import { PERSONA } from "./persona.js";

const MAX_TURNS = 16;          // messages per request (user + assistant)
const MAX_CHARS = 600;         // per visitor message
const PER_MIN = 8, PER_DAY = 80; // per visitor IP, best effort (per Worker instance)
const hits = new Map();

function limited(ip) {
  const now = Date.now(), h = hits.get(ip) || { m: [], d: 0, day: Math.floor(now / 864e5) };
  if (h.day !== Math.floor(now / 864e5)) { h.d = 0; h.day = Math.floor(now / 864e5); }
  h.m = h.m.filter((t) => now - t < 6e4);
  if (h.m.length >= PER_MIN || h.d >= PER_DAY) { hits.set(ip, h); return true; }
  h.m.push(now); h.d++; hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return false;
}

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "https://ajwz.com.au,https://www.ajwz.com.au,http://localhost:3000").split(",").map((s) => s.trim()).filter(Boolean);
  return {
    ok: allowed.includes(origin),
    headers: { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : "null", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
  };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

// Accept only a clean, alternating user/assistant history that ends with the visitor.
export function cleanMessages(input) {
  if (!Array.isArray(input) || !input.length) return null;
  const msgs = input.slice(-MAX_TURNS).map((m) => ({ role: m?.role, content: typeof m?.content === "string" ? m.content.trim() : "" }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (m.role !== (i % 2 ? "assistant" : "user") || !m.content) return null;
    if (m.role === "user" && m.content.length > MAX_CHARS) return null;
    if (m.role === "assistant") m.content = m.content.slice(0, 2000);
  }
  return msgs;
}

// The persona ends each reply with <moods>a,b</moods>: the avatar's expressions, in order. Take it off the text.
export const MOODS = ["happy", "wave", "talk", "think", "scan", "confused", "pout", "angry", "sad"];
export function splitMoods(text) {
  let moods = [];
  const m = text.match(/<moods>([^<]*)<\/moods>/i);
  if (m) moods = m[1].split(/[\s,]+/).map((x) => x.toLowerCase()).filter((x) => MOODS.includes(x)).slice(0, 3);
  const reply = text.replace(/<moods>[^<]*<\/moods>/gi, "").replace(/<\/?moods>/gi, "").trim();
  return { reply, moods };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), c = cors(req, env);
    if (url.pathname !== "/chat") return json({ error: "not_found" }, 404, c.headers);
    if (req.method === "OPTIONS") return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers });
    if (req.method !== "POST") return json({ error: "method" }, 405, c.headers);
    if (!c.ok) return json({ error: "origin" }, 403, c.headers);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "not_configured" }, 503, c.headers);
    if (limited(req.headers.get("CF-Connecting-IP") || "unknown")) return json({ error: "rate_limited" }, 429, c.headers);

    let body; try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, c.headers); }
    const messages = cleanMessages(body?.messages);
    if (!messages) return json({ error: "bad_messages" }, 400, c.headers);
    const lang = body?.lang === "zh" ? "zh" : "en";

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 25000 });
    try {
      const res = await client.beta.messages.create({
        model: env.MODEL || "claude-opus-5-5",
        max_tokens: 2000,                         // replies are a few sentences; this also caps cost
        output_config: { effort: "low" },        // chat: fast and cheap; thinking stays adaptive
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",                    // if the model declines, the API retries on a fallback model
        system: [{ type: "text", text: PERSONA, cache_control: { type: "ephemeral" } }],
        messages: [...messages.slice(0, -1), { role: "user", content: `${messages[messages.length - 1].content}\n\n(Site language: ${lang === "zh" ? "Chinese" : "English"})` }]
      });
      if (res.stop_reason === "refusal") return json({ error: "declined" }, 200, c.headers);
      const { reply, moods } = splitMoods(res.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
      if (!reply) return json({ error: "empty" }, 502, c.headers);
      return json({ reply, moods }, 200, c.headers);
    } catch (e) {
      const status = e instanceof Anthropic.RateLimitError ? 429 : e instanceof Anthropic.APIError ? 502 : 500;
      console.log("chat error", status, e?.status ?? "", e?.name ?? "");   // no message content in logs
      return json({ error: "upstream" }, status, c.headers);
    }
  }
};
