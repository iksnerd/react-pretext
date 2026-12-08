import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "stone-flow",
  name: "Stone flow",
  summary: "Text flows around a circle you drag across the paragraph.",
  category: "Pointer",
  sampleText:
    "A paragraph is a column of water, and the circle is a stone set down in it. Every line that meets the stone chooses a side, and most of them take both. Drag the stone anywhere and the words find their way around it.",
  hint: "Drag the circle, or focus it and use the arrow keys.",
  controls: [
    { type: "range", key: "radius", label: "Radius", min: 30, max: 120, step: 2, default: 64, unit: "px" },
    { type: "range", key: "gap", label: "Gap", min: 4, max: 40, step: 1, default: 14, unit: "px" },
  ],
  tileProps: { radius: 40, fontSize: 16 },
};
