// Routing check for the AI avatar: the same matcher as site/index.html, run on realistic questions.
// Usage: node tests/avatar-routing.cjs   (exit code 1 if any question routes to the wrong answer)
const A = require("../content/avatar.json");
const escRe = (x) => x.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
function match(text) {
  const q = " " + text.toLowerCase().replace(/[’']/g, "'") + " ";
  const hit = (w) => /^[a-z0-9 .'&-]+$/.test(w) ? new RegExp("(^|[^a-z])" + escRe(w) + "([^a-z]|$)").test(q) : q.includes(w);
  let best = null, score = 0;
  A.intents.forEach((x) => { const sc = x.keys.reduce((a, w) => a + (hit(w) ? w.length + 2 : 0), 0); if (sc > score) { score = sc; best = x; } });
  return best ? best.id : "(fallback)";
}
const cases = [["If your project is delayed, what do you do?","delay"],["项目延期了你会怎么处理？","delay"],["What if the client keeps adding features?","scope"],["客户一直加需求怎么办","scope"],["How do you handle conflict between devs and the client?","conflict"],["团队意见不合怎么办","conflict"],["The requirements are really vague, now what?","unclear"],["How do you juggle multiple projects?","priorities"],["How do you manage risk?","risk"],["What's your biggest weakness?","weakness"],["Why should we hire you?","whyhire"],["Tell me about your AI project","ai"],["你的AI作品是什么","ai"],["Do you speak Japanese?","languages"],["你会日语吗","languages"],["What does ESTJ mean for your work?","estj"],["How are you?","howareyou"],["Are you a real person?","whoareyou"],["Tell me about STAR X","starx"],["What did you do at TMGM?","tmgm"],["Can you work remotely?","remote"],["What's your salary expectation?","salary"],["How do you report status to stakeholders?","report"],["Do you use Scrum?","agile"],["How do you use AI at work?","aiwork"],["Tell me about a failure","mistake"],["How do you estimate timelines?","estimate"],["You're so cute!","compliment"],["thanks!","thanks"],["How do you make decisions?","t"],["Are you a planner?","j"],["你的J有多高","j"],["what's your favourite food","(fallback)"]];
let bad = 0; for (const [q, want] of cases) { const got = match(q); if (got !== want) bad++; console.log(`${got === want ? "ok " : "BAD"} ${q} -> ${got}${got === want ? "" : " (want " + want + ")"}`); }
console.log(`${cases.length - bad}/${cases.length} routed correctly`);
process.exitCode = bad ? 1 : 0;
