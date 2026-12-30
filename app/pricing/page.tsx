import { PageHero } from "@/components/landing/sunshine";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { templates } from "@/lib/templates";

export default function PricingPage() {
  return (
    <>
      {" "}
      <PageHero title="Pricing">
        <p>
          All {templates.length} designs in the current gallery are free, including the finished
          PDF.
        </p>
        <Link href="/templates" className="app-button">
          Browse free templates <ArrowRight size={16} />
        </Link>
      </PageHero>
      <article className="reading help">
        <section>
          <h2>What’s included?</h2>
          <ul>
            <li>Start with a blank biodata or import an existing PDF.</li>
            <li>Choose the fields, colours and type size. Add up to four photos.</li>
            <li>Change templates while keeping your details.</li>
            <li>Download an A4 PDF without a watermark. You can edit and download again.</li>
          </ul>
          <p>
            You don’t need an account or payment details to use the{" "}
            <Link href="/create">editor</Link>.
          </p>
        </section>
        <section>
          <h2>Premium designs</h2>
          <p>
            Our <Link href="/refund-policy">refund policy</Link> covers separate purchases of paid
            designs. If you have a question about a purchase,{" "}
            <Link href="/contact-us">contact us</Link>.
          </p>
        </section>
      </article>
    </>
  );
}
