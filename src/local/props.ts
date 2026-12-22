import { Fragment } from "react";
import { translate, locale } from "../i18n";

// Localize the presentation layer only. Component arguments, URLs, form
// values and the WhatsApp draft keep their original data in every language.
function display(child: unknown): unknown {
  if (typeof child === "string") return translate(child);
  return Array.isArray(child) ? child.map(display) : child;
}
export function localProps(type: unknown, props: unknown) {
  if (
    locale === "en" ||
    (typeof type !== "string" && type !== Fragment) ||
    !props ||
    type === "textarea" ||
    type === "pre" ||
    type === "script"
  )
    return props;
  const out = { ...props } as Record<string, unknown>;
  if (out.translate === "no" || out.lang) return props;
  if (
    type === "option" &&
    out.value == null &&
    typeof out.children === "string"
  )
    out.value = out.children;
  if ("children" in out) out.children = display(out.children);
  for (const name of ["aria-label", "title", "alt", "placeholder"]) {
    const text = out[name];
    if (typeof text === "string") out[name] = translate(text);
  }
  return out;
}
