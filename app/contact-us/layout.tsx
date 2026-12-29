import Site from "@/components/landing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Bondify",
  description:
    "Get help creating or downloading your marriage biodata, or send feedback to Bondify.",
  alternates: {
    canonical: "https://bondify.art/contact-us",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Site>{children}</Site>;
}
