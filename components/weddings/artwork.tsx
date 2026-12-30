import type { CSSProperties } from "react";
import {copy} from "@/lib/weddings/translations";
import { Heart } from "lucide-react";
import {
  families,
  getLook,

  isGroup,
  type Extra,
  type Group,
  type Look,
  type Native,
  type Section,
} from "@/lib/weddings/layout";
import { type Invitation } from "@/lib/weddings/model";
import css from "./invitation.module.css";

// Editable dimensions use a 390px reference phone. Scale type with the page up to desktop size.
const length = (value: number) => "min(" + value / 3.9 + "cqw, " + value * 1.6 + "px)";
const offset = (value: number) =>
  "clamp(" +
  Math.min(0, value * 1.6) +
  "px," +
  value / 3.9 +
  "cqw," +
  Math.max(0, value * 1.6) +
  "px)";

function typography(look: Look): CSSProperties {
  return {
    fontFamily: look.font && families[look.font],
    fontSize: look.size && length(look.size),
    fontWeight: look.bold === undefined ? undefined : look.bold ? 700 : 400,
    fontStyle:
      look.italic === undefined && look.font !== "italic"
        ? undefined
        : look.italic === false
          ? "normal"
          : "italic",
    textDecoration: look.underline ? "underline" : undefined,
    textTransform: look.uppercase === undefined ? undefined : look.uppercase ? "uppercase" : "none",
    lineHeight: look.leading,
    letterSpacing: look.tracking === undefined ? undefined : look.tracking + "px",
    textAlign: look.align,
    color: look.color,
  };
}

function dimensions(look: Look): CSSProperties {
  return {
    width: look.width && look.width + "%",
    maxWidth: look.width ? "none" : undefined,
    opacity: look.opacity === undefined ? undefined : look.opacity / 100,
    rotate: look.rotation ? look.rotation + "deg" : undefined,
    borderRadius: look.radius === undefined ? undefined : look.radius + "%",
    aspectRatio: look.ratio,
    objectPosition: look.focus === undefined ? undefined : "50% " + look.focus + "%",
  };
}
export function layer(data: Invitation, id: Native) {
  const style: CSSProperties = {};
  const look = getLook(data, id);
  if (isGroup(id)) {
    style.background = look.fill;
    style.color = look.color;
    style.textAlign = look.align;
    if (look.spacing !== undefined) style.paddingBlock = length(look.spacing);
  } else {
    Object.assign(style, dimensions(look), typography(look));
    if (look.x || look.y || look.rotation) {
      style.position = "relative";
      style.zIndex = 2;
      style.translate = offset(look.x || 0) + " " + offset(look.y || 0);
    }
    if (look.width && id !== "portrait") style.marginInline = "auto";
    if (look.hidden) style.display = "none";
  }
  return { "data-layer": id, style };
}
export function Heading({ data, id }: { data: Invitation; id: Section }) {
  const look = getLook(data, id);
  return (
    <h2 dir="auto" data-edit="title" style={typography(look)}>
      {look.title || copy(data.language).headings[id]}
    </h2>
  );
}
export function extraStyle(item: Extra): CSSProperties {
  const { look, kind } = item;
  return {
    ...dimensions(look),
    ...typography(look),
    zIndex: look.behind ? 0 : 4,
    width: (look.width ?? 20) + "%",
    left: (look.x ?? 50) + "%",
    top: (look.y ?? 50) + "%",
    aspectRatio: kind === "text" ? undefined : (look.ratio ?? 1),
    background: kind === "rectangle" || kind === "ellipse" ? look.fill : undefined,
    borderRadius:
      kind === "ellipse" ? "50%" : look.radius === undefined ? undefined : look.radius + "%",
    color: kind === "heart" ? look.fill : look.color,
  };
}
export function Extras({ data, parent }: { data: Invitation; parent: Group }) {
  return data.extras?.map((item) => {
    if (item.parent !== parent || item.look.hidden) return null;
    const props = { className: css.extra, "data-layer": item.id, style: extraStyle(item) };
    if (item.kind === "image") return <img key={item.id} {...props} alt="" src={item.src} />;
    if (item.kind === "text")
      return (
        <div key={item.id} {...props} data-edit="text" dir="auto">
          {item.text}
        </div>
      );
    return (
      <div key={item.id} {...props} aria-hidden>
        {item.kind === "heart" && (
          <Heart width="100%" height="100%" fill="currentColor" strokeWidth={0} />
        )}
      </div>
    );
  });
}
