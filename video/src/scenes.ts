import markers from "./walkthrough-markers.json";

/** Focus rect on the source frame, normalised: [x, y, width]; height follows the 16:10 aspect. */
export type Focus = [number, number, number];
export interface Scene {
  step: 0 | 1 | 2;
  from: number; // seconds in walkthrough-full.mp4
  to: number;
  dur: number; // seconds on screen
  caption: string;
  captionZh: string;
  speed?: string; // shown on screen whenever time is changed
  focus: [Focus, Focus?];
}

const at = (label: string): number => {
  const m = (markers.markers as { label: string; t: number }[]).find((x) => x.label.startsWith(label));
  if (!m) throw new Error(`marker not found: ${label}`);
  return m.t;
};
const speed = (from: number, to: number, dur: number) => `${Math.round(((to - from) / dur) * 10) / 10}× speed`;
const scene = (s: Omit<Scene, "speed"> & { replay?: boolean }): Scene => {
  const label = speed(s.from, s.to, s.dur);
  return { ...s, speed: s.replay ? `${label} · script replayed at 3×` : label };
};

const tTitle = at("Title, date");
const tPeople = at("Participants");
const tLang = at("Languages");
const tSource = at("Choose the demo source");
const tStart = at("Start meeting");
const tLive = at("Live:");
const tCode = at("Code-switched");
const tMind = at("Mind map grows");
const tConfirm = at("Confirm speaker");

export const PREVIEW_SCENES: Scene[] = [
  scene({ step: 0, from: tTitle, to: tLang, dur: 3.4, caption: "New meeting: title, date, time zone, six participants", captionZh: "新建会议：标题、日期、时区、六位参会人", focus: [[0.05, 0.04, 0.82], [0.06, 0.06, 0.8]] }),
  scene({ step: 0, from: tLang, to: tSource, dur: 1.8, caption: "Live translation in both directions", captionZh: "实时双向翻译", focus: [[0.06, 0.1, 0.8]] }),
  scene({ step: 0, from: tSource, to: tLive, dur: 3.0, caption: "Declared source: a synthetic script, no audio recorded", captionZh: "明确声明来源：合成脚本，不录制音频", focus: [[0.0, 0.0, 1]] }),
  scene({ step: 1, from: tLive, to: tCode, dur: 4.2, replay: true, caption: "Speakers, timestamps, original and translation side by side", captionZh: "说话人、时间戳、原文与译文并排", focus: [[0.0, 0.0, 1], [0.02, 0.34, 0.66]] }),
  scene({ step: 1, from: tCode, to: tMind, dur: 4.6, replay: true, caption: "Code-switched speech: Chinese ↔ English", captionZh: "中英混说，双向翻译", focus: [[0.02, 0.34, 0.66]] }),
  scene({ step: 2, from: tMind, to: tConfirm, dur: 4.4, replay: true, caption: "The live summary refreshes during the meeting and flags when it falls behind", captionZh: "实时摘要在会中刷新，落后于转录时会提示", focus: [[0.4, 0.3, 0.6], [0.4, 0.3, 0.6]] }),
];
