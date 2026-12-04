"use client";
import { useAtom, useSetAtom } from "jotai";
import { SelectedLayerAtom, TemplateAtom } from "@/atoms/user";
import { Check } from "lucide-react";
import Image from "next/image";
import { templates } from "@/lib/templates";

const names: Record<string, string> = {
  basic: "The Classic",
  "goth-border": "Timeless",
  "floral-border": "Golden Frame",
  border3: "Celebration",
  "floral-lily": "Wildflower",
  "floral-lily-2": "Botanical",
  "bottom-flower": "In Bloom",
  petals: "Garden Party",
  "flowers-border": "Floral Embrace",
  "flowers-border2": "Marigold",
  christmas: "Festive",
  "minimal-flower": "Quiet Beauty",
};

export default function Templates() {
  const [template, setTemplate] = useAtom(TemplateAtom);
  const selectLayer = useSetAtom(SelectedLayerAtom);
  return (
    <div className="grid grid-cols-2 gap-3 border-b border-neutral-200 p-4">
      {templates.map((temp) => (
        <button
          key={temp.name}
          type="button"
          aria-label={`Use ${names[temp.name]} template`}
          aria-pressed={temp.name === template.name}
          onClick={() => {
            if (temp.name === template.name) return;
            setTemplate({ name: temp.name });
            selectLayer(null);
          }}
          className="group min-w-0 text-left"
        >
          <div
            className={`relative flex aspect-[0.76] items-center justify-center overflow-hidden rounded-none border p-2 transition ${temp.name === template.name ? "border-yellow-500 bg-yellow-50 ring-1 ring-yellow-500" : "border-neutral-200 bg-neutral-50 hover:border-neutral-400"}`}
          >
            <Image
              src={temp.image}
              width={140}
              height={200}
              alt={temp.name}
              className="h-full w-full bg-white object-contain"
              draggable={false}
            />
            {temp.name === template.name && (
              <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-none bg-yellow-300 text-neutral-950">
                <Check size={11} />
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between px-0.5">
            <span
              className={`truncate text-xs ${temp.name === template.name ? "font-semibold text-neutral-900" : "text-neutral-700"}`}
            >
              {names[temp.name]}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
