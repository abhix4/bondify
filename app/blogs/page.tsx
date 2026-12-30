import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { guides } from "@/lib/guides";
import TemplatePreview from "@/components/template-preview";
import { exampleScene } from "@/lib/example-biodata";

export default function Page() {
  const [[first, title], ...otherGuides] = guides;
  return (
    <>
      <header className="page-title catalogue-title">
        <h1 className="signature">Biodata guides</h1>
        <p>Find the words, photos and format for a first introduction.</p>
      </header>
      <section className="guide-index" aria-label="Marriage biodata guides">
        <Link className="first-guide" href={`/${first}`}>
          <div className="sample">
            <TemplatePreview page={exampleScene("kamal").pages[0]} />
          </div>
          <div>
            <span className="kicker">Start here</span>
            <h2>{title}</h2>
            <p>
              Follow the five steps in the editor, from your first detail to a PDF you can share
              with family.
            </p>
            <span className="text-action">
              Read the guide <ArrowRight size={16} />
            </span>
          </div>
        </Link>
        <div className="guide-links">
          {otherGuides.map(([slug, name, description]) => (
            <Link key={slug} href={`/${slug}`}>
              <div>
                <h2>{name}</h2>
                <p>{description}</p>
              </div>
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
          ))}
        </div>
        <Link className="app-button" href="/create">
          Create my biodata <ArrowRight size={17} />
        </Link>
      </section>
    </>
  );
}
