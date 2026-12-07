import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "line-reveal",
  name: "Line reveal",
  summary: "Each line slides in and fades up after the one before it, once, when the text scrolls into view.",
  category: "Reveal",
  sampleText:
    "A good paragraph arrives the way a speaker walks to a lectern: one step, then the next, until the whole room is looking at the same place.",
  controls: [
    { type: "range", key: "stagger", label: "Stagger", min: 20, max: 200, step: 5, default: 90, unit: "ms" },
    { type: "select", key: "direction", label: "Direction", options: ["up", "left", "alternate"], default: "up" },
    { type: "range", key: "distance", label: "Distance", min: 8, max: 80, step: 1, default: 28, unit: "px" },
  ],
  hint: "Click the text to play it again.",
};
