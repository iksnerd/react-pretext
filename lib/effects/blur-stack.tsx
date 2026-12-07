"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import type { BaseEffectProps } from "./types";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
  useInView,
  useReducedMotion,
} from "./shared";

export type BlurStackProps = BaseEffectProps & {
  /** Starting blur radius, in px. */
  blur?: number;
  /** Delay between one line and the next, in ms. */
  stagger?: number;
  /** Starting scale of each line. */
  scale?: number;
};

const DURATION_MS = 900;
const EASING = "cubic-bezier(0.2, 0.7, 0.2, 1)";

function BlurStackInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 26,
  className,
  blur = 10,
  stagger = 120,
  scale = 0.92,
}: BlurStackProps) {
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.5);
  const ready = useFontLoaded(font);
  const wrapRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(wrapRef);
  const inView = useInView(wrapRef);
  const reduced = useReducedMotion();

  const lines = useMemo(() => {
    if (!ready || width <= 0 || text.trim() === "") return [];
    return layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
  }, [ready, width, text, font, lineHeight]);

  const [isRevealed, setIsRevealed] = useState(false);
  const frameRef = useRef(0);
  const hasPlayedRef = useRef(false);

  // Two frames: the first commits the blurred state, the second starts the transition.
  const scheduleReveal = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => setIsRevealed(true));
    });
  };

  const hasLines = lines.length > 0;
  useEffect(() => {
    if (!inView || !hasLines || hasPlayedRef.current) return;
    hasPlayedRef.current = true;
    scheduleReveal();
  });

  useEffect(() => {
    const frames = frameRef;
    return () => cancelAnimationFrame(frames.current);
  }, []);

  const replay = () => {
    setIsRevealed(false);
    scheduleReveal();
  };

  const show = reduced || isRevealed;

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={text}
      onClick={replay}
      className={className}
      style={{ cursor: "pointer" }}
    >
      {hasLines ? (
        lines.map((line, i) => (
          <div
            key={i}
            aria-hidden="true"
            style={{
              font,
              lineHeight: `${lineHeight}px`,
              height: lineHeight,
              whiteSpace: "pre",
              transformOrigin: "0% 50%",
              opacity: show ? 1 : 0,
              filter: show ? "blur(0px)" : `blur(${blur}px)`,
              transform: show ? "scale(1)" : `scale(${scale})`,
              transition:
                show && !reduced
                  ? `opacity ${DURATION_MS}ms ease-out ${i * stagger}ms, filter ${DURATION_MS}ms ${EASING} ${i * stagger}ms, transform ${DURATION_MS}ms ${EASING} ${i * stagger}ms`
                  : "none",
            }}
          >
            {line.text.trimEnd()}
          </div>
        ))
      ) : (
        <div aria-hidden="true" style={{ font, lineHeight: `${lineHeight}px`, opacity: 0 }}>
          {text}
        </div>
      )}
    </div>
  );
}

export function BlurStack(props: BlurStackProps) {
  return <BlurStackInner key={props.text} {...props} />;
}
