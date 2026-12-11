import { useId, useLayoutEffect, useRef, useState } from "react";
import { Control, UseFormRegister, useFieldArray, useWatch } from "react-hook-form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import styles from "./editor-workspace.module.css";

export default function Section({
  name,
  control,
  register,
}: {
  name: keyof BiodataForm;
  control: Control<BiodataForm>;
  register: UseFormRegister<BiodataForm>;
}) {
  const { fields, append, remove } = useFieldArray({ control, name });
  const values = useWatch({ control, name });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const sectionId = useId();
  const addButton = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (nextFocus.current) {
      document.getElementById(nextFocus.current)?.focus();
      nextFocus.current = null;
    }
  }, [editingIndex]);

  return (
    <div className={styles.fieldList}>
      {fields.map((field, index) => {
        const label = values?.[index]?.label || "Untitled field";
        const valueId = `${sectionId}-value-${index}`;
        const editing = editingIndex === index;
        const finishEditing = () => {
          nextFocus.current = valueId;
          setEditingIndex(null);
        };

        return (
          <div key={field.id} className={styles.fieldRow}>
            {editing ? (
              <div className="flex min-w-0 items-center gap-1">
                <Input
                  {...register(`${name}.${index}.label`)}
                  aria-label="Field name"
                  placeholder="Field name"
                  className="h-8 rounded-none border-yellow-400 px-2 text-base shadow-none md:text-sm"
                  autoFocus
                  onFocus={(event) => event.currentTarget.select()}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      finishEditing();
                    }
                  }}
                />
                <button
                  type="button"
                  aria-label="Done renaming field"
                  title="Done"
                  className="grid size-8 shrink-0 place-items-center bg-yellow-100 hover:bg-yellow-200"
                  onClick={finishEditing}
                >
                  <Check size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${label}`}
                  title="Remove field"
                  className="grid size-8 shrink-0 place-items-center text-neutral-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => {
                    remove(index);
                    setEditingIndex(null);
                    addButton.current?.focus();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <div className="flex min-h-7 items-center justify-between gap-2">
                <label
                  htmlFor={valueId}
                  className="min-w-0 text-[13px] font-medium break-words text-neutral-700"
                >
                  {label}
                </label>
                <button
                  type="button"
                  onClick={() => setEditingIndex(index)}
                  aria-label={`Edit ${label} field`}
                  title="Rename or remove field"
                  className={`${styles.renameField} grid size-7 shrink-0 place-items-center text-neutral-600 hover:bg-yellow-50 hover:text-neutral-900`}
                >
                  <Pencil size={13} />
                </button>
              </div>
            )}
            <Input
              {...register(`${name}.${index}.value`)}
              id={valueId}
              aria-label={label}
              placeholder={`Enter ${label.toLowerCase()}`}
              className="h-10 rounded-none border-neutral-300 bg-white px-3 text-base shadow-none focus-visible:border-yellow-600 focus-visible:ring-yellow-500/30 md:text-sm"
            />
          </div>
        );
      })}
      <Button
        ref={addButton}
        type="button"
        variant="ghost"
        onClick={() => {
          append({ editorId: crypto.randomUUID(), label: "", value: "" }, { shouldFocus: false });
          setEditingIndex(fields.length);
        }}
        className={`${styles.addField} mt-3 h-9 w-full gap-2 text-xs`}
      >
        <Plus size={14} /> Add field
      </Button>
    </div>
  );
}
