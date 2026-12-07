import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "blur-stack",
  name: "Blur stack",
  summary: "Each line sharpens out of blur and a slight shrink, top to bottom, once, when the text scrolls into view.",
  category: "Reveal",
  sampleText:
    "Memory works like a lens being turned. The first line comes clear, the next follows, and by the last one you forget anything was ever soft.",
  controls: [
    { type: "range", key: "blur", label: "Blur", min: 0, max: 24, step: 1, default: 10, unit: "px" },
    { type: "range", key: "stagger", label: "Stagger", min: 40, max: 300, step: 5, default: 120, unit: "ms" },
    { type: "range", key: "scale", label: "Start scale", min: 0.8, max: 1, step: 0.01, default: 0.92 },
  ],
  hint: "Click the text to play it again.",
};
