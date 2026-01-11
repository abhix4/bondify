"use client";
import { PdfBlobAtom, UserAtom } from "@/atoms/user";

import { Button } from "@/components/ui/button";

import { useAtom, useSetAtom } from "jotai";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import ImageSelector from "@/components/personalize";
import Footer from "@/components/templates";
import Section from "@/components/section";
import dynamic from "next/dynamic";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import ImageLayout from "@/components/images";
const PdfPreview = dynamic(() => import("@/components/pdf-viewer"), {
  ssr: false,
});

export default function CreateBiodata() {
  const [data, setData] = useState("");
  const setUserData = useSetAtom(UserAtom);
  const [pdfBlob] = useAtom(PdfBlobAtom);
  const userData = useAtom(UserAtom);
  const isMobile = useIsMobile();
  console.log(data);
  const containerRef = useRef(null);

  const { control, register, handleSubmit } = useForm<BiodataForm>({
    defaultValues: {
      personalDetails: [
        { label: "Full Name", value: "" },
        { label: "Date of Birth", value: "" },
        { label: "Place of Birth", value: "" },
        { label: "Rashi", value: "" },
        { label: "Nakshatra", value: "" },
        { label: "Complexion", value: "" },
        { label: "Height", value: "" },
        { label: "Weight", value: "" },
      ],
      familyDetails: [
        { label: "Father Name", value: "" },
        { label: "Father Occupation", value: "" },
        { label: "Mother Name", value: "" },
        { label: "Mother Occupation", value: "" },
        { label: "Siblings", value: "" },
      ],
      contactDetails: [
        { label: "Phone Number", value: "" },
        { label: "Resident Address", value: "" },
        { label: "Permanent Address", value: "" },
      ],
    },
  });

  const [seenOnboarding, setSeenOnboarding] = useState(true);
  useEffect(() => {
    const onboarding = localStorage.getItem("seenHowItWorks");
    setSeenOnboarding(onboarding === "true");
  }, []);

  const downloadPdf = () => {
    if (!pdfBlob) return;

    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "biodata.pdf";
    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const onSubmit = (data: BiodataForm) => {
    // console.log(data);
  };

  return (
    <main
      className="flex h-screen w-full flex-col gap-4 bg-[#F9F8F8] p-4 md:flex-row"
      ref={containerRef}
    >
      <div className="border-neutral-150 relative overflow-y-auto border border-dashed bg-white [scrollbar-width:none] md:w-1/2">
        <div className="flex flex-col pb-8">
          <ImageSelector />
          <form onSubmit={handleSubmit(onSubmit)} className="">
            <Section
              title="Personal Details"
              name="personalDetails"
              control={control}
              register={register}
            />

            <Section
              title="Family Details"
              name="familyDetails"
              control={control}
              register={register}
            />

            <Section
              title="Contact Details"
              name="contactDetails"
              control={control}
              register={register}
            />
          </form>
          <ImageLayout />
          <Footer />
        </div>
        <div className="sticky bottom-0 flex h-20 w-full items-center justify-end gap-2 rounded-b-lg bg-white/60 px-6 backdrop-blur-md">
          <Button
            onClick={downloadPdf}
            className="border border-dashed border-neutral-300 bg-yellow-50 px-4 py-2 text-black hover:bg-yellow-100 active:scale-97"
          >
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
              className="lucide lucide-download-icon lucide-download"
            >
              <path d="M12 15V3" />
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="m7 10 5 5 5-5" />
            </svg>
            Download PDF
          </Button>

          <Button
            onClick={handleSubmit((data) => {
              setData(JSON.stringify(data));
              setUserData({
                ...data,
              });
              console.log("jotai", userData);
              toast.success("Data submitted successfully!");
            })}
            className="w-24 cursor-pointer border border-yellow-500 bg-yellow-300 font-medium text-black transition-colors duration-150 ease-out hover:bg-yellow-200 active:scale-98"
          >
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
              className="lucide lucide-refresh-ccw-icon lucide-refresh-ccw"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            Refresh
          </Button>
        </div>
      </div>
      {isMobile ? (
        <Drawer>
          <DrawerTrigger className="flex w-full items-center justify-center gap-2 border border-dashed bg-white py-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-eye-icon lucide-eye"
            >
              <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
              <circle cx="12" cy="12" r="3" />
            </svg>{" "}
            Preview
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Preview</DrawerTitle>
            </DrawerHeader>
            <div className="border-neutral-150 overflow-y-auto border border-dashed bg-white px-8 py-4 [scrollbar-width:none]">
              {<PdfPreview />}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <div className="border-neutral-150 hidden overflow-y-auto border border-dashed bg-white px-8 py-4 [scrollbar-width:none] md:block md:w-1/2">
          {<PdfPreview />}
        </div>
      )}
    </main>
  );
}

//  defaultValues: {
//       personalDetails: [
//         { label: "Full Name", value: "Abhishek Singh" },
//         { label: "Date of Birth", value: "4 Aug 2002" },
//         { label: "Place of Birth", value: "Motihari" },
//         { label: "Rashi", value: "Leo" },
//         { label: "Nakshatra", value: "NA" },
//         { label: "Complexion", value: "White" },
//         { label: "Height", value: "5 ft 11 inch" },
//         { label: "Weight", value: "54 Kgs" },
//       ],
//       familyDetails: [
//         { label: "Father Name", value: "Vishwajeet Bahadur Singh Vishwajeet Bahadur Singh" },
//         { label: "Father Occupation", value: "Business" },
//         { label: "Mother Name", value: "Sunita Singh" },
//         { label: "Mother Occupation", value: "House wife" },
//         { label: "Siblings", value: "2" },
//       ],
//       contactDetails: [
//         { label: "Phone Number", value: "912828927466" },
//         { label: "Resident Address", value: "Vastu Vihar phase 1, Motihari" },
//         { label: "Permanent Address", value: "Mokhlispur" },
//       ],
//     },
