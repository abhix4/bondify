"use client";

import { useAtom, useAtomValue } from "jotai";
import { Check, ImagePlus, Pipette, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { CustomAtom, TemplateAtom } from "@/atoms/user";
import { headingInk, templates } from "@/lib/templates";
import { readDraftImage } from "@/lib/draft-image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { PopoverClose, Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Color } from "./color-picker";
import styles from "./editor-workspace.module.css";
import { useLocale } from "./locale-provider";

const inks = [
  ["Saffron", "#b94800"],
  ["Rose", "#99374b"],
  ["Plum", "#6e3f79"],
  ["Indigo", "#31426b"],
  ["Peacock", "#14615e"],
  ["Cocoa", "#533526"],
] as const;
const fonts = [
  ["auto", "Template default"],
  ["DM Sans", "DM Sans"],
  ["Eczar", "Eczar"],
  ["Times-Roman", "Times"],
  ["Times-Italic", "Times italic"],
  ["Helvetica", "Helvetica"],
  ["Helvetica-Oblique", "Helvetica italic"],
  ["Courier", "Courier"],
  ["Courier-Oblique", "Courier italic"],
] as const;
const colors = [
  ["backgroundColor", "Paper"],
  ["labelColor", "Labels"],
  ["valueColor", "Values"],
  ["borderColor", "Border"],
] as const;

export default function DocumentSettings() {
  const { t } = useLocale();
  const inkName = {
    Saffron: t("settings.saffron"),
    Rose: t("settings.rose"),
    Plum: t("settings.plum"),
    Indigo: t("settings.indigo"),
    Peacock: t("settings.peacock"),
    Cocoa: t("settings.cocoa"),
  } as Record<string, string>;
  const fontName = {
    auto: t("settings.templateDefault"),
    "Times-Roman": t("settings.times"),
    "Times-Italic": t("settings.timesItalic"),
    Helvetica: t("settings.helvetica"),
    "Helvetica-Oblique": t("settings.helveticaItalic"),
    Courier: t("settings.courier"),
    "Courier-Oblique": t("settings.courierItalic"),
  } as Record<string, string>;
  const colorName = {
    backgroundColor: t("settings.paper"),
    labelColor: t("settings.labels"),
    valueColor: t("settings.values"),
    borderColor: t("settings.border"),
  } as Record<string, string>;
  const template = useAtomValue(TemplateAtom).name;
  const [custom, setCustom] = useAtom(CustomAtom);
  const ink = headingInk(template, custom.headerColor);
  const colour = (key: keyof typeof custom) =>
    custom[key] ||
    (key === "backgroundColor"
      ? templates.find((t) => t.name === template)?.paper || "#ffffff"
      : key === "labelColor"
        ? "#625856"
        : "#282321");
  const change = (key: keyof typeof custom, value: string) =>
    setCustom((prev) => ({ ...prev, [key]: value }));
  const colorPicker = (key: keyof typeof custom, title: string) => (
    <Popover>
      <PopoverTrigger type="button" className={styles.colorChoice} aria-label={title}>
        {key === "headerColor" ? (
          <Pipette size={16} />
        ) : (
          <>
            <span style={{ backgroundColor: colour(key) }} />
            {title}
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={title} className="max-w-[92vw] p-3">
        <div className="flex items-center justify-between pl-2 font-medium">
          {title}
          <PopoverClose />
        </div>
        <Color
          updateColor={(color) => change(key, color)}
          defaultColor={key === "headerColor" ? ink : colour(key)}
        />
      </PopoverContent>
    </Popover>
  );
  return (
    <>
      <div className={styles.inks} role="group" aria-label={t("settings.headingColour")}>
        <span>{t("settings.headingColour")}</span>
        {inks.map(([name, color]) => (
          <button
            key={color}
            type="button"
            aria-label={inkName[name] ?? name}
            title={inkName[name] ?? name}
            aria-pressed={ink === color}
            style={{ color }}
            onClick={() => change("headerColor", color)}
          >
            <span>{ink === color && <Check size={13} strokeWidth={3} />}</span>
          </button>
        ))}
        {colorPicker("headerColor", t("settings.customHeading"))}
      </div>
      {custom.headerColor && (
        <button
          type="button"
          className="text-primary mb-4 text-sm underline underline-offset-4"
          onClick={() => change("headerColor", "")}
        >
          {t("settings.useTemplateColour")}
        </button>
      )}
      <Accordion type="single" collapsible>
        <AccordionItem value="document">
          <AccordionTrigger>
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={16} /> {t("settings.document")}
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className={styles.docSettings}>
              <label className={styles.include}>
                <input
                  type="checkbox"
                  checked={custom.emptyFields !== "omit"}
                  onChange={(event) =>
                    change("emptyFields", event.target.checked ? "include" : "omit")
                  }
                />
                {t("settings.includeEmpty")}
              </label>
              <label className={styles.include}>
                <input
                  type="checkbox"
                  checked={custom.spacing === "auto"}
                  onChange={(event) => change("spacing", event.target.checked ? "auto" : "regular")}
                />
                {t("settings.fitOnePage")}
              </label>
              <div className={styles.typeSettings}>
                <label>
                  {t("settings.font")}
                  <select
                    aria-label={t("settings.selectFont")}
                    value={custom.font}
                    onChange={(event) => change("font", event.target.value)}
                  >
                    {fonts.map(([id, label]) => (
                      <option key={id} value={id}>
                        {fontName[id] ?? label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("settings.headings")}
                  <select
                    aria-label={t("settings.headingSize")}
                    value={custom.headerSize}
                    onChange={(event) => change("headerSize", event.target.value)}
                  >
                    {[16, 18, 20, 22, 24].map((size) => (
                      <option key={size} value={size}>
                        {size} pt
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("settings.bodyText")}
                  <select
                    aria-label={t("settings.bodySize")}
                    value={custom.sectionSize}
                    onChange={(event) => change("sectionSize", event.target.value)}
                  >
                    {[10, 12, 13, 14, 16, 18].map((size) => (
                      <option key={size} value={size}>
                        {size} pt
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={styles.docColors}>
                {colors.map(([key, label]) =>
                  key !== "borderColor" || template === "basic" ? (
                    <div key={key}>{colorPicker(key, colorName[key] ?? label)}</div>
                  ) : null,
                )}
              </div>
              <label>
                {t("settings.headerText")}
                <input
                  type="text"
                  placeholder={t("settings.headerPlaceholder")}
                  value={custom.headerText ?? ""}
                  onChange={(event) => change("headerText", event.target.value)}
                />
              </label>
              <label>
                {t("settings.footerText")}
                <input
                  type="text"
                  placeholder={t("settings.footerPlaceholder")}
                  value={custom.footerText ?? ""}
                  onChange={(event) => change("footerText", event.target.value)}
                />
              </label>
              <div className="flex items-center gap-2">
                <label className={styles.emblem}>
                  {custom.imageUrl ? (
                    <img src={custom.imageUrl} alt="" className="size-9 object-contain" />
                  ) : (
                    <ImagePlus size={18} />
                  )}
                  {custom.imageUrl ? t("settings.replaceTopImage") : t("settings.addTopImage")}
                  <input
                    type="file"
                    aria-label={t("settings.chooseTopImage")}
                    accept="image/*"
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (!file) return;
                      try {
                        change("imageUrl", await readDraftImage(file));
                      } catch {
                        toast.error(t("editor.couldNotReadImage"));
                      }
                    }}
                  />
                </label>
                {custom.imageUrl && (
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={t("settings.removeTopImage")}
                    onClick={() => change("imageUrl", "")}
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}
