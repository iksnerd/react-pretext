import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "ink-sweep",
  name: "Ink sweep",
  summary: "A band of accent colour sweeps across text drawn on a canvas, using line breaks from pretext.",
  category: "Motion",
  sampleText:
    "Ink settles into the paper one line at a time. A band of colour passes over the page, lights each word for a moment, and leaves it as it was.",
  controls: [
    { type: "range", key: "speed", label: "Speed", min: 40, max: 600, step: 10, default: 220, unit: "px/s" },
    { type: "range", key: "band", label: "Band width", min: 60, max: 500, step: 10, default: 200, unit: "px" },
  ],
};
