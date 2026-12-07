"use client";

import { useMemo, useRef, type PointerEvent } from "react";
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

export type MagnetLinesProps = BaseEffectProps & {
  /** Largest sideways pull in px. */
  strength?: number;
  /** Distance in px at which a line stops reacting. */
  radius?: number;
  mode?: "attract" | "repel";
};
const MOVE_DURATION = "120ms";

function MagnetLinesInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 24,
  className,
  strength = 24,
  radius = 180,
  mode = "attract",
}: MagnetLinesProps) {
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

  const pull = clamp(strength, 0, 120);
  const reach = Math.max(1, radius);
  const direction = mode === "attract" ? 1 : -1;

  const apply = () => {
    frame.current = 0;
    const wrapper = wrapperRef.current;
    if (!wrapper || !lines) return;
    const rect = wrapper.getBoundingClientRect();
    lines.forEach((line, i) => {
      const el = lineRefs.current[i];
      if (!el) return;
      const dx = pointer.current.x - (rect.left + line.width / 2);
      const dy = pointer.current.y - (rect.top + (i + 0.5) * lineHeight);
      const closeness = Math.max(0, 1 - Math.abs(dy) / reach) ** 2;
      const lean = clamp(dx / (reach * 0.5), -1, 1);
      const x = direction * lean * pull * closeness;
      const y = direction * clamp(dy / reach, -1, 1) * pull * 0.2 * closeness;
      el.style.transitionDuration = MOVE_DURATION;
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(1 + 0.05 * closeness).toFixed(3)})`;
    });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    pointer.current = { x: e.clientX, y: e.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    for (const el of lineRefs.current) {
      if (!el) continue;
      el.style.transitionDuration = "";
      el.style.transform = "";
    }
  };

  const interactive = !reduced && lines !== null;

  return (
    <div
      ref={wrapperRef}
      className={className}
      role="img"
      aria-label={text}
      style={{ position: "relative", minHeight: lineHeight }}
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
            className="transition-transform duration-500 ease-out"
            style={{
              font,
              lineHeight: `${lineHeight}px`,
              height: lineHeight,
              whiteSpace: "pre",
              width: "max-content",
              willChange: "transform",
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

export function MagnetLines(props: MagnetLinesProps) {
  return <MagnetLinesInner key={props.text} {...props} />;
}
