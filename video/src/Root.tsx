import React from "react";
import { Composition } from "remotion";
import { Preview, previewDuration } from "./Preview";
import { FPS } from "./theme";

export const Root: React.FC = () => (
  <>
    <Composition id="HomePreview" component={Preview} durationInFrames={previewDuration()} fps={FPS} width={1920} height={1200} />
  </>
);
