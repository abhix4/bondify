import { PageHero } from "@/components/landing/sunshine";
import Link from "next/link";
import Image from "next/image";

export default function VisionOfBondify() {
  return (
    <>
      {" "}
      <PageHero title="Our story">
        <p>How do you introduce someone you love on a single sheet of paper?</p>
      </PageHero>
      <article className="reading story">
        <Image
          src="/invitation/kalash.webp"
          width={1942}
          height={809}
          alt=""
          className="sketch"
          loading="eager"
          unoptimized
        />

        <p>
          A marriage biodata often reaches a family before there’s been a chance to meet. You might
          write it yourself, sit with your parents to choose a photograph, or send a first draft to
          a sibling for a second opinion.
        </p>
        <p>
          We built Bondify to help with that moment. A few words about a Sunday cycling group or the
          music you grew up with can give two people something to talk about on their first call.
        </p>
        <h2>Details from Indian weddings</h2>
        <p>
          Our favourite wedding invitations carry small reminders of home. You’ll find some of them
          in the <Link href="/templates">templates</Link>, from the marigold toran on Genda to the
          lotus blossoms on Kamal. If you prefer a quieter page, try The Classic.
        </p>
        <h2>A page your family can read</h2>
        <p>
          A biodata might travel from a phone to a family printer. That’s why you can adjust the
          type, choose which details appear, and see the A4 page as you write. Your draft stays in
          this browser until you clear it.
        </p>
        <p>
          If there’s a tradition or detail you’d like to see here,{" "}
          <Link href="/contact-us">we’d love to hear about it</Link>.
        </p>
      </article>
    </>
  );
}
