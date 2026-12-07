import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "magnet-lines",
  name: "Magnet lines",
  summary: "Each line leans toward the pointer, or away from it, by how close the pointer is.",
  category: "Pointer",
  sampleText:
    "A line of type has no idea where you are until you come near it. Then it leans in, grows a little, and lets go the moment you leave.",
  hint: "Move the pointer over the text.",
  controls: [
    { type: "range", key: "strength", label: "Strength", min: 4, max: 60, step: 1, default: 24, unit: "px" },
    { type: "range", key: "radius", label: "Radius", min: 60, max: 400, step: 10, default: 180, unit: "px" },
    { type: "select", key: "mode", label: "Mode", options: ["attract", "repel"], default: "attract" },
  ],
};
