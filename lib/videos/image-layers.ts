// The same image, type and transform values feed live playback and SVG export.
export type Layer = {
  tag: keyof SVGElementTagNameMap;
  attrs: Record<string, number | string>;
  children: Layer[] | string;
};

export function svg(
  tag: Layer["tag"],
  attrs: Layer["attrs"],
  children: Layer[] | string = [],
): Layer {
  return { tag, attrs, children };
}

function xml(value: string | number) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function serialize({ tag, attrs, children }: Layer): string {
  const attributes = Object.entries(attrs)
    .map(([name, value]) => ` ${name}="${xml(value)}"`)
    .join("");
  const body = typeof children === "string" ? xml(children) : children.map(serialize).join("");
  return `<${tag}${attributes}>${body}</${tag}>`;
}
