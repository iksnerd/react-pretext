import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "scatter",
  name: "Scatter",
  summary: "Every character flies out when the pointer arrives and settles back when it leaves.",
  category: "Pointer",
  sampleText:
    "Letters keep their places only by agreement. Walk across the page and the agreement breaks, then returns once you step away.",
  hint: "Hover the text. On touch, tap it.",
  controls: [
    { type: "range", key: "force", label: "Force", min: 10, max: 200, step: 5, default: 70, unit: "px" },
    { type: "range", key: "spin", label: "Spin", min: 0, max: 90, step: 5, default: 30, unit: "deg" },
    { type: "range", key: "settle", label: "Settle", min: 300, max: 1800, step: 50, default: 900, unit: "ms" },
  ],
};
