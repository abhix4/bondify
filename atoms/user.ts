import { atom } from "jotai";

type PdfBlob = Blob | null;

type custom = {
  imageUrl: string;
  headerText?: string;
  footerText?: string;
  font?: string;
  headerSize?: string;
  sectionSize?: string;
  backgroundColor?: string;
  labelColor?: string;
  valueColor?: string;
  borderColor?: string;
  headerColor?: string;
};

type Template = {
  name: string;
};

type UserImages = {
  url: string[];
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
  font: "Times-Italic",
  headerSize: "18",
  sectionSize: "12",
  backgroundColor: "#FEFEFF",
  labelColor: "#000000",
  valueColor: "#000000",
  borderColor: "#FEFEFF",
  headerColor: "#000000",
});

export const TemplateAtom = atom<Template>({
  name: "basic",
});

export const UserImagesAtom = atom<UserImages>({
  url: [],
});
