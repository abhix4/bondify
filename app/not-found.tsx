import Link from "next/link";
import { PageHero } from "@/components/landing/sunshine";
import Site from "@/components/landing/site";

export default function NotFound() {
  return (
    <Site>
      <PageHero lead="404" title="Page not found">
        <Link className="app-button" href="/">
          Back to home
        </Link>
      </PageHero>
    </Site>
  );
}
