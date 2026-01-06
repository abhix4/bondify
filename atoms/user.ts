import { atom } from "jotai";

type PdfBlob = Blob | null;

type custom = {
  imageUrl: string;
  headerText?: string;
  footerText?: string;
  font?: string;
  headerSize?: string;
  sectionSize?: string;
};

export const PdfBlobAtom = atom<PdfBlob>(null);

export const UserAtom = atom<BiodataForm>({
  personalDetails: [],
  familyDetails: [],
  contactDetails: [],
});

export const CustomAtom = atom<custom>({
  imageUrl: "",
  headerText: "",
  footerText: "",
  font: "Helvetica",
  headerSize: "18",
  sectionSize: "14",
});
