"use client";

import { useMemo, useRef } from "react";
import {
  prepareWithSegments,
  layoutNextLine,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
} from "./shared";
import type { BaseEffectProps } from "./types";

const MAX_SHAPE_WIDTH = 520;
const MIN_ROWS = 4;
const LINE_HEIGHT_RATIO = 1.4;
const OUTLINE_SAMPLES = 64;

export type Shape = "circle" | "diamond" | "wave";

export type ShapedProps = BaseEffectProps & {
  shape?: Shape;
  /** Draw a faint outline of the shape. */
  outline?: boolean;
};

/** Width of the shape at height `y`, in a square of side `size`. */
function shapeWidthAt(shape: Shape, y: number, size: number): number {
  const t = y / size;
  switch (shape) {
    case "circle": {
      const r = size / 2;
      return 2 * Math.sqrt(Math.max(0, r * r - (y - r) ** 2));
    }
    case "diamond":
      return size * (1 - Math.abs(2 * t - 1));
    case "wave":
      return size * (0.5 + 0.38 * Math.sin(t * Math.PI * 2.5));
  }
}

/**
 * Width a row may use: the narrowest the shape gets across the row, so no
 * line pokes out of the outline. Never below `minWidth`, so a row at a tip
 * can still hold a few letters.
 */
function rowWidth(shape: Shape, row: number, size: number, lineHeight: number, minWidth: number) {
  const top = row * lineHeight;
  const widest = Math.min(
    shapeWidthAt(shape, top, size),
    shapeWidthAt(shape, top + lineHeight / 2, size),
    shapeWidthAt(shape, top + lineHeight, size)
  );
  return Math.min(size, Math.max(minWidth, widest));
}

/** Lay the text into a shape `rows` tall. `fits` is false when text is left over after the last row. */
function layoutInShape(
  prepared: PreparedTextWithSegments,
  shape: Shape,
  rows: number,
  lineHeight: number,
  minWidth: number
) {
  const size = rows * lineHeight;
  const lines: { text: string; width: number }[] = [];
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
  for (let row = 0; row < rows; row++) {
    const line = layoutNextLine(prepared, rowWidth(shape, row, size, lineHeight, minWidth), cursor);
    if (!line) return { lines, size, fits: true };
    lines.push({ text: line.text, width: line.width });
    cursor = line.end;
  }
  const fits = layoutNextLine(prepared, rowWidth(shape, rows - 1, size, lineHeight, minWidth), cursor) === null;
  return { lines, size, fits };
}

function outlinePath(shape: Shape, size: number): string {
  const ys = Array.from({ length: OUTLINE_SAMPLES + 1 }, (_, i) => (i / OUTLINE_SAMPLES) * size);
  const left = ys.map((y) => `${(size - shapeWidthAt(shape, y, size)) / 2} ${y}`);
  const right = ys.map((y) => `${(size + shapeWidthAt(shape, y, size)) / 2} ${y}`).reverse();
  return `M ${[...left, ...right].join(" L ")} Z`;
}

export function Shaped({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 16,
  className,
  shape = "circle",
  outline = true,
}: ShapedProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parentWidth = useContainerWidth(wrapperRef);
  const font = fontString(fontSize, fontFamily, 400);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const minWidth = fontSize * 2.5;
  const boxWidth = Math.min(parentWidth, MAX_SHAPE_WIDTH);

  const result = useMemo(() => {
    const maxRows = Math.floor(boxWidth / lineHeight);
    if (!ready || maxRows < 1) return null;
    const prepared = prepareWithSegments(text, font);
    // Smallest shape that holds all the text, so the text fills it.
    let lo = Math.min(MIN_ROWS, maxRows);
    let hi = maxRows;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (layoutInShape(prepared, shape, mid, lineHeight, minWidth).fits) hi = mid;
      else lo = mid + 1;
    }
    return layoutInShape(prepared, shape, lo, lineHeight, minWidth);
  }, [ready, boxWidth, text, font, shape, lineHeight, minWidth]);

  return (
    <div ref={wrapperRef} className={className}>
      {result && (
        <div
          role="img"
          aria-label={text}
          className="relative mx-auto"
          style={{ width: result.size, height: result.size }}
        >
          {outline && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              width={result.size}
              height={result.size}
              fill="none"
              stroke="var(--fx-rule, #c3c8c3)"
              strokeWidth={1}
            >
              <path d={outlinePath(shape, result.size)} />
            </svg>
          )}
          {result.lines.map((line, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="absolute"
              style={{
                top: i * lineHeight,
                left: (result.size - line.width) / 2,
                font,
                lineHeight: `${lineHeight}px`,
                whiteSpace: "pre",
              }}
            >
              {line.text.trimEnd()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
