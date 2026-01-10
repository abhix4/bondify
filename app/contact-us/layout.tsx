import Footer from "@/components/landing/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marriage Biodata Guides & Articles | Bondify",
  description:
    "Helpful articles on marriage biodata formats, templates, cultural context, and how to create a thoughtful marriage biodata.",
  alternates: {
    canonical: "https://bondify.art/contact-us",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
