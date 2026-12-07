"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  layoutNextLine,
  layoutWithLines,
  prepareWithSegments,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from "@chenglou/pretext";
import type { BaseEffectProps } from "./types";
import {
  DEFAULT_FONT_FAMILY,
  clamp,
  fontString,
  useContainerWidth,
  useFontLoaded,
} from "./shared";

export type StoneFlowProps = BaseEffectProps & {
  /** Radius in px of the circle. */
  radius?: number;
  /** Clear space in px between the circle and the text. */
  gap?: number;
};
type Placed = { text: string; left: number; top: number };

function flow(
  prepared: PreparedTextWithSegments,
  width: number,
  rows: number,
  lineHeight: number,
  minSlot: number,
  reach: number,
  cx: number,
  cy: number
): Placed[] {
  const placed: Placed[] = [];
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
  for (let row = 0; row < rows; row++) {
    const top = row * lineHeight;
    const bottom = top + lineHeight;
    // Distance from the circle's centre to the nearest edge of this row.
    const dy = cy >= top && cy <= bottom ? 0 : Math.min(Math.abs(top - cy), Math.abs(bottom - cy));
    const half = dy < reach ? Math.sqrt(reach * reach - dy * dy) : 0;
    const slots: [number, number][] =
      half > 0
        ? [
            [0, Math.max(0, cx - half)],
            [Math.min(width, cx + half), width],
          ]
        : [[0, width]];
    for (const [from, to] of slots) {
      if (to - from < minSlot) continue;
      const line = layoutNextLine(prepared, to - from, cursor);
      if (!line) return placed;
      placed.push({ text: line.text, left: from, top });
      cursor = line.end;
    }
  }
  return placed;
}

function StoneFlowInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 18,
  className,
  radius = 64,
  gap = 14,
}: StoneFlowProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const grabOffset = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const width = useContainerWidth(stageRef);
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.55);
  const ready = useFontLoaded(font);
  const prepared = useMemo(() => (ready ? prepareWithSegments(text, font) : null), [ready, text, font]);

  // The circle never grows past half the stage, so it can always sit inside it.
  const stoneRadius = width > 0 ? Math.min(radius, width / 2) : radius;
  const reach = stoneRadius + gap;
  const minSlot = Math.max(48, fontSize * 4);

  // Rows come from the unobstructed text plus room for the rows the circle blocks,
  // so the stage keeps its height while dragging.
  const rows = useMemo(() => {
    if (!prepared || width <= 0) return 8;
    const blocked = Math.ceil((2 * reach) / lineHeight) + 2;
    return layoutWithLines(prepared, width, lineHeight).lineCount + blocked;
  }, [prepared, width, lineHeight, reach]);
  const height = rows * lineHeight;

  const cx = clamp(pos?.x ?? width * 0.62, stoneRadius, Math.max(stoneRadius, width - stoneRadius));
  const cy = clamp(pos?.y ?? height * 0.42, stoneRadius, Math.max(stoneRadius, height - stoneRadius));

  const placed = useMemo(
    () => (prepared && width > 0 ? flow(prepared, width, rows, lineHeight, minSlot, reach, cx, cy) : []),
    [prepared, width, rows, lineHeight, minSlot, reach, cx, cy]
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grabOffset.current = { x: cx - (e.clientX - rect.left), y: cy - (e.clientY - rect.top) };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left + grabOffset.current.x,
      y: e.clientY - rect.top + grabOffset.current.y,
    });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 40 : 10;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = delta[e.key];
    if (!move) return;
    e.preventDefault();
    setPos({ x: cx + move[0], y: cy + move[1] });
  };

  return (
    <div
      ref={stageRef}
      className={className}
      style={{ position: "relative", height, touchAction: "none", userSelect: "none" }}
    >
      <div role="img" aria-label={text}>
        {placed.map((line, i) => (
          <div
            key={i}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: line.left,
              top: line.top,
              height: lineHeight,
              font,
              lineHeight: `${lineHeight}px`,
              whiteSpace: "pre",
            }}
          >
            {line.text}
          </div>
        ))}
      </div>
      {ready && width > 0 && (
        <div
          role="application"
          tabIndex={0}
          aria-label="Stone. Drag it, or use the arrow keys, and the text flows around it."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
          className="absolute flex cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
          style={{
            left: cx - stoneRadius,
            top: cy - stoneRadius,
            width: stoneRadius * 2,
            height: stoneRadius * 2,
            border: "2px solid var(--fx-accent, #1f3fd6)",
            background: "color-mix(in srgb, var(--fx-accent, #1f3fd6) 12%, transparent)",
            color: "var(--fx-accent, #1f3fd6)",
          }}
        >
          <svg
            aria-hidden="true"
            width={Math.min(28, stoneRadius)}
            height={Math.min(28, stoneRadius)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" />
          </svg>
        </div>
      )}
    </div>
  );
}

export function StoneFlow(props: StoneFlowProps) {
  return <StoneFlowInner key={props.text} {...props} />;
}
