import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { templates } from "@/lib/templates";
import Site from "@/components/landing/site";
import Collection from "@/components/landing/collection";
import Start from "@/components/landing/start";
import SampleDownload from "@/components/landing/sample-download";

export const metadata = {
  title: "Free Marriage Biodata Maker | Bondify.art",
  description:
    "Create your Indian marriage biodata with a choice of templates, personal details and photos. Download a free PDF without signing up.",
  alternates: { canonical: "https://bondify.art/" },
};

export default function Home() {
  return (
    <Site home>
      <Start />
      <Collection />
      <section className="introduction" id="how-it-works" tabIndex={-1}>
        <h2>How it works</h2>
        <ol>
          <li>
            <strong>Start with your details</strong>
            Add your education, work and family details. Include your rashi or gotra if you wish.
          </li>
          <li>
            <strong>Choose a design</strong>
            Preview your details in each template. Adjust the colours and add a photo if you like.
          </li>
          <li>
            <strong>Share with family</strong>
            Check the preview, then download a PDF to print on A4 or share on WhatsApp.
          </li>
        </ol>
        <SampleDownload />
      </section>
      <section className="questions" id="questions" tabIndex={-1}>
        <h2>Common questions</h2>
        <div>
          <details>
            <summary>What should I include in my biodata?</summary>
            <p>
              Start with your name, birth date, education, work and a way to reach you. You can add
              family information, a photo, or details like your rashi and nakshatra.{" "}
              <Link href="/how-to-create-marriage-biodata">Read the guide</Link>
            </p>
          </details>
          <details>
            <summary>Can I use my existing biodata?</summary>
            <p>
              <Link href="/create?import=pdf">Import your PDF</Link> and review the details before
              adding them to the editor. You can then choose a design and upload photos.
            </p>
          </details>
          <details>
            <summary>Can I change or remove a field?</summary>
            <p>
              Choose <strong>Edit fields</strong> in Personal, Family or Contact to rename, move or
              remove a field. Use <strong>Add field</strong> to pick a suggestion or write your own
              label.
            </p>
          </details>
          <details>
            <summary>Is the PDF free?</summary>
            <p>
              Yes. All <Link href="/templates">{templates.length} templates</Link> are free. You can
              add photos and download a PDF without a watermark.
            </p>
          </details>
          <details>
            <summary>Where is my draft saved?</summary>
            <p>
              Bondify saves your draft in this browser on this device. Download a PDF before you
              clear browser storage or switch devices.
            </p>
          </details>
        </div>
        <Link href="/blogs" className="text-action">
          Read the guides <ArrowRight size={16} />
        </Link>
      </section>
    </Site>
  );
}
