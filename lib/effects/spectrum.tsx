"use client";

import { useMemo, useRef, type CSSProperties, type PointerEvent } from "react";
import { layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import type { BaseEffectProps } from "./types";
import {
  DEFAULT_FONT_FAMILY,
  clamp,
  fontString,
  useContainerWidth,
  useFontLoaded,
  useReducedMotion,
} from "./shared";

export type SpectrumProps = BaseEffectProps & {
  /** Half width in px of the band, including its soft edge. */
  spread?: number;
  /** "pointer": one band for all lines. "line": each line fades by its vertical distance to the pointer. */
  follow?: "pointer" | "line";
};
const OFF_SCREEN = "-9999px";
const CORE = 0.6;

function SpectrumInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 24,
  className,
  spread = 160,
  follow = "pointer",
}: SpectrumProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  const width = useContainerWidth(wrapperRef);
  const reduced = useReducedMotion();
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.5);
  const ready = useFontLoaded(font);

  const lines = useMemo(() => {
    if (!ready || width <= 0) return null;
    return layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
  }, [ready, width, text, font, lineHeight]);

  const half = clamp(spread, 1, 800);
  const isPerLine = follow === "line";

  const apply = () => {
    frame.current = 0;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    wrapper.style.setProperty("--fx-x", `${(pointer.current.x - rect.left).toFixed(1)}px`);
    if (!isPerLine) return;
    lineRefs.current.forEach((el, i) => {
      if (!el) return;
      const dy = Math.abs(pointer.current.y - (rect.top + (i + 0.5) * lineHeight));
      const strength = Math.max(0, 1 - dy / (half * 0.8));
      el.style.setProperty("--fx-a", strength.toFixed(3));
    });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    pointer.current = { x: e.clientX, y: e.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    wrapperRef.current?.style.setProperty("--fx-x", OFF_SCREEN);
  };

  const accent = "var(--fx-accent, #1f3fd6)";
  const band = isPerLine
    ? `color-mix(in srgb, ${accent} calc(var(--fx-a, 1) * 100%), currentColor)`
    : accent;
  const backgroundImage = `linear-gradient(90deg, currentColor calc(var(--fx-x) - ${half}px), ${band} calc(var(--fx-x) - ${half * CORE}px), ${band} calc(var(--fx-x) + ${half * CORE}px), currentColor calc(var(--fx-x) + ${half}px))`;

  const interactive = !reduced && lines !== null;

  return (
    <div
      ref={wrapperRef}
      className={className}
      role="img"
      aria-label={text}
      style={{ position: "relative", minHeight: lineHeight, touchAction: "pan-y", "--fx-x": OFF_SCREEN } as CSSProperties}
      onPointerMove={interactive ? onPointerMove : undefined}
      onPointerLeave={interactive ? onPointerLeave : undefined}
      onPointerCancel={interactive ? onPointerLeave : undefined}
    >
      {lines ? (
        lines.map((line, i) => (
          <div
            key={i}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            aria-hidden="true"
            style={{
              font,
              lineHeight: `${lineHeight}px`,
              height: lineHeight,
              whiteSpace: "pre",
              backgroundImage,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {line.text}
          </div>
        ))
      ) : (
        <div aria-hidden="true" style={{ font, lineHeight: `${lineHeight}px` }}>
          {text}
        </div>
      )}
    </div>
  );
}

export function Spectrum(props: SpectrumProps) {
  return <SpectrumInner key={props.text} {...props} />;
}
