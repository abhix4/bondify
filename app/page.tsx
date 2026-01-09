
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
};

export default function Home() {
  return (
    <main className="bg-[#F9F8F8]">
      {/* SEO H1 (hidden visually, visible to Google) */}
      <h1 className="sr-only">Free Marriage Biodata Maker</h1>
      <Hero />
      <Why />
      <How />
      <Trust />
      <CTA />
    </main>
  );
}
