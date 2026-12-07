"use client";

import { useEffect, useMemo, useRef } from "react";
import { layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
  useInView,
  useReducedMotion,
} from "./shared";
import type { BaseEffectProps } from "./types";

export type InkSweepProps = BaseEffectProps & {
  /** Sweep speed in px per second. */
  speed?: number;
  /** Width of the accent band in px. */
  band?: number;
};
const LINE_HEIGHT_RATIO = 1.4;

export function InkSweep({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 28,
  className,
  speed = 220,
  band = 200,
}: InkSweepProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = useContainerWidth(wrapperRef);
  const inView = useInView(wrapperRef);
  const reducedMotion = useReducedMotion();
  const font = fontString(fontSize, fontFamily);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const animate = inView && !reducedMotion;

  const lines = useMemo(() => {
    if (!ready || width <= 0 || text === "") return [];
    return layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
  }, [ready, width, text, font, lineHeight]);

  const height = lines.length * lineHeight;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || lines.length === 0) return;

    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.font = font;
    context.textBaseline = "middle";

    const styles = getComputedStyle(canvas);
    const ink = styles.color;
    const accent = styles.getPropertyValue("--fx-accent").trim() || "#1f3fd6";

    const draw = (bandCentre: number | null) => {
      context.clearRect(0, 0, width, height);
      if (bandCentre === null) {
        context.fillStyle = ink;
      } else {
        const gradient = context.createLinearGradient(bandCentre - band, 0, bandCentre + band, 0);
        gradient.addColorStop(0, ink);
        gradient.addColorStop(0.25, ink);
        gradient.addColorStop(0.4, accent);
        gradient.addColorStop(0.6, accent);
        gradient.addColorStop(0.75, ink);
        gradient.addColorStop(1, ink);
        context.fillStyle = gradient;
      }
      lines.forEach((line, index) => {
        context.fillText(line.text, 0, index * lineHeight + lineHeight / 2);
      });
    };

    if (!animate) {
      draw(null);
      return;
    }

    const travel = width + band * 2;
    let startMs: number | null = null;
    let frame = 0;
    const tick = (nowMs: number) => {
      startMs ??= nowMs;
      const distance = (((nowMs - startMs) / 1000) * speed) % travel;
      draw(distance - band);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [lines, width, height, font, lineHeight, animate, speed, band]);

  return (
    <div ref={wrapperRef} className={className} role="img" aria-label={text}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block"
        style={{ width, height }}
      />
    </div>
  );
}
