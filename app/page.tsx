import Blogs from "@/components/landing/blogs";
import ComparisonSection from "@/components/landing/comparison";
import CTA from "@/components/landing/cta";
import Faq from "@/components/landing/faq";
import Footer from "@/components/landing/footer";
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
      <h1 className="z-20 mx-auto max-w-5xl border border-t-0 border-dashed border-neutral-300 bg-linear-to-b from-yellow-100 to-neutral-50 text-center text-sm tracking-tighter text-black md:text-lg">
        Free Marriage Biodata Maker
      </h1>
      <Hero />
      <Why />
      <How />
      <Blogs />
      <ComparisonSection />
      <Trust />
      <CTA />
      <Footer />
    </main>
  );
}
