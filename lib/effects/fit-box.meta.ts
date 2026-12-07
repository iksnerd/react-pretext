import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "fit-box",
  name: "Fit to box",
  summary: "Type fills a resizable box at the largest font size that still fits.",
  category: "Layout",
  sampleText: "Set it once and it fits any box. Drag the corner and the largest size that holds every line follows, whatever shape you pull the box into.",
  controls: [
    { type: "range", key: "leading", label: "Line height", min: 0.9, max: 1.4, step: 0.02, default: 1.04 },
    { type: "range", key: "weight", label: "Weight", min: 400, max: 700, step: 100, default: 500 },
    { type: "select", key: "align", label: "Align", options: ["left", "center"], default: "left" },
  ],
  hint: "Drag the corner of the box.",
};
