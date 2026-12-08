/**
 * Contract between an effect and the palette that lists it.
 *
 * Every effect is one file in lib/effects/ that exports:
 *   - a React component (named export) taking `text` and its own props
 *   - `meta`: an EffectMeta describing it, with one control per tunable prop
 *
 * The palette renders `<Component text={text} {...controlValues} />`, so a
 * control's `key` must be the name of a prop on the component.
 */

export type EffectCategory = "Reveal" | "Pointer" | "Layout" | "Motion";

export type RangeControl = {
  type: "range";
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  default: number;
  unit?: string;
};

export type ToggleControl = {
  type: "toggle";
  key: string;
  label: string;
  default: boolean;
};

export type SelectControl = {
  type: "select";
  key: string;
  label: string;
  options: string[];
  default: string;
};

export type Control = RangeControl | ToggleControl | SelectControl;

export type EffectMeta = {
  /** URL-safe, matches the file name in kebab-case, e.g. "line-reveal". */
  id: string;
  /** Short display name, sentence case, e.g. "Line reveal". */
  name: string;
  /** One plain sentence: what the visitor sees and does. No marketing words. */
  summary: string;
  category: EffectCategory;
  /** Text shown in the palette until the visitor types their own. 90 to 260 characters unless the effect needs less. */
  sampleText: string;
  controls: Control[];
  /** Short hint shown under the preview, only when the effect needs the visitor to do something (hover, drag). */
  hint?: string;
  /** Prop overrides for the small gallery tile only (for example a smaller font). */
  tileProps?: Record<string, number | boolean | string>;
};

/** Props every effect component accepts, in addition to its own. */
export type BaseEffectProps = {
  /** The text to set. */
  text: string;
  /** CSS font-family list. Must be a font that is already loaded. */
  fontFamily?: string;
  /** Font size in px. */
  fontSize?: number;
  /** Extra classes for the effect's outer element. */
  className?: string;
};
