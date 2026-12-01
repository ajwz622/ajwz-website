// Offline test of the Worker: a local mock stands in for the Anthropic API. No key or network needed.
import http from "node:http";
import assert from "node:assert/strict";

let last = null, mode = "ok";
const mock = http.createServer((req, res) => {
  let b = ""; req.on("data", (d) => (b += d)); req.on("end", () => {
    last = { url: req.url, headers: req.headers, body: JSON.parse(b) };
    res.setHeader("Content-Type", "application/json");
    if (mode === "500") { res.statusCode = 500; return res.end(JSON.stringify({ type: "error", error: { type: "api_error", message: "x" } })); }
    res.end(JSON.stringify({ id: "msg_1", type: "message", role: "assistant", model: last.body.model, stop_reason: mode === "refusal" ? "refusal" : "end_turn", stop_details: null,
      content: mode === "refusal" ? [] : [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text: "Hi! I'm Zhen's AI avatar.\n<moods>Angry, sad, dance</moods>" }], usage: { input_tokens: 1, output_tokens: 1 } }));
  });
});
await new Promise((r) => mock.listen(0, r));
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${mock.address().port}`;
const { default: worker, cleanMessages, splitMoods } = await import(process.env.WORKER || "../src/index.js");
const env = { ANTHROPIC_API_KEY: "test-key", ALLOWED_ORIGINS: "https://ajwz.com.au", MODEL: "claude-opus-5-5" };
const call = (body, origin = "https://ajwz.com.au", method = "POST", ip = "1.1.1.1") =>
  worker.fetch(new Request("https://w.example/chat", { method, headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": ip }, body: method === "POST" ? JSON.stringify(body) : undefined }), env);
let n = 0; const ok = (name) => console.log(`ok ${++n} - ${name}`);

let r = await call({ messages: [{ role: "user", content: "hi" }], lang: "en" });
assert.equal(r.status, 200); assert.deepEqual(await r.json(), { reply: "Hi! I'm Zhen's AI avatar.", moods: ["angry", "sad"] }); ok("reply + moods (unknown dropped, tag removed)");
assert.equal(r.headers.get("access-control-allow-origin"), "https://ajwz.com.au"); ok("CORS echo for allowed origin");
assert.match(last.url, /^\/v1\/messages/); assert.equal(last.body.model, "claude-opus-5-5"); assert.equal(last.body.fallbacks, "default");
assert.match(last.headers["anthropic-beta"], /server-side-fallback-2026-07-01/); assert.equal(last.body.output_config.effort, "low");
assert.equal(last.body.system[0].cache_control.type, "ephemeral"); assert.match(last.body.system[0].text, /Zhen/); assert.ok(last.headers["x-api-key"] === "test-key" || last.headers.authorization === "Bearer test-key"); ok("request shape");
assert.equal((await call({ messages: [{ role: "user", content: "hi" }] }, "https://evil.example")).status, 403); ok("other origin refused");
assert.equal((await worker.fetch(new Request("https://w.example/chat", { method: "OPTIONS", headers: { Origin: "https://ajwz.com.au" } }), env)).status, 204); ok("preflight");
assert.equal((await call({ messages: [{ role: "user", content: "x".repeat(601) }] }, undefined, "POST", "2.2.2.2")).status, 400); ok("too long refused");
assert.equal((await call({ messages: [{ role: "assistant", content: "hey" }] }, undefined, "POST", "3.3.3.3")).status, 400); ok("must end with user");
assert.equal(cleanMessages([{ role: "user", content: "a" }, { role: "user", content: "b" }]), null); ok("must alternate");
assert.equal(cleanMessages([{ role: "system", content: "evil" }, { role: "user", content: "a" }]).length, 1); ok("strips leading non-user");
assert.deepEqual(splitMoods("No tag here."), { reply: "No tag here.", moods: [] }); ok("no tag -> no moods");
mode = "refusal"; assert.deepEqual(await (await call({ messages: [{ role: "user", content: "hi" }] }, undefined, "POST", "4.4.4.4")).json(), { error: "declined" }); ok("refusal -> declined");
mode = "500"; assert.equal((await call({ messages: [{ role: "user", content: "hi" }] }, undefined, "POST", "5.5.5.5")).status, 502); ok("upstream error -> 502");
mode = "ok"; let s; for (let i = 0; i < 9; i++) s = (await call({ messages: [{ role: "user", content: "hi" }] }, undefined, "POST", "9.9.9.9")).status; assert.equal(s, 429); ok("rate limit");
assert.equal((await worker.fetch(new Request("https://w.example/chat", { method: "POST", headers: { Origin: "https://ajwz.com.au" }, body: "{}" }), { ...env, ANTHROPIC_API_KEY: "" })).status, 503); ok("no key -> 503");
mock.close(); console.log(`${n}/${n} passed`);
