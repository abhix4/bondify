import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Control, UseFormRegister, useFieldArray, useWatch } from "react-hook-form";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ListFilter,
  PencilLine,
  Plus,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import styles from "./editor-workspace.module.css";
import { fieldKey } from "@/lib/biodata-import";
import type { MessageKey } from "@/lib/i18n";
import { useLocale } from "./locale-provider";

import { PopoverClose, Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

const fieldMessageKeys: Record<string, MessageKey> = {
  "Full Name": "field.fullName",
  "Date of Birth": "field.dob",
  Height: "field.height",
  Education: "field.education",
  Occupation: "field.occupation",
  "Current City": "field.city",
  "Father Name": "field.fatherName",
  "Father Occupation": "field.fatherOccupation",
  "Mother Name": "field.motherName",
  "Mother Occupation": "field.motherOccupation",
  Siblings: "field.siblings",
  "Phone Number": "field.phone",
  "Resident Address": "field.residentAddress",
  "Permanent Address": "field.permanentAddress",
  "Place of Birth": "field.placeOfBirth",
  "Time of Birth": "field.timeOfBirth",
  Rashi: "field.rashi",
  Nakshatra: "field.nakshatra",
  Gotra: "field.gotra",
  Manglik: "field.manglik",
  "Mother Tongue": "field.motherTongue",
  Religion: "field.religion",
  Caste: "field.caste",
  "Marital Status": "field.maritalStatus",
  Income: "field.income",
  Hobbies: "field.hobbies",
  Weight: "field.weight",
  Complexion: "field.complexion",
  "About Me": "field.aboutMe",
  "Partner Preferences": "field.partnerPreferences",
  Brothers: "field.brothers",
  Sisters: "field.sisters",
  "Family Type": "field.familyType",
  "Native Place": "field.nativePlace",
  "Family Background": "field.familyBackground",
  Email: "field.email",
  "Contact Person": "field.contactPerson",
  "Alternate Number": "field.alternateNumber",
};

export default function Section({
  exampleRows,
  name,
  control,
  register,
  onEdit,
}: {
  exampleRows: BiodataField[];
  name: keyof BiodataForm;
  control: Control<BiodataForm>;
  register: UseFormRegister<BiodataForm>;
  onEdit: () => void;
}) {
  const { t } = useLocale();
  const fieldLabel = (label: string) => {
    const key = fieldMessageKeys[label];
    return key ? t(key) : label;
  };
  const suggestions: Record<keyof BiodataForm, Record<string, string[]>> = {
    personalDetails: {
      [t("section.birthHoroscope")]: [
        "Place of Birth",
        "Time of Birth",
        "Rashi",
        "Nakshatra",
        "Gotra",
        "Manglik",
      ],
      [t("section.background")]: ["Mother Tongue", "Religion", "Caste", "Marital Status"],
      [t("section.aboutYou")]: [
        "Income",
        "Hobbies",
        "Weight",
        "Complexion",
        "About Me",
        "Partner Preferences",
      ],
    },
    familyDetails: {
      [t("section.family")]: [
        "Brothers",
        "Sisters",
        "Family Type",
        "Native Place",
        "Family Background",
      ],
    },
    contactDetails: {
      [t("section.contact")]: ["Email", "Contact Person", "Alternate Number"],
    },
  };
  const { fields, append, remove, move, insert } = useFieldArray({ control, name });
  const watched = useWatch({ control, name });
  // On a move, useFieldArray can update before useWatch. Keep controls and
  // Undo attached to the row being rendered throughout that transition.
  const values = fields.map((field, index) => {
    const row = watched[index];
    return row && row.editorId === field.editorId ? row : field;
  });
  const [removed, setRemoved] = useState<{ row: BiodataField; index: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<string | null>(null);
  const chosen = useRef(false);
  const toCanonical = (label: string) => {
    for (const [english, key] of Object.entries(fieldMessageKeys)) {
      if (t(key) === label) return english;
    }
    return label;
  };
  const labels = new Set(values?.map((row) => fieldKey(toCanonical(row.label))));
  const groups = suggestions[name];
  const extra = exampleRows
    .map((row) => row.label)
    .filter((label) => !Object.values(groups).flat().includes(label));
  const options = Object.entries({ ...groups, [t("section.otherFields")]: extra }).map(
    ([group, labelsInGroup]) => ({
      group,
      items: labelsInGroup.filter(
        (label) =>
          !labels.has(fieldKey(label)) && label.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    }),
  );

  const focusNext = () => {
    if (!nextFocus.current) return;
    const input = document.getElementById(nextFocus.current);
    input?.focus();
    input?.scrollIntoView({ block: "nearest" });
    nextFocus.current = null;
  };
  useLayoutEffect(() => {
    if (!chosen.current) focusNext();
  }, [fields, editing, custom]);

  const addField = (label = "") => {
    setEditing(false);
    setRemoved(null);
    onEdit();
    chosen.current = true;
    nextFocus.current = `${name}-${label ? "value" : "label"}-${fields.length}`;
    append({ editorId: crypto.randomUUID(), label, value: "" }, { shouldFocus: false });
    setCustom(label ? null : fields.length);
    setOpen(false);
  };
  const reorder = (i: number, by: number) => {
    nextFocus.current = `${name}-label-${i + by}`;
    setRemoved(null);
    move(i, i + by);
  };
  const removeField = (index: number) => {
    const { editorId, label, value } = values[index];
    onEdit();
    setCustom(null);
    nextFocus.current = `${name}-undo`;
    setRemoved({ row: { editorId, label, value }, index });
    remove(index);
  };

  const undoRow = removed && (
    <div className={styles.removed}>
      <span role="status">
        {t("section.fieldRemoved", { field: removed.row.label || t("section.fieldRemovedLabel") })}
      </span>
      <button
        id={`${name}-undo`}
        type="button"
        onClick={() => {
          nextFocus.current = `${name}-value-${removed.index}`;
          insert(removed.index, removed.row, { shouldFocus: false });
          setRemoved(null);
        }}
      >
        <Undo2 size={15} />
        {t("common.undo")}
      </button>
      <button
        type="button"
        aria-label={t("section.dismiss")}
        onClick={() => {
          setRemoved(null);
          addButton.current?.focus();
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
  const compact = new Set<number>();
  if (!editing && custom === null) {
    for (let i = 0; i < values.length - 1; i++) {
      const pair = values[i].label + "|" + values[i + 1].label;
      if (
        [
          `${t("field.dob")}|${t("field.height")}`,
          `${t("field.education")}|${t("field.occupation")}`,
          `${t("field.fatherName")}|${t("field.fatherOccupation")}`,
          `${t("field.motherName")}|${t("field.motherOccupation")}`,
          `${t("field.rashi")}|${t("field.nakshatra")}`,
          `${t("field.placeOfBirth")}|${t("field.timeOfBirth")}`,
        ].includes(pair)
      ) {
        compact.add(i);
        compact.add(++i);
      }
    }
  }
  return (
    <div className={styles.fieldList}>
      {fields.map((field, index) => {
        const label = values[index]?.label || t("section.untitled");
        const valueId = `${name}-value-${index}`;
        const rename = editing || custom === index;
        const example = exampleRows.find((row) => row.label === label)?.value;
        const finish = () => {
          nextFocus.current = valueId;
          setCustom(null);
          setEditing(false);
        };
        const inputProps = {
          ...register(`${name}.${index}.value`, { onChange: onEdit }),
          id: valueId,
          "aria-label": label,
          placeholder: example
            ? t("section.example", { example })
            : t("section.enterField", { field: label.toLowerCase() }),
          onFocus: () => {
            if (custom === index) setCustom(null);
          },
        };
        return (
          <Fragment key={field.id}>
            {removed?.index === index && undoRow}
            <div className={styles.fieldRow} data-compact={compact.has(index)}>
              {rename ? (
                <div className={styles.editRow}>
                  <input
                    {...register(`${name}.${index}.label`, { onChange: onEdit })}
                    id={`${name}-label-${index}`}
                    aria-label={
                      editing
                        ? t("section.fieldNameAria", { number: index + 1 })
                        : t("section.fieldName")
                    }
                    placeholder={t("section.fieldName")}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        finish();
                      }
                    }}
                  />
                  {editing ? (
                    <>
                      <button
                        type="button"
                        aria-label={t("section.moveUp", { label })}
                        disabled={index === 0}
                        onClick={() => reorder(index, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={t("section.moveDown", { label })}
                        disabled={index === fields.length - 1}
                        onClick={() => reorder(index, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      aria-label={t("section.doneRenaming")}
                      onClick={finish}
                    >
                      <Check size={17} />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={t("section.removeField", { label })}
                    title={t("section.removeFieldTitle")}
                    onClick={() => removeField(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <label htmlFor={valueId}>{label}</label>
              )}
              {/address|about me|preferences|background/i.test(label) ? (
                <textarea {...inputProps} rows={2} />
              ) : (
                <input
                  {...inputProps}
                  type="text"
                  inputMode={
                    /phone|alternate number/i.test(label)
                      ? "tel"
                      : /email/i.test(label)
                        ? "email"
                        : "text"
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      document.getElementById(`${name}-value-${index + 1}`)?.focus();
                    }
                  }}
                />
              )}
            </div>
          </Fragment>
        );
      })}
      {removed?.index === fields.length && undoRow}
      <div className={styles.formTools}>
        <Popover
          open={open}
          onOpenChange={(value) => {
            setOpen(value);
            setQuery("");
          }}
        >
          <PopoverTrigger ref={addButton} className="app-button is-small is-secondary">
            <Plus size={16} /> {t("section.addField")} <ChevronDown size={14} />
          </PopoverTrigger>
          <PopoverContent
            align="start"
            aria-label={t("section.addFieldAria")}
            collisionPadding={12}
            className={styles.picker}
            onOpenAutoFocus={(event) => {
              if (window.matchMedia("(pointer: coarse)").matches) {
                event.preventDefault();
                (event.currentTarget as HTMLElement).focus();
              }
            }}
            onCloseAutoFocus={(event) => {
              if (chosen.current) {
                event.preventDefault();
                chosen.current = false;
                focusNext();
              }
            }}
          >
            <div className={styles.fieldSearch}>
              <input
                type="search"
                placeholder={t("section.searchFields")}
                aria-label={t("section.searchFields")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <PopoverClose />
            </div>
            {query && !options.some((group) => group.items.length > 0) && (
              <p className="mb-3 text-sm" role="status">
                {t("section.noMatches")}
              </p>
            )}
            <button
              type="button"
              className="app-button is-secondary is-small w-full"
              onClick={() => addField()}
            >
              <PencilLine size={16} /> {t("section.customField")}
            </button>
            {options.map(({ group, items }) =>
              items.length ? (
                <div key={group}>
                  <h3>{group}</h3>
                  {items.map((label) => (
                    <button
                      key={label}
                      className="app-button is-small is-quiet"
                      type="button"
                      onClick={() => addField(label)}
                    >
                      <Plus size={14} />
                      {fieldLabel(label)}
                    </button>
                  ))}
                </div>
              ) : null,
            )}
          </PopoverContent>
        </Popover>
        {fields.length > 0 && (
          <button
            className={editing ? "app-button is-small" : "app-button is-small is-quiet"}
            type="button"
            aria-pressed={editing}
            onClick={() => {
              setCustom(null);
              if (!editing) {
                nextFocus.current = `${name}-label-0`;
                onEdit();
              }
              setRemoved(null);
              setEditing(!editing);
            }}
          >
            {editing ? (
              <>
                <Check size={16} /> {t("section.doneEditing")}
              </>
            ) : (
              <>
                <ListFilter size={16} /> {t("section.editFields")}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
