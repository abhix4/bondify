import CTA from "@/components/landing/cta";
import Faq from "@/components/landing/faq";
import Hero from "@/components/landing/hero";
import How from "@/components/landing/how";
import Trust from "@/components/landing/trust";
import Why from "@/components/landing/why";

export const metadata = {
  title: "Free Marriage Biodata Maker | Create Biodata PDF Online",
  description:
    "Create marriage biodata online for free. Simple, respectful templates with instant PDF download. No signup required.",
  alternates: {
    canonical: "https://bondify.art/",
  },
};

export default function Home() {
  return (
    <main className="bg-[#F9F8F8]">
      {/* SEO H1 (hidden visually, visible to Google) */}
      <h1 className="max-w-5xl mx-auto text-center bg-neutral-50 border border-dashed border-t-0 border-neutral-300 text-sm md:text-lg text-yellow-500 z-20">Free Marriage Biodata Maker</h1>
      <Hero />
      <Why />
      <How />
      <Trust />
      <CTA />
    </main>
  );
}
