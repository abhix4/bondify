import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Site from "@/components/landing/site";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <Site>
      {children}
      <nav className="endnotes" aria-label="More from Bondify">
        <Link className="app-button" href="/create">
          Create my biodata <ArrowRight size={16} />
        </Link>
        <Link href="/templates">Browse templates</Link>
      </nav>
    </Site>
  );
}
