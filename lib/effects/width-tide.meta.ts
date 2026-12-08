import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "width-tide",
  name: "Width tide",
  summary: "The paragraph's width rises and falls, and pretext breaks the lines again on every frame.",
  category: "Motion",
  sampleText:
    "A paragraph has no fixed shape. Narrow the column and words slip to the next line. Widen it and they climb back. Every frame is a new set of breaks.",
  controls: [
    { type: "range", key: "period", label: "Period", min: 2, max: 14, step: 1, default: 6, unit: "s" },
    { type: "range", key: "min", label: "Narrowest width", min: 0.3, max: 0.9, step: 0.05, default: 0.45 },
    { type: "toggle", key: "showRuler", label: "Show ruler", default: true },
  ],
  tileProps: { fontSize: 17 },
};
