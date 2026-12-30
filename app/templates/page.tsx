import Site from "@/components/landing/site";
import TemplatesContent from "@/components/landing/templates-content";

export const metadata = {
  title: "Free Marriage Biodata Templates | Bondify.art",
  description:
    "Preview traditional, floral and simple marriage biodata designs. Save favourites, download sample PDFs or start a biodata with the template you like.",
  alternates: { canonical: "https://bondify.art/templates" },
};

export default function TemplatesPage() {
  return (
    <Site>
      <TemplatesContent />
    </Site>
  );
}
