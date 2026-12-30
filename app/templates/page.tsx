import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/landing/sunshine";
import Collection from "@/components/landing/collection";
import Site from "@/components/landing/site";

export const metadata = {
  title: "Free Marriage Biodata Templates | Bondify.art",
  description:
    "Preview traditional, floral and simple marriage biodata designs. Save favourites, download sample PDFs or start a biodata with the template you like.",
  alternates: { canonical: "https://bondify.art/templates" },
};

export default function TemplatesPage() {
  return (
    <Site>
      <PageHero lead="Biodata" title="templates">
        <p>Preview any design for free. Save your favourites with the heart.</p>
        <Link href="/create" className="app-button">
          Open editor <ArrowRight size={16} />
        </Link>
      </PageHero>
      <Collection catalogue />
    </Site>
  );
}
