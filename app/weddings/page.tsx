import Link from "next/link";
import { Mail } from "lucide-react";
import Signature from "@/components/signature";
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
    <div className={[css.studio, fonts.scripts].join(" ")}>
      <header className={css.bar}>
        <Signature />
        <Link className={css.biodata} href="/create">
          Make a biodata
        </Link>
        <Link className={`app-button is-secondary ${css.secondary}`} href="/weddings/dashboard">
          <Mail size={17} /> My invitations
        </Link>
      </header>
      <main className={css.catalogue}>
        <Catalogue />
        <p>Design for free without signing up. Verify your email when you’re ready to publish.</p>
      </main>
    </div>
  );
}
