"use client";
import { UserAtom } from "@/atoms/user";
import { ContactDetails } from "@/components/contact-details";
import { FamilyDetails } from "@/components/family-details";
import HowItWorks from "@/components/how-it-works";

import { PersonalDetails } from "@/components/personal-details";
import { Button } from "@/components/ui/button";

import { useAtom, useSetAtom } from "jotai";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import PdfPreview from "@/components/pdf-viewer";

export default function CreateBiodata() {
  const { register, handleSubmit, unregister } = useForm();
  const [data, setData] = useState("");
  const setUserData = useSetAtom(UserAtom);
  const userData = useAtom(UserAtom);
  console.log(data);
  const containerRef = useRef(null);

  const [seenOnboarding, setSeenOnboarding] = useState(true);
  useEffect(() => {
    const onboarding = localStorage.getItem("seenHowItWorks");
    setSeenOnboarding(onboarding === "true");
  }, []);

  return (
    <div
      className="flex flex-col bg-[#F9F8F8] md:flex-row gap-4 p-4 h-screen w-full"
      ref={containerRef}
    >
      <div className="md:w-1/2 bg-white  border border-neutral-150 overflow-y-auto  [scrollbar-width:none] relative">
        {/* <SidebarTrigger /> */}
        <div className="flex flex-col gap-6 px-6 py-8">
          <PersonalDetails register={register} unregister={unregister} />
          <Separator />
          <FamilyDetails register={register} unregister={unregister} />
          <Separator />
          <ContactDetails register={register} unregister={unregister} />
        </div>
        <div className="sticky bottom-0 backdrop-blur-md bg-white/60 flex items-center justify-end h-20 w-full rounded-b-lg px-6">
          <Button
            onClick={handleSubmit((data) => {
              setData(JSON.stringify(data));
              setUserData({
                Name: data.Name,
                DateOfBirth: data.DateOfBirth,
                PlaceOfBirth: data.PlaceOfBirth,
                Rashi: data.Rashi,
                Nakshatra: data.Nakshatra,
                Complexion: data.Complexion,
                Height: data.Height,
                Education: data.Education,
                Job: data.Job,
                FatherName: data.fatherName,
                FatherOccupation: data.fatherOccupation,
                MotherName: data.motherName,
                MotherOccupation: data.motherOccupation,
                Siblings: data.siblings,
                Address: data.residentialAddress,
                ContactNumber: data.contactNumber,
                ...data, // This will include any extra fields not listed above
              });
              console.log("jotai", userData);
              toast.success(
                "Data submitted successfully! You can now view the PDF.",
              );
            })}
            className="w-20 cursor-pointer text-black bg-yellow-300 hover:bg-yellow-200 border border-yellow-500 font-medium  active:scale-98 transition-colors ease-out duration-150"
          >
            Submit
          </Button>
        </div>
      </div>
      <div className="md:w-1/2 px-8 py-4 bg-white border border-neutral-150 overflow-y-auto [scrollbar-width:none]">
        {<PdfPreview />}
      </div>
      {/* {
      seenOnboarding ? null : <div className="w-full h-screen absolute top-0 left-0 bg-black/50 z-10 flex items-center justify-center">
      <HowItWorks setSeenOnboarding={setSeenOnboarding}/>
     </div>
     } */}
    </div>
  );
}
