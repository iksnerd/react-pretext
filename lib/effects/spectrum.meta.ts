import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "spectrum",
  name: "Spectrum",
  summary: "A band of accent colour follows the pointer across the paragraph.",
  category: "Pointer",
  sampleText:
    "Ink stays ink until something passes over it. A band of colour travels with the pointer, stains the letters it touches, and leaves the rest alone.",
  hint: "Move the pointer over the text.",
  controls: [
    { type: "range", key: "spread", label: "Spread", min: 40, max: 400, step: 10, default: 160, unit: "px" },
    { type: "select", key: "follow", label: "Follow", options: ["pointer", "line"], default: "pointer" },
  ],
};
