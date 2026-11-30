import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timings from "./sample-timings.json";
import { C, FPS, SANS, SERIF } from "./theme";

/**
 * ~30 s voice + product sample: guide narration (synthetic, Kokoro) over the real app recording.
 * Pace: each sentence explains first, the footage plays at <= 2x with the speed shown, and the result holds on screen.
 * Focus rects are in source-frame units (0..1); `ring` marks where to look.
 */
type Lang = "en" | "zh";
interface Shot { from?: number; rate?: number; focus?: [number, number, number]; focus2?: [number, number, number]; ring?: [number, number, number, number]; card?: "intro" | "name" | "promise" }
const SHOTS: Shot[] = [
  { card: "intro" },
  { card: "name" },
  { card: "promise" },
  { from: 1.5, rate: 2, focus: [0, 0, 1] },
  { from: 34.6, rate: 1, focus: [0, 0.1, 0.62], ring: [0.03, 0.66, 0.1, 0.06] },
  { from: 42.5, rate: 1.5, focus: [0, 0.2, 1], focus2: [0.02, 0.5, 0.56], ring: [0.03, 0.78, 0.42, 0.13] },
  { from: 72.6, rate: 1.5, focus: [0.02, 0.52, 0.56], ring: [0.26, 0.76, 0.19, 0.2] },
  { from: 211.5, rate: 1.2, focus: [0, 0, 1] },
];
const TEXT: Record<Lang, string[]> = {
  en: [
    "Hi! I'm Zhen's guide. My voice is synthetic, and so am I.",
    "Zhen Jia is a Technical Project Manager.",
    "She turns complex business needs into delivery that teams can actually act on.",
    "Here's one of her projects: an AI meeting assistant.",
    "The meeting starts.",
    "Every speaker is transcribed, with a timestamp.",
    "And each line is translated: English to Chinese, and Chinese to English.",
    "Nothing reaches Jira or Confluence until a person approves it.",
  ],
  zh: [
    "你好！我是 Zhen 的导览助手，我的声音是合成的。",
    "Zhen Jia 是一名技术项目经理。",
    "她擅长把复杂的业务需求，变成团队可以执行的交付。",
    "来看她的一个项目：AI 会议助手。",
    "会议开始。",
    "每位发言人的话都会被转录，并带上时间戳。",
    "每一句都会翻译：英文译成中文，中文译成英文。",
    "在有人审批之前，任何内容都不会写入 Jira 或 Confluence。",
  ],
};
const T = timings as Record<string, number>;
export const sampleDuration = (lang: Lang) => Math.round((TEXT[lang].reduce((a, _, i) => a + T[`${lang}-${i}`], 0) + 1.2) * FPS);

const WIN = { x: 70, y: 70, w: 1330, h: 831 }; // 16:10 app window
const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const VoiceSample: React.FC<{ lang: Lang }> = ({ lang }) => {
  let at = 0;
  const seq = TEXT[lang].map((_, i) => {
    const d = Math.round(T[`${lang}-${i}`] * FPS);
    const s = { i, from: at, dur: d };
    at += d;
    return s;
  });
  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.ink, background: C.pearl }}>
      <AbsoluteFill style={{ background: "radial-gradient(900px 600px at 85% 10%, #fff1d6 0%, rgba(255,241,214,0) 70%), linear-gradient(180deg,#cfe3ef 0%,#eef3ee 45%,#f7ece6 100%)" }} />
      {/* Soft painted hills (static) */}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <path d="M0 860 C300 800 520 840 760 810 C1040 770 1300 830 1920 790 L1920 1080 L0 1080Z" fill="#d6e6cf" />
        <path d="M0 930 C360 890 700 930 1000 905 C1300 880 1600 920 1920 900 L1920 1080 L0 1080Z" fill="#bcd5b0" />
      </svg>
      {seq.map(({ i, from, dur }) => (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <Audio src={staticFile(`sample/${lang}-${i}.wav`)} />
          <ShotView shot={SHOTS[i]} dur={dur} lang={lang} />
          <Subtitle text={TEXT[lang][i]} />
        </Sequence>
      ))}
      <Guide />
      <div style={{ position: "absolute", left: 24, bottom: 16, fontSize: 16, color: C.muted }}>
        {lang === "en" ? "Synthetic voice (Kokoro) · Real app recording, synthetic meeting · Jira/Confluence shown in mock mode" : "合成语音（Kokoro）· 真实应用录屏，合成会议 · Jira/Confluence 为模拟模式"}
      </div>
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot; dur: number; lang: Lang }> = ({ shot, dur, lang }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 12 });
  if (shot.card) return <Card kind={shot.card} lang={lang} a={a} />;
  const p = interpolate(f, [0, dur * 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const [x0, y0, w0] = shot.focus ?? [0, 0, 1];
  const [x1, y1, w1] = shot.focus2 ?? shot.focus ?? [0, 0, 1];
  const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p, w = w0 + (w1 - w0) * p;
  const ringA = interpolate(f, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 26, overflow: "hidden", background: "#fff", opacity: a, boxShadow: "0 40px 80px -40px rgba(90,29,57,.5), 0 0 0 1px rgba(90,29,57,.12)" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `scale(${1 / w}) translate(${-x * 100}%, ${-y * 100}%)` }}>
        <OffthreadVideo src={staticFile("walkthrough-full.mp4")} trimBefore={Math.round((shot.from ?? 0) * FPS)} playbackRate={shot.rate ?? 1} muted style={{ width: "100%", height: "100%" }} />
        {shot.ring ? (
          <div style={{ position: "absolute", left: `${shot.ring[0] * 100}%`, top: `${shot.ring[1] * 100}%`, width: `${shot.ring[2] * 100}%`, height: `${shot.ring[3] * 100}%`, borderRadius: 14, border: `${3 * w}px solid ${C.gold ?? "#e8b65c"}`, boxShadow: "0 0 0 9999px rgba(58,36,48,.18)", opacity: ringA }} />
        ) : null}
      </div>
      {shot.rate && shot.rate !== 1 ? (
        <div style={{ position: "absolute", right: 16, top: 16, background: C.berry, color: "#fff", fontWeight: 600, fontSize: 18, padding: "6px 14px", borderRadius: 999 }}>{shot.rate}× {lang === "en" ? "speed" : "倍速"}</div>
      ) : null}
    </div>
  );
};

const Card: React.FC<{ kind: "intro" | "name" | "promise"; lang: Lang; a: number }> = ({ kind, lang, a }) => {
  const zh = lang === "zh";
  return (
    <div style={{ position: "absolute", left: WIN.x, top: WIN.y + 150, width: WIN.w, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      {kind === "intro" ? <div style={{ fontFamily: SERIF, fontSize: 96, color: C.berryDeep }}>{zh ? "你好！" : "Hi there!"}</div> : null}
      {kind !== "intro" ? (
        <>
          <div style={{ fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: C.berry, fontWeight: 600 }}>Zhen Jia</div>
          <div style={{ fontSize: 84, fontWeight: 600, color: C.berryDeep, lineHeight: 1.05, marginTop: 12 }}>{zh ? "技术项目经理" : "Technical Project Manager"}</div>
          {kind === "promise" ? <div style={{ fontSize: 34, color: C.muted, marginTop: 22 }}>{zh ? "复杂需求 → 协调有序的交付" : "Complex business needs → coordinated delivery"}</div> : null}
        </>
      ) : null}
    </div>
  );
};

const Subtitle: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: WIN.x, width: WIN.w, top: WIN.y + WIN.h + 30, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ background: "rgba(58,36,48,.86)", color: "#fff", fontSize: 34, fontWeight: 500, padding: "12px 26px", borderRadius: 16, maxWidth: 1240, textAlign: "center", lineHeight: 1.35 }}>{text}</div>
    </div>
  );
};

/** Placeholder until the guide character is approved: a framed slot, clearly labelled. */
const Guide: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 18) * 4;
  return (
    <div style={{ position: "absolute", right: 70, bottom: 110, width: 400, height: 640, borderRadius: 200, background: "linear-gradient(180deg,#fff7f1,#f6dfe5)", boxShadow: "0 30px 60px -30px rgba(90,29,57,.45), 0 0 0 1px rgba(90,29,57,.12)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${bob}px)` }}>
      <div style={{ textAlign: "center", color: C.muted, fontSize: 24, lineHeight: 1.4, padding: 30 }}>
        Guide character
        <br />
        <span style={{ fontSize: 18 }}>(art pending your approval)</span>
      </div>
    </div>
  );
};

export const sampleFps = FPS;
export const easeOut = ease;
