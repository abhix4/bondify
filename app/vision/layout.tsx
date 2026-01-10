import Footer from "@/components/landing/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Vision | Bondify",
  description:
    "Learn the vision behind Bondify — why it was created, how it approaches marriage biodata with care and culture, and what’s coming next.",
  alternates: {
    canonical: "https://bondify.art/vision",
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
