import Footer from "@/components/landing/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing | Free & Premium Marriage Biodata Templates – Bondify",
  description:
    "Explore Bondify pricing for marriage biodata templates. Start with free templates or choose premium handcrafted designs with deeper customization.",
  alternates: {
    canonical: "https://bondify.art/pricing",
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
