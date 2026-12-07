# react-pretext

React primitives for [`@chenglou/pretext`](https://github.com/chenglou/pretext) — a DOM-free text measurement library that uses the Canvas font engine to compute precise text layout without touching the DOM.

**~0.09ms per layout call. No reflow. No layout thrashing.**

## Live Demos

- `/` — A palette of 16 text effects. Each tile is live; pick one to open it.
- `/effects/<id>` — One effect with a text box, its controls, a usage snippet and its source to copy.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the palette.

## API

### Hooks

All hooks are in `lib/pretext/` and exported from `lib/pretext/index.ts`.

#### `useTextLines(text, font, maxWidth, lineHeight, options?)`

The main all-in-one hook. Prepares and lays out text, returning per-line data.

```tsx
const { lines, height, lineCount } = useTextLines(
  "Hello world",
  "16px sans-serif",
  containerWidth,
  24
);
```

Returns `{ lines: Array<{ text, width }>, height, lineCount, prepared }`.

#### `usePreparedText(text, font, options?)`

Memoized preparation step — use when you want to share a `PreparedTextWithSegments` across multiple layout calls (e.g. `useTextLayout` + `layoutNextLine`).

```tsx
const prepared = usePreparedText("Hello world", "16px sans-serif");
```

#### `useTextLayout(prepared, maxWidth, lineHeight)`

Layout only — takes an already-prepared text object. Returns `{ height, lineCount }`.

#### `useContainerWidth(ref)`

ResizeObserver-based container width tracking. Returns `0` on initial render (before the observer fires).

```tsx
const containerRef = useRef<HTMLDivElement>(null);
const width = useContainerWidth(containerRef);
```

### Components

#### `<MeasuredText>`

Render prop component. Measures text at the given width and exposes layout info to children.

```tsx
<MeasuredText text="Hello" font="16px sans-serif" maxWidth={400} lineHeight={24}>
  {({ height, lineCount, measuredWidth }) => (
    <div style={{ height }}>measured: {lineCount} lines</div>
  )}
</MeasuredText>
```

Props: `text`, `font`, `maxWidth`, `lineHeight`, `style?`, `options?`, `children: (info: MeasuredTextInfo) => ReactNode`

#### `<TextLines>`

Renders each line of text, optionally with a custom `renderLine` callback.

```tsx
<TextLines
  text="Hello world"
  font="16px sans-serif"
  maxWidth={400}
  lineHeight={24}
  renderLine={({ text, width, index, isFirst, isLast }) => (
    <div key={index} style={{ opacity: isLast ? 0.5 : 1 }}>{text}</div>
  )}
/>
```

Props: `text`, `font`, `maxWidth`, `lineHeight`, `options?`, `renderLine?: (line: LineInfo) => ReactNode`

#### `<VirtualText>`

Virtualized rendering for long text — only renders lines in the visible viewport.

```tsx
<VirtualText
  text={longText}
  font="16px sans-serif"
  maxWidth={600}
  lineHeight={24}
  viewportHeight={400}
  onVisibleRangeChange={(start, end, total) => console.log(start, end, total)}
/>
```

Props: `text`, `font`, `lineHeight`, `viewportHeight`, `maxWidth?` (defaults to the measured container width), `options?`, `overscan?`, `renderLine?`, `className?`, `onVisibleRangeChange?`

#### `<BalancedText>`

Finds the narrowest container width that doesn't add extra lines vs. the natural layout — producing visually balanced line breaks.

```tsx
<BalancedText
  text="A headline that should break evenly"
  font="32px Georgia"
  maxWidth={800}
  lineHeight={44}
/>
```

Props: `text`, `font`, `maxWidth`, `lineHeight`, `options?`, `className?`, `style?`

#### `<TruncatedText>`

Truncates to N lines with an ellipsis, with an optional expand/collapse toggle.

```tsx
<TruncatedText
  text={longText}
  font="16px sans-serif"
  maxWidth={400}
  lineHeight={24}
  maxLines={3}
  expandable
/>
```

Props: `text`, `font`, `maxWidth`, `lineHeight`, `maxLines`, `options?`, `expandable?`, `className?`

#### `<PretextProvider>`

Context provider for default `font` and `lineHeight` values.

```tsx
<PretextProvider value={{ font: "16px Inter", lineHeight: 26 }}>
  {/* components read defaults from context */}
</PretextProvider>
```

## Effects

Sixteen effects live in `lib/effects/`. Each is one component file you can copy into your app, plus a `.meta.ts` file that describes it (name, sample text, controls) and that only the palette reads. They share `lib/effects/shared.ts` and use no animation library: CSS transitions, the Web Animations API, `requestAnimationFrame` and `IntersectionObserver` only. Nothing runs while an effect is off-screen, and reduced motion shows the final state.

```tsx
import { Balanced } from "@/lib/effects/balanced";

<Balanced text="Design is not only how it looks, it is how the whole thing works" width={520} />
```

| Kind | Effects |
|------|---------|
| Reveal | `line-reveal`, `typewriter`, `blur-stack`, `breathing` |
| Pointer | `magnet-lines`, `scatter`, `stone-flow`, `spectrum` |
| Layout | `shrinkwrap`, `fit-box`, `balanced`, `shaped` |
| Motion | `ink-sweep`, `width-tide`, `typeface-compare`, `stream-safe` |

Every effect fills its parent's width, takes `text`, and takes optional `fontFamily`, `fontSize` and `className`. To add one, write `lib/effects/<id>.tsx` and `<id>.meta.ts`, then add it to `app/palette/metas.ts` and `app/palette/components.ts`.

## Why DOM-Free Measurement?

Traditional text measurement forces browser layout (reflow). `@chenglou/pretext` runs the same Canvas font engine used by browsers — synchronously, in JS, without any DOM interaction. This enables:

- Layout during render without side effects
- Re-breaking lines on every frame (`width-tide`)
- Reserving the final height before text arrives (`stream-safe`)
- Server-side text layout (with `OffscreenCanvas` or Node canvas)
- Virtualization based on exact line counts (`VirtualText`)

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router)
- [React 19](https://react.dev) with React Compiler
- TypeScript 6
- Tailwind CSS 4
- [`@chenglou/pretext`](https://github.com/chenglou/pretext)
