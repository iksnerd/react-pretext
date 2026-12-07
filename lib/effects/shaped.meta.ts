import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "shaped",
  name: "Shaped text",
  summary: "Text set into a circle, diamond or wave, with each row given its own width.",
  category: "Layout",
  sampleText:
    "Text can take any shape you imagine. Each row gets its own maximum width, and the text flows down through the shape like water filling a vessel, one measured line at a time.",
  controls: [
    { type: "select", key: "shape", label: "Shape", options: ["circle", "diamond", "wave"], default: "circle" },
    { type: "toggle", key: "outline", label: "Show outline", default: true },
  ],
};
