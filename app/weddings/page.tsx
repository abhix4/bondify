import Site from "@/components/landing/site";
import Catalogue from "@/components/weddings/catalogue";
import css from "@/components/weddings/catalogue.module.css";
import fonts from "@/components/weddings/scripts.module.css";

export const metadata = {
  title: "Create a wedding invitation website | Bondify.art",
  description:
    "Choose a free wedding design, share your story and events, and collect RSVPs with one link.",
  alternates: { canonical: "https://bondify.art/weddings" },
};

export default function Weddings() {
  return (
    <Site>
      <div className={`${css.catalogue} ${fonts.scripts}`}>
        <Catalogue />
        <p>Design for free without signing up. Verify your email when you’re ready to publish.</p>
      </div>
    </Site>
  );
}
