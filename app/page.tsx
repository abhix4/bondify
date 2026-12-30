import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { templates } from "@/lib/templates";
import { Ribbon } from "@/components/landing/sunshine";
import Site from "@/components/landing/site";
import Collection from "@/components/landing/collection";
import Bento from "@/components/landing/bento";
import Start from "@/components/landing/start";
import { themes, themeList } from "@/lib/weddings/model";

export const metadata = {
  alternates: { canonical: "https://bondify.art/" },
};

export default function Home() {
  return (
    <Site home>
      <Start />
      <Collection
        weddingDesigns={themeList.map((name) => ({
          name,
          title: themes[name].name,
        }))}
      />
      <Ribbon />
      <Bento />
      <section className="questions" id="questions" tabIndex={-1}>
        <h2>Common questions</h2>
        <div>
          <details>
            <summary>Do I need an account to get started?</summary>
            <p>
              You can design both without signing up. Download your biodata as a free PDF or verify
              your email when you’re ready to publish your wedding website.
            </p>
          </details>
          <details>
            <summary>What can I include on my wedding website?</summary>
            <p>
              Add your story, photos, ceremony details and other celebrations. You can also share
              travel tips, accommodation options and contact information.{" "}
              <Link href="/weddings">Explore wedding designs</Link>
            </p>
          </details>
          <details>
            <summary>What should I include in my biodata?</summary>
            <p>
              Start with your name, birth date, education, work and a way to reach you. You can add
              family information, a photo, or details like your rashi and nakshatra.{" "}
              <Link href="/how-to-create-marriage-biodata">Read the guide</Link>
            </p>
          </details>
          <details>
            <summary>Can guests RSVP on my website?</summary>
            <p>
              Yes. Turn on “Collect RSVPs” in the website editor and choose how many people can
              respond together. Guests can reply directly from your invitation link.
            </p>
          </details>
          <details>
            <summary>Can I use my existing biodata?</summary>
            <p>
              <Link href="/create?import=pdf">Import your PDF</Link> and review the details before
              choosing from <Link href="/templates">{templates.length} biodata templates</Link>.
            </p>
          </details>
        </div>
        <Link href="/blogs" className="text-action">
          Read biodata guides <ArrowRight size={16} />
        </Link>
      </section>
    </Site>
  );
}
