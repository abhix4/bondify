"use client";

import { Eye, EyeOff, File, ImageIcon, Lock, Square, Type } from "lucide-react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  EditLayoutAtom,
  EditorLayoutsAtom,
  EditorSceneAtom,
  SelectedLayerAtom,
  TemplateAtom,
} from "@/atoms/user";
import type { SceneNode } from "@/lib/editor-scene";
import type { MessageKey } from "@/lib/i18n";
import { useLocale } from "./locale-provider";

type Translator = (key: MessageKey) => string;

export function layerName(node: SceneNode, t?: Translator) {
  if (node.id.endsWith(":background")) return t?.("layers.pageBackground") ?? "Page background";
  if (node.id.endsWith(":border")) return t?.("layers.pageBorder") ?? "Page border";
  if (node.id === "top-image") return t?.("layers.topImage") ?? "Top image";
  if (node.kind === "image") return t?.("layers.photo") ?? "Photo";
  if (node.kind === "rect") return t?.("layers.rectangle") ?? "Rectangle";
  return node.text?.trim() || (t?.("layers.textValue") ?? "Text value");
}

export default function EditorLayers() {
  const { t } = useLocale();
  const scene = useAtomValue(EditorSceneAtom);
  const { name } = useAtomValue(TemplateAtom);
  const edits = useAtomValue(EditorLayoutsAtom)[name]?.present;
  const change = useSetAtom(EditLayoutAtom);
  const [selected, select] = useAtom(SelectedLayerAtom);

  return (
    <nav aria-label={t("layers.documentLayers")} className="space-y-3 p-2">
      {scene.pages.map((page, index) => {
        const labels = new Map(page.nodes.map((node) => [node.id, node.text]));
        return (
          <details key={page.id} open>
            <summary className="text-foreground hover:bg-secondary cursor-pointer rounded-none px-2 py-2 text-[0.8125rem] font-semibold">
              <File size={13} className="mx-1 inline" /> {t("layers.page", { number: index + 1 })}
              {page.id === "photographs" ? t("layers.photosSuffix") : ""}
            </summary>
            <ul className="ml-3 border-l border-neutral-200 pl-1">
              {[...page.nodes].reverse().map((node) => {
                const Icon =
                  node.kind === "text" ? Type : node.kind === "image" ? ImageIcon : Square;
                const field = node.id.replace(/:(value|separator)$/, ":label");
                const label =
                  field === node.id
                    ? layerName(node, t)
                    : `${labels.get(field) || t("layers.field")} · ${node.id.endsWith(":value") ? t("layers.value") : t("layers.separator")}`;
                return (
                  <li
                    key={node.id}
                    className={`flex min-w-0 items-center rounded-none ${selected === node.id ? "bg-secondary text-neutral-900" : "text-foreground hover:bg-secondary"}`}
                  >
                    <button
                      type="button"
                      aria-pressed={selected === node.id}
                      onClick={() => select(node.id)}
                      title={label}
                      className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left text-[0.8125rem]"
                    >
                      <Icon size={13} className="shrink-0" />
                      <span className={`truncate ${node.hidden ? "opacity-50" : ""}`}>{label}</span>
                    </button>
                    {node.locked ? (
                      <Lock size={12} className="mr-2 shrink-0 text-neutral-500" />
                    ) : (
                      <button
                        type="button"
                        title={node.hidden ? t("layers.showLayer") : t("layers.hideLayer")}
                        aria-label={`${node.hidden ? t("layers.show") : t("layers.hide")} ${label}`}
                        className="hover:bg-secondary grid size-[44px] shrink-0 place-items-center"
                        onClick={() =>
                          change({
                            type: "change",
                            edits: { [node.id]: { ...edits?.[node.id], hidden: !node.hidden } },
                          })
                        }
                      >
                        {node.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}
