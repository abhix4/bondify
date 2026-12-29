import Link from "next/link";
import { ArrowRight, Eye, FolderHeart } from "lucide-react";
import Signature from "@/components/signature";
import { Cover } from "@/components/weddings/invitation";
import { example, themeList, themes } from "@/lib/weddings/model";
import css from "@/components/weddings/studio.module.css";

export const metadata = {
  title: "Create a wedding invitation website | Bondify.art",
  description:
    "Choose a free wedding design, share your story and events, and collect RSVPs with one link.",
  alternates: { canonical: "https://bondify.art/weddings" },
};

export default function Weddings() {
  return (
    <div className={css.studio}>
      <header className={css.bar}>
        <Signature />
        <Link className={css.biodata} href="/create">
          Make a biodata
        </Link>
        <Link className={css.secondary} href="/weddings/dashboard">
          <FolderHeart size={17} /> My invitations
        </Link>
      </header>
      <main className={css.catalogue}>
        <h1>
          Create your <span className="signature">wedding website</span>
        </h1>
        <p>Share your story, wedding events and directions. Collect RSVPs with one link.</p>
        <div className={css.cards}>
          {themeList.map((theme) => (
            <article key={theme}>
              <Link
                className={css.sample}
                href={"/weddings/preview/" + theme}
                aria-label={"Preview " + themes[theme].name}
              >
                <div aria-hidden>
                  <Cover data={example(theme)} mini />
                </div>
                <span>
                  <Eye size={16} /> Preview
                </span>
              </Link>
              <div>
                <h2>{themes[theme].name}</h2>
                <Link
                  className={css.action}
                  href={"/weddings/create?theme=" + theme}
                  aria-label={"Use " + themes[theme].name}
                >
                  Use design <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p>Design for free without signing up. Verify your email when you’re ready to publish.</p>
      </main>
    </div>
  );
}
