import type { ComponentType } from "react";
import type { BaseEffectProps, EffectMeta } from "@/lib/effects/types";

export type EffectComponent = ComponentType<BaseEffectProps & Record<string, unknown>>;


export type ControlValue = number | boolean | string;
export type ControlValues = Record<string, ControlValue>;

export function defaultValues(meta: EffectMeta): ControlValues {
  const out: ControlValues = {};
  for (const control of meta.controls) out[control.key] = control.default;
  return out;
}

/** Props that differ from the defaults, as JSX attribute lines. */
export function usageSnippet(
  meta: EffectMeta,
  componentName: string,
  text: string,
  values: ControlValues
): string {
  const defaults = defaultValues(meta);
  const attrs: string[] = [`text=${JSON.stringify(text)}`];
  for (const control of meta.controls) {
    const value = values[control.key];
    if (value === defaults[control.key]) continue;
    if (typeof value === "string") attrs.push(`${control.key}=${JSON.stringify(value)}`);
    else attrs.push(`${control.key}={${String(value)}}`);
  }
  const name = componentName;
  const importLine = `import { ${name} } from "@/lib/effects/${meta.id}";`;
  const body =
    attrs.length > 1
      ? `<${name}\n${attrs.map((a) => `  ${a}`).join("\n")}\n/>`
      : `<${name} ${attrs[0]} />`;
  return `${importLine}\n\n${body}`;
}
