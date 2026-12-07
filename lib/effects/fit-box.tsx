"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { prepare, prepareWithSegments, measureLineStats, layoutWithLines } from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  clamp,
  fontString,
  useContainerWidth,
  useFontLoaded,
} from "./shared";
import type { BaseEffectProps } from "./types";

const MIN_PX = 8;
const MAX_PX = 320;
const MIN_W = 120;
const MIN_H = 60;
const MAX_H = 420;
const DEFAULT_H = 190;
const DEFAULT_WIDTH_FRACTION = 0.72;
const READOUT_HEIGHT = 28;

export type FitBoxProps = BaseEffectProps & {
  /** Line height as a multiple of the font size. */
  leading?: number;
  weight?: number;
  align?: "left" | "center";
};

type Size = { w: number; h: number };

/**
 * Largest whole font size at which the text fits the box: binary search over
 * prepare + measureLineStats. Fitting is monotone in size, so the search is
 * about nine measurements.
 */
function fitFontSize(
  text: string,
  family: string,
  weight: number,
  leading: number,
  width: number,
  height: number
): number {
  let lo = MIN_PX;
  let hi = MAX_PX;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const stats = measureLineStats(prepare(text, fontString(mid, family, weight)), width);
    const fits = stats.lineCount * mid * leading <= height && stats.maxLineWidth <= width;
    if (fits) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

// `fontSize` from BaseEffectProps is ignored on purpose: the size is what this
// effect solves for, so it is not destructured and has no control.
export function FitBox({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  className,
  leading = 1.04,
  weight = 500,
  align = "left",
}: FitBoxProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parentWidth = useContainerWidth(wrapperRef);
  const [dragged, setDragged] = useState<Size | null>(null);
  // Loading the weight at any size is enough; the size is solved below.
  const ready = useFontLoaded(fontString(MIN_PX, fontFamily, weight));

  const maxW = Math.max(MIN_W, parentWidth);
  const w = Math.round(clamp(dragged?.w ?? parentWidth * DEFAULT_WIDTH_FRACTION, MIN_W, maxW));
  const h = Math.round(clamp(dragged?.h ?? DEFAULT_H, MIN_H, MAX_H));

  const fit = useMemo(() => {
    if (!ready || parentWidth <= 0) return null;
    const size = fitFontSize(text, fontFamily, weight, leading, w, h);
    const font = fontString(size, fontFamily, weight);
    const lineHeight = size * leading;
    const { lines, height } = layoutWithLines(prepareWithSegments(text, font), w, lineHeight);
    return { size, font, lineHeight, lines, used: height };
  }, [ready, parentWidth, text, fontFamily, weight, leading, w, h]);

  const resize = (clientX: number, clientY: number) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDragged({ w: clientX - rect.left, h: clientY - rect.top });
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    resize(e.clientX, e.clientY);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(e.clientX, e.clientY);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 40 : 10;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    setDragged({ w: w + d[0], h: h + d[1] });
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative select-none ${className ?? ""}`}
      style={{ height: h + READOUT_HEIGHT }}
    >
      {parentWidth > 0 && (
        <>
          <div className="absolute top-0 left-0" style={{ width: w, height: h }}>
            <div
              role="img"
              aria-label={text}
              className="absolute inset-0"
              style={{ textAlign: align }}
            >
              {fit && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0"
                  style={{
                    top: Math.max(0, (h - fit.used) / 2),
                    font: fit.font,
                    lineHeight: `${fit.lineHeight}px`,
                  }}
                >
                  {fit.lines.map((line, i) => (
                    <div key={i} style={{ height: fit.lineHeight, whiteSpace: "pre" }}>
                      {line.text.trimEnd()}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ border: "1px dashed var(--fx-accent, #1f3fd6)" }}
            />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Box size. Drag the corner, or use the arrow keys."
              aria-valuemin={MIN_W}
              aria-valuemax={Math.round(maxW)}
              aria-valuenow={w}
              aria-valuetext={`${w} by ${h} pixels`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onKeyDown={onKeyDown}
              className="absolute right-0 bottom-0 size-5 cursor-nwse-resize touch-none"
              style={{
                background: "var(--fx-accent, #1f3fd6)",
                clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
              }}
            />
          </div>
          <p
            className="absolute left-0 text-[12px] tabular-nums"
            style={{
              top: h + 8,
              fontFamily: "var(--font-mono, ui-monospace, monospace)",
              color: "var(--fx-accent, #1f3fd6)",
            }}
          >
            {w} × {h}px box, {fit ? fit.size : "-"}px type
          </p>
        </>
      )}
    </div>
  );
}
