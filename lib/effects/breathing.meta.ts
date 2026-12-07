import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "breathing",
  name: "Breathing",
  summary: "Line opacity rises and falls in a slow wave that travels down the paragraph.",
  category: "Reveal",
  sampleText:
    "Sit still and the page begins to move. Light drifts from one line to the next, a slow tide that rises, passes, and rises again.",
  controls: [
    { type: "range", key: "period", label: "Period", min: 1, max: 8, step: 0.5, default: 4, unit: "s" },
    { type: "range", key: "spread", label: "Spread", min: 0.02, max: 0.4, step: 0.01, default: 0.12 },
    { type: "range", key: "depth", label: "Depth", min: 0.1, max: 0.9, step: 0.05, default: 0.35 },
  ],
};
