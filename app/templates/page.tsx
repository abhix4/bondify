import Collection from "@/components/landing/collection";
import Site from "@/components/landing/site";
import { templates } from "@/lib/templates";

export const metadata = {
  title: "Free Marriage Biodata Templates | Bondify.art",
  description:
    "Preview traditional, floral and simple marriage biodata designs. Save favourites, download sample PDFs or start a biodata with the template you like.",
  alternates: { canonical: "https://bondify.art/templates" },
};

export default function TemplatesPage() {
  return (
    <Site>
      <header className="page-title catalogue-title">
        <h1 className="signature">Biodata templates</h1>
        <p>
          All {templates.length} designs are free. Save your favourites to see them first in the
          editor.
        </p>
      </header>
      <Collection catalogue />
    </Site>
  );
}
