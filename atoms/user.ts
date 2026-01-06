import { atom } from "jotai";

type PdfBlob = Blob | null;

type custom = {
  imageUrl: string;
};

export const PdfBlobAtom = atom<PdfBlob>(null);

export const UserAtom = atom<BiodataForm>({
  personalDetails: [],
  familyDetails: [],
  contactDetails: [],
});

export const CustomAtom = atom<custom>({
  imageUrl: "",
});
