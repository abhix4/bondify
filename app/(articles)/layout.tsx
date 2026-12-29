import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Site from "@/components/landing/site";
import SampleDownload from "@/components/landing/sample-download";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <Site>
      <nav className="guide-tools" aria-label="Biodata resources">
        <Link href="/blogs">
          <ArrowLeft size={16} /> All guides
        </Link>
        <SampleDownload />
      </nav>
      {children}
      <nav className="endnotes" aria-label="More from Bondify">
        <Link className="ink-button" href="/create">
          Create my biodata <ArrowRight size={16} />
        </Link>
        <Link href="/templates">Browse templates</Link>
      </nav>
    </Site>
  );
}
