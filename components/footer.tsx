'use client'
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useSetAtom } from "jotai";
import { CustomAtom } from "@/atoms/user";
import InfoIcon from "./svg/info";


export default function Footer(){
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const setCustom = useSetAtom(CustomAtom)
      const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setCustom({
        imageUrl:  URL.createObjectURL(selected)
    })
  }
    return (
        <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger>Footer</AccordionTrigger>
        <AccordionContent>
          <div>
           <p className="text-base">Footer</p>
         
          
         
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
    )
}