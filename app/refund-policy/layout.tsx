import Footer from "@/components/landing/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy | Bondify",
  description:
    "Read Bondify’s refund policy for marriage biodata templates. Learn how refunds work for free and premium digital templates.",
  alternates: {
    canonical: "https://bondify.art/refund-policy",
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
