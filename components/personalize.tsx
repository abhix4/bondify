"use client";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useAtom, useSetAtom } from "jotai";
import { CustomAtom } from "@/atoms/user";
import InfoIcon from "./svg/info";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Color } from "./color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";

export default function ImageSelector() {
  const setCustom = useSetAtom(CustomAtom);
  const [customData] = useAtom(CustomAtom);
  const preview = customData.imageUrl;
  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.currentTarget.files?.[0];
    if (!selected) return;
    event.currentTarget.value = "";
    try {
      const imageUrl = await readDraftImage(selected);
      setCustom((previous) => ({ ...previous, imageUrl }));
    } catch {
      toast.error("Could not read the image.");
    }
  };
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger>Document settings</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col items-stretch gap-6">
            <div>
              <p className="text-base">Select top image</p>

              <div className="relative mt-4 flex h-40 w-50 flex-col items-center justify-center border border-dashed text-black/15 transition-colors duration-200 ease-out hover:bg-black/5">
                {!preview && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-image-plus-icon lucide-image-plus"
                  >
                    <path d="M16 5h6" />
                    <path d="M19 2v6" />
                    <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    <circle cx="9" cy="9" r="2" />
                  </svg>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0"
                  onChange={handleChange}
                />
                {preview && (
                  <img src={preview} alt="preview" className="h-full w-full object-contain" />
                )}
              </div>
              <p className="mt-2 inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                <InfoIcon /> tap to edit [ supports png, jpg ]{" "}
              </p>
            </div>

            <div>
              <p className="mb-6 text-base">
                Quotes <span className="text-xs text-neutral-400">(optional)</span>
              </p>
              <Label>Header text</Label>
              <Input
                type="text"
                className="mt-1 rounded-none"
                value={customData.headerText ?? ""}
                onChange={(e) => setCustom((prev) => ({ ...prev, headerText: e.target.value }))}
              />
              <Label className="mt-4">Footer text</Label>
              <Input
                type="text"
                className="mt-1 rounded-none"
                value={customData.footerText ?? ""}
                onChange={(e) => setCustom((prev) => ({ ...prev, footerText: e.target.value }))}
              />
            </div>

            <div>
              <p className="mb-6 text-base">Customize </p>
              <Label>Select Font</Label>
              {/* <Input type="text" className="mt-1 rounded-none" onChange={(e) => setCustom((prev) => ({...prev, headerText: e.target.value}))}/> */}
              <Select
                onValueChange={(value) => setCustom((prev) => ({ ...prev, font: value }))}
                value={customData.font}
              >
                <SelectTrigger className="mt-1 w-[180px] rounded-none">
                  <SelectValue placeholder="Select a font" />
                </SelectTrigger>
                <SelectContent className="rounded-none [&_[data-slot=select-item]]:rounded-none">
                  <SelectGroup>
                    <SelectLabel>Fonts</SelectLabel>
                    <SelectItem value="Courier">Courier</SelectItem>

                    <SelectItem value="Courier-Oblique">Courier-Oblique</SelectItem>
                    <SelectItem value="Helvetica">Helvetica</SelectItem>

                    <SelectItem value="Helvetica-Oblique">Helvetica-Oblique</SelectItem>
                    <SelectItem value="Times-Roman">Times-Roman</SelectItem>
                    <SelectItem value="Times-Italic">Times-Italic</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Label className="mt-4">Header Size</Label>
              <Select
                onValueChange={(value) => setCustom((prev) => ({ ...prev, headerSize: value }))}
                value={customData.headerSize}
              >
                <SelectTrigger className="mt-1 w-[180px] rounded-none">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent className="rounded-none [&_[data-slot=select-item]]:rounded-none">
                  <SelectGroup>
                    <SelectLabel>Text size</SelectLabel>
                    <SelectItem value="16">16</SelectItem>
                    <SelectItem value="18">18</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="22">22</SelectItem>
                    <SelectItem value="24">24</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Label className="mt-4">Section size</Label>
              <Select
                onValueChange={(value) => setCustom((prev) => ({ ...prev, sectionSize: value }))}
                value={customData.sectionSize}
              >
                <SelectTrigger className="mt-1 w-[180px] rounded-none">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent className="rounded-none [&_[data-slot=select-item]]:rounded-none">
                  <SelectGroup>
                    <SelectLabel>Text size</SelectLabel>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="12">12</SelectItem>
                    <SelectItem value="14">14</SelectItem>
                    <SelectItem value="16">16</SelectItem>
                    <SelectItem value="18">18</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <p className="mt-6 text-base">Customize colors</p>
          <div className="mt-4 grid grid-cols-1 gap-2">
            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="rounded-none">
                    Background Color{" "}
                    <span
                      className="h-6 w-6 border border-dashed"
                      style={{ backgroundColor: customData.backgroundColor }}
                    ></span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-none [&_.rcp]:rounded-none [&_.rcp-saturation]:rounded-none">
                  <Color
                    updateColor={(color) =>
                      setCustom((prev) => ({ ...prev, backgroundColor: color }))
                    }
                    defaultColor={customData.backgroundColor || ""}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="rounded-none">
                    Label Color
                    <span
                      className="h-6 w-6 border border-dashed"
                      style={{ backgroundColor: customData.labelColor }}
                    ></span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-none [&_.rcp]:rounded-none [&_.rcp-saturation]:rounded-none">
                  <Color
                    updateColor={(color) => setCustom((prev) => ({ ...prev, labelColor: color }))}
                    defaultColor={customData.labelColor || ""}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="rounded-none">
                    Value Color
                    <span
                      className="h-6 w-6 border border-dashed"
                      style={{ backgroundColor: customData.valueColor }}
                    ></span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-none [&_.rcp]:rounded-none [&_.rcp-saturation]:rounded-none">
                  <Color
                    updateColor={(color) => setCustom((prev) => ({ ...prev, valueColor: color }))}
                    defaultColor={customData.valueColor || ""}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="rounded-none">
                    Heading Color
                    <span
                      className="h-6 w-6 border border-dashed"
                      style={{ backgroundColor: customData.headerColor }}
                    ></span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-none [&_.rcp]:rounded-none [&_.rcp-saturation]:rounded-none">
                  <Color
                    updateColor={(color) => setCustom((prev) => ({ ...prev, headerColor: color }))}
                    defaultColor={customData.headerColor || ""}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="rounded-none">
                    Border Color
                    <span
                      className="h-6 w-6 border border-dashed"
                      style={{ backgroundColor: customData.borderColor }}
                    ></span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-none [&_.rcp]:rounded-none [&_.rcp-saturation]:rounded-none">
                  <Color
                    updateColor={(color) => setCustom((prev) => ({ ...prev, borderColor: color }))}
                    defaultColor={customData.borderColor || ""}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
