import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "balanced",
  name: "Balanced headline",
  summary: "A headline set at the narrowest width that keeps its line count, so the last line is not left alone.",
  category: "Layout",
  sampleText: "Design is not only how it looks, it is how the whole thing works",
  controls: [
    { type: "range", key: "width", label: "Width", min: 200, max: 720, step: 10, default: 520, unit: "px" },
    { type: "toggle", key: "balanced", label: "Balanced", default: true },
    { type: "toggle", key: "showWidths", label: "Show line widths", default: true },
  ],
  tileProps: { fontSize: 26 },
};
