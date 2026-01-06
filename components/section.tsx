import { Control, UseFormRegister, useFieldArray } from "react-hook-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Trash2 } from "lucide-react";

export default function Section({
  title,
  name,
  control,
  register,
}: {
  title: string;
  name: "personalDetails" | "contactDetails" | "familyDetails";
  control: Control<any>;
  register: UseFormRegister<any>;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  });

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger className="tracking-tight">{title}</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-3">
                <Input
                  {...register(`${name}.${index}.label`)}
                  placeholder="Label"
                  className="input w-1/2 bg-neutral-50"
                />

                <Input
                  {...register(`${name}.${index}.value`)}
                  placeholder="Value"
                  className="input w-1/2 flex-1"
                />

                <Button
                  variant="outline"
                  className="cursor-pointer border border-dashed p-2"
                  onClick={() => remove(index)}
                >
                  <Trash2 size={18} className="text-red-600" />
                </Button>
              </div>
            ))}

            <Button
              type="button"
              onClick={() => append({ label: "", value: "" })}
              className="mt-4 w-fit border border-dashed border-black/40 bg-black/10 text-black hover:bg-black/15"
            >
              Add Field
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
