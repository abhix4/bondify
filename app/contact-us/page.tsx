import { PageHero } from "@/components/landing/sunshine";
import Link from "next/link";
import { Mail } from "lucide-react";

export default function ContactUs() {
  return (
    <>
      {" "}
      <PageHero title="Get in touch">
        <p>Stuck on a download or have a design in mind? Write to us.</p>
        <a className="app-button" href="mailto:hello@bondify.art">
          <Mail size={18} /> hello@bondify.art
        </a>
      </PageHero>
      <article className="reading help">
        <section>
          <h2>Help with the editor</h2>
          <p>
            Tell us which device and browser you used, the template name and what happened. Please
            leave out phone numbers, addresses and personal photos. If a screenshot helps, cover any
            private details first.
          </p>
          <p>
            We read every message. Replies may take a little longer on weekends and during
            festivals.
          </p>
        </section>
        <section>
          <h2>Quick answers</h2>
          <p>
            Follow the <Link href="/how-to-create-marriage-biodata">step-by-step guide</Link> to add
            a field, change a portrait or fit your details on one page. For questions about your
            draft, see <Link href="/#questions">common questions</Link>.
          </p>
        </section>
      </article>
    </>
  );
}
