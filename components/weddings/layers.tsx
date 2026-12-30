import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  Frame,
  GripVertical,
  Heart,
  ImageIcon,
  Lock,
  Square,
  Type,
  Unlock,
} from "lucide-react";
import {
  coverLayers,
  getLook,
  isSection,
  kinds,
  layers,
  reorder,
  sectionIds,
  type Group,
  type Kind,
  type Look,
} from "@/lib/weddings/layout";
import { type Invitation } from "@/lib/weddings/model";
import css from "./workspace.module.css";

export type Edit = (patch: Partial<Invitation>, coalesce?: string) => void;
export type SetStyle = (id: string, patch: Look, coalesce?: string) => void;
export const icons = {
  text: Type,
  image: ImageIcon,
  rectangle: Square,
  ellipse: Circle,
  heart: Heart,
};
export function label(data: Invitation, id: string) {
  const extra = data.extras?.find((item) => item.id === id);
  if (extra)
    return extra.kind === "text" ? extra.text.trim().slice(0, 30) || "Text" : kinds[extra.kind];
  return layers[id as keyof typeof layers] || "Page";
}
type Props = {
  data: Invitation;
  selected: string;
  select: (id: string) => void;
  change: Edit;
  style: SetStyle;
};

export default function Layers({ data, selected, select, change, style }: Props) {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [drag, setDrag] = useState("");
  const { order } = data;
  const groupsInOrder: Group[] = [
    "cover",
    ...order,
    ...sectionIds.filter((id) => !order.includes(id)),
    "footer",
  ];
  function toggle(id: string) {
    if (getLook(data, id).locked) return;
    if (isSection(id))
      change({
        order: order.includes(id) ? order.filter((other) => other !== id) : [...order, id],
      });
    else style(id, { hidden: !getLook(data, id).hidden });
  }
  function move(id: string, target: string) {
    if (isSection(id) && isSection(target)) {
      change({ order: reorder(order, order.indexOf(id), order.indexOf(target)) });
    } else {
      const extras = data.extras ?? [];
      const source = extras.findIndex((item) => item.id === id);
      const dest = extras.findIndex((item) => item.id === target);
      if (source >= 0 && dest >= 0 && extras[source].parent === extras[dest].parent)
        change({ extras: reorder(extras, source, dest) });
    }
  }
  function row(id: string, group: boolean, hasChildren: boolean, siblings: string[], kind?: Kind) {
    const name = label(data, id);
    const Icon = group ? Frame : icons[kind || (id === "portrait" ? "image" : "text")];
    const hidden = isSection(id) ? !order.includes(id) : !!getLook(data, id).hidden;
    const locked = !!getLook(data, id).locked;
    const index = siblings.indexOf(id);
    const canMove = index !== -1 && siblings.length > 1;
    return (
      <div
        key={id}
        data-active={selected === id}
        data-visible={!hidden}
        data-child={!group}
        className={css.row}
        draggable={canMove && !locked}
        onDragStart={(event) => {
          event.dataTransfer.setData("text/plain", id);
          setDrag(id);
        }}
        onDragEnd={() => setDrag("")}
        onDragOver={(event) => {
          if (drag && canMove) event.preventDefault();
        }}
        onDrop={(event) => {
          if (drag && canMove) {
            event.preventDefault();
            move(drag, id);
            setDrag("");
          }
        }}
      >
        {hasChildren ? (
          <button
            title={collapsed.includes(id) ? "Expand" : "Collapse"}
            onClick={() =>
              setCollapsed(
                collapsed.includes(id)
                  ? collapsed.filter((item) => item !== id)
                  : [...collapsed, id],
              )
            }
          >
            {collapsed.includes(id) ? <ChevronRight /> : <ChevronDown />}
          </button>
        ) : canMove ? (
          <GripVertical className={css.grip} />
        ) : (
          <span />
        )}
        <button className={css.pick} onClick={() => select(id)} title={name}>
          <Icon />
          <span>{name}</span>
        </button>
        {canMove && !locked && selected === id && (
          <>
            <button
              aria-label={"Move " + name + " up"}
              disabled={index === 0}
              onClick={() => move(id, siblings[index - 1])}
            >
              <ArrowUp />
            </button>
            <button
              aria-label={"Move " + name + " down"}
              disabled={index === siblings.length - 1}
              onClick={() => move(id, siblings[index + 1])}
            >
              <ArrowDown />
            </button>
          </>
        )}
        {!group && (
          <button
            className={locked ? "" : css.hover}
            title={(locked ? "Unlock " : "Lock ") + name}
            onClick={() => style(id, { locked: !locked })}
          >
            {locked ? <Lock /> : <Unlock />}
          </button>
        )}
        {!locked && (isSection(id) || (!group && id !== "names")) && (
          <button
            title={(hidden ? "Show " : "Hide ") + name}
            className={hidden ? "" : css.hover}
            onClick={() => toggle(id)}
          >
            {hidden ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`ui-enter ${css.tree}`}>
      <button className={css.page} data-active={!selected} onClick={() => select("")}>
        <Frame size={15} />
        Page settings
      </button>
      <h2>Layers</h2>
      {groupsInOrder.map((parent) => {
        const children =
          parent === "cover"
            ? Object.keys(coverLayers)
            : parent === "footer"
              ? ["closing"]
              : parent === "story" || parent === "family"
                ? [parent + "Text"]
                : [];
        const extras = (data.extras ?? []).filter((item) => item.parent === parent).reverse();
        return (
          <div key={parent}>
            {row(parent, true, children.length + extras.length > 0, order)}
            {!collapsed.includes(parent) && (
              <>
                {extras.map((item) =>
                  row(
                    item.id,
                    false,
                    false,
                    extras.map((other) => other.id),
                    item.kind,
                  ),
                )}
                {children.map((id) => row(id, false, false, []))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
