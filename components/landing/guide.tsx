import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SampleDownload from "./sample-download";
import { PageHero } from "./sunshine";

export default function Guide({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="guide">
      <PageHero title={title} />
      <nav className="guide-tools" aria-label="Biodata resources">
        <Link href="/blogs">
          <ArrowLeft size={16} /> All guides
        </Link>
        <SampleDownload />
      </nav>
      <div className="reading">{children}</div>
    </article>
  );
}
