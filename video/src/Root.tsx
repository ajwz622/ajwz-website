import React from "react";
import { Composition } from "remotion";
import { Preview, previewDuration } from "./Preview";
import { FPS } from "./theme";
import { VoiceSample, sampleDuration } from "./VoiceSample";

export const Root: React.FC = () => (
  <>
    <Composition id="HomePreview" component={Preview} durationInFrames={previewDuration()} fps={FPS} width={1920} height={1200} />
    <Composition id="VoiceSampleEN" component={VoiceSample} defaultProps={{ lang: "en" as const }} durationInFrames={sampleDuration("en")} fps={FPS} width={1920} height={1080} />
    <Composition id="VoiceSampleZH" component={VoiceSample} defaultProps={{ lang: "zh" as const }} durationInFrames={sampleDuration("zh")} fps={FPS} width={1920} height={1080} />
  </>
);
