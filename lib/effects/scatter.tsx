"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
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

export type ScatterProps = BaseEffectProps & {
  /** Largest distance in px a character flies from its place. */
  force?: number;
  /** Largest rotation in degrees, either direction. */
  spin?: number;
  /** Time in ms for the characters to settle back. */
  settle?: number;
};
/** Deterministic 0..1 value for a character index and a salt. */
function hash(index: number, salt: number): number {
  let h = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

type Glyph = { char: string; index: number };

function ScatterInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 24,
  className,
  force = 70,
  spin = 30,
  settle = 900,
}: ScatterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scattered, setScattered] = useState(false);

  const width = useContainerWidth(wrapperRef);
  const reduced = useReducedMotion();
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.5);
  const ready = useFontLoaded(font);

  const lines = useMemo(() => {
    if (!ready || width <= 0) return null;
    const laidOut = layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
    let index = 0;
    return laidOut.map((line) =>
      Array.from(line.text).map((char): Glyph => ({ char, index: index++ }))
    );
  }, [ready, width, text, font, lineHeight]);

  const reach = clamp(force, 0, 400);
  const maxSpin = clamp(spin, 0, 180);
  const settleMs = Math.max(0, settle);
  const isScattered = scattered && !reduced;

  const isHoverPointer = (e: PointerEvent) => e.pointerType !== "touch";
  const onPointerEnter = (e: PointerEvent) => {
    if (isHoverPointer(e)) setScattered(true);
  };
  const onPointerLeave = (e: PointerEvent) => {
    if (isHoverPointer(e)) setScattered(false);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (!isHoverPointer(e)) setScattered((value) => !value);
  };

  const glyphStyle = (glyph: Glyph) => {
    const angle = hash(glyph.index, 1) * Math.PI * 2;
    const distance = reach * (0.35 + 0.65 * hash(glyph.index, 2));
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const rotation = (hash(glyph.index, 3) * 2 - 1) * maxSpin;
    return {
      display: "inline-block",
      transform: isScattered
        ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rotation.toFixed(1)}deg)`
        : "none",
      transition: `transform ${isScattered ? Math.round(settleMs * 0.4) : settleMs}ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
    };
  };

  return (
    <div
      ref={wrapperRef}
      className={className}
      role="img"
      aria-label={text}
      style={{ position: "relative", minHeight: lineHeight }}
      onPointerEnter={reduced ? undefined : onPointerEnter}
      onPointerLeave={reduced ? undefined : onPointerLeave}
      onPointerDown={reduced ? undefined : onPointerDown}
    >
      {lines ? (
        lines.map((glyphs, row) => (
          <div
            key={row}
            aria-hidden="true"
            style={{ font, lineHeight: `${lineHeight}px`, height: lineHeight, whiteSpace: "pre" }}
          >
            {glyphs.map((glyph) =>
              glyph.char === " " ? (
                <span key={glyph.index}> </span>
              ) : (
                <span key={glyph.index} style={glyphStyle(glyph)}>
                  {glyph.char}
                </span>
              )
            )}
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

export function Scatter(props: ScatterProps) {
  return <ScatterInner key={props.text} {...props} />;
}
