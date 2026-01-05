'use client'
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useSetAtom } from "jotai";
import { CustomAtom } from "@/atoms/user";
import InfoIcon from "./svg/info";


export default function ImageSelector(){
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
        <AccordionTrigger>Personalize</AccordionTrigger>
        <AccordionContent>
          <div>
           <p className="text-base">Select asset</p>
         
           <div className="relative w-60 h-50 border border-dashed flex items-center justify-center text-black/15 flex-col mt-4 hover:bg-black/5 transition-colors ease-out duration-200">
            {
                !preview &&   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-image-plus-icon lucide-image-plus"><path d="M16 5h6"/><path d="M19 2v6"/><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/><circle cx="9" cy="9" r="2"/></svg>
            }
            <input type="file"
        accept="image/*" className="absolute inset-0 opacity-0" onChange={handleChange}/>
         {preview && (
        <img
          src={preview}
          alt="preview"
          className="w-full h-full object-contain"
        />
      )}
           </div>    
             <p className="inline-flex text-xs items-center justify-center gap-1 mt-2 text-neutral-400"><InfoIcon/> tap on the image to edit [ png, jpg ] </p>

            
          </div>

          <div>
         
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
    )
}