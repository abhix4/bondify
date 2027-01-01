import Site from "@/components/landing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing | Websites, Videos & Biodata – Bondify",
  description:
    "Compare free and paid designs for wedding websites, invitation videos and biodata PDFs.",
  alternates: {
    canonical: "https://bondify.art/pricing",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Site>{children}</Site>;
}
