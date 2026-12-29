import Site from "@/components/landing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing | Free & Premium Marriage Biodata Templates – Bondify",
  description:
    "See what is included in the free marriage biodata editor, from choosing a design to downloading an A4 PDF.",
  alternates: {
    canonical: "https://bondify.art/pricing",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Site>{children}</Site>;
}
