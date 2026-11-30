import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FPS, SANS, SERIF } from "./theme";
import { PREVIEW_SCENES, type Scene } from "./scenes";

/**
 * Home preview: "meeting start → bilingual transcript → live summary".
 * Every pixel inside the window is the real app, recorded by portfolio/capture/walkthrough.cjs.
 * Only time is changed (speed labels are shown on screen) and the camera zooms.
 */
export const INTRO_S = 2.6;
export const OUTRO_S = 2.4;
export const previewDuration = () => Math.round((INTRO_S + PREVIEW_SCENES.reduce((a, s) => a + s.dur, 0) + OUTRO_S) * FPS);

const WIN = { x: 160, y: 44, w: 1600, h: 1000 };
const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const Preview: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const introF = Math.round(INTRO_S * FPS);
  const outroF = Math.round(OUTRO_S * FPS);
  let cursor = introF;
  const starts = PREVIEW_SCENES.map((s) => {
    const at = cursor;
    cursor += Math.round(s.dur * FPS);
    return at;
  });
  const winIn = interpolate(frame, [introF - 18, introF + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const winOut = interpolate(frame, [durationInFrames - outroF, durationInFrames - outroF + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const current = PREVIEW_SCENES.findIndex((_, i) => frame >= starts[i] && frame < starts[i] + Math.round(PREVIEW_SCENES[i].dur * FPS));

  return (
    <AbsoluteFill style={{ background: C.pearl, fontFamily: SANS, color: C.ink }}>
      <Backdrop />
      <Intro until={introF} />
      <AbsoluteFill
        style={{
          opacity: winIn * (1 - winOut * 0.85),
          transform: `translateY(${(1 - winIn) * 60}px) scale(${0.96 + 0.04 * winIn - winOut * 0.04})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: WIN.x,
            top: WIN.y,
            width: WIN.w,
            height: WIN.h,
            borderRadius: 30,
            overflow: "hidden",
            background: "#fff",
            boxShadow: "0 40px 90px -40px rgba(122,40,76,.45), 0 0 0 1px rgba(168,50,94,.12)",
          }}
        >
          {PREVIEW_SCENES.map((s, i) => (
            <Sequence key={i} from={starts[i]} durationInFrames={Math.round(s.dur * FPS) + (i < PREVIEW_SCENES.length - 1 ? 0 : outroF)} layout="none">
              <SceneVideo scene={s} />
            </Sequence>
          ))}
        </div>
        {current >= 0 ? <SceneChrome scene={PREVIEW_SCENES[current]} index={current} localFrame={frame - starts[current]} /> : null}
      </AbsoluteFill>
      <Outro from={durationInFrames - outroF} />
    </AbsoluteFill>
  );
};

/** Static, cheap background: two soft radial gradients, no blur filters. */
const Backdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 12% 0%, ${C.mist} 0%, rgba(244,228,233,0) 70%), radial-gradient(900px 600px at 100% 100%, ${C.roseSoft} 0%, rgba(243,205,216,0) 70%), ${C.pearl}`,
    }}
  />
);

const SceneVideo: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const total = Math.round(scene.dur * FPS);
  const p = interpolate(f, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const [x0, y0, w0] = scene.focus[0];
  const [x1, y1, w1] = scene.focus[1] ?? scene.focus[0];
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p;
  const w = w0 + (w1 - w0) * p;
  const scale = 1 / w;
  const fade = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `scale(${scale}) translate(${-x * 100}%, ${-y * 100}%)` }}>
        <OffthreadVideo
          src={staticFile("walkthrough-full.mp4")}
          trimBefore={Math.round(scene.from * FPS)}
          playbackRate={(scene.to - scene.from) / scene.dur}
          muted
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
    </AbsoluteFill>
  );
};

const STEPS = ["Meeting start", "Bilingual transcript", "Live summary"];

const SceneChrome: React.FC<{ scene: Scene; index: number; localFrame: number }> = ({ scene, localFrame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: localFrame, fps, config: { damping: 200 }, durationInFrames: 14 });
  return (
    <>
      {/* Mode + speed chips, top-right of the window */}
      <div style={{ position: "absolute", top: WIN.y + 22, right: 1920 - WIN.x - WIN.w + 22, display: "flex", gap: 10 }}>
        <Chip tone="ink">Real app · synthetic meeting</Chip>
        {scene.speed ? <Chip tone="berry">{scene.speed}</Chip> : null}
      </div>
      {/* Caption pill, overlapping the window's bottom edge */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: WIN.y + WIN.h - 34,
          transform: `translateX(-50%) translateY(${(1 - pop) * 14}px)`,
          opacity: pop,
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "18px 30px 18px 22px",
          borderRadius: 999,
          background: "rgba(255,255,255,.96)",
          boxShadow: "0 18px 40px -20px rgba(122,40,76,.45), 0 0 0 1px rgba(168,50,94,.14)",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ display: "flex", gap: 6 }}>
          {STEPS.map((s, i) => (
            <div
              key={s}
              title={s}
              style={{
                width: i === scene.step ? 34 : 10,
                height: 10,
                borderRadius: 999,
                background: i <= scene.step ? C.berry : C.roseSoft,
              }}
            />
          ))}
        </div>
        <div>
          <div style={{ fontSize: 15, letterSpacing: 1.6, textTransform: "uppercase", color: C.berry, fontWeight: 600 }}>{STEPS[scene.step]}</div>
          <div style={{ fontSize: 27, fontWeight: 500, color: C.ink, marginTop: 2 }}>{scene.caption}</div>
          <div style={{ fontSize: 20, color: C.muted, marginTop: 2 }}>{scene.captionZh}</div>
        </div>
      </div>
    </>
  );
};

const Chip: React.FC<{ tone: "ink" | "berry"; children: React.ReactNode }> = ({ tone, children }) => (
  <div
    style={{
      fontSize: 18,
      fontWeight: 600,
      padding: "8px 16px",
      borderRadius: 999,
      color: tone === "berry" ? "#fff" : C.berryDeep,
      background: tone === "berry" ? C.berry : "rgba(255,255,255,.94)",
      boxShadow: "0 0 0 1px rgba(168,50,94,.18), 0 8px 20px -12px rgba(122,40,76,.5)",
    }}
  >
    {children}
  </div>
);

const Intro: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f > until + 6) return null;
  const a = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 22 });
  const out = interpolate(f, [until - 16, until], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
      <div style={{ textAlign: "center", transform: `translateY(${(1 - a) * 24}px)`, opacity: a }}>
        <div style={{ fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: C.berry, fontWeight: 600 }}>Real app recording · synthetic meeting</div>
        <div style={{ fontFamily: SERIF, fontSize: 112, lineHeight: 1.05, color: C.berryDeep, marginTop: 18 }}>
          From the first word <span style={{ fontStyle: "italic" }}>to a live summary</span>
        </div>
        <div style={{ fontSize: 30, color: C.muted, marginTop: 22 }}>Meeting start → bilingual transcript → live summary</div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (f < 0) return null;
  const a = spring({ frame: f - 8, fps, config: { damping: 200 }, durationInFrames: 20 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 84, color: C.berryDeep }}>Then: review, approve, deliver.</div>
        <div style={{ fontSize: 28, color: C.muted, marginTop: 16 }}>Full walkthrough: 9 chapters · Jira, Confluence and email are mock systems</div>
      </div>
    </AbsoluteFill>
  );
};
