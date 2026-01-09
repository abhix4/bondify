"use client";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useAtom, useSetAtom } from "jotai";
import { CustomAtom, TemplateAtom } from "@/atoms/user";

import Image from "next/image";
import { templates } from "@/lib/templates";

export default function Templates() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [template] = useAtom(TemplateAtom);
  const setTemplate = useSetAtom(TemplateAtom);

  const setCustom = useSetAtom(CustomAtom);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setCustom({
      imageUrl: URL.createObjectURL(selected),
    });
  };
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger>
          <div>
            {" "}
            Templates{" "}
            <span className="border border-yellow-400 bg-yellow-200 px-2 py-0.5 text-[10px]">
              New
            </span>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
            {templates.map((temp, index) => (
              <div
                key={index}
                className={`flex max-h-60 items-center justify-center overflow-hidden border p-1 active:scale-98 ${temp.name === template.name && "border-2 border-solid border-yellow-300"} cursor-pointer border-dashed`}
                onClick={() =>
                  setTemplate({
                    name: temp.name,
                  })
                }
              >
                <Image
                  src={temp.image}
                  width={140}
                  height={400}
                  alt={temp.name}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
