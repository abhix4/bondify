import Link from "next/link";
import Site from "@/components/landing/site";

export default function NotFound() {
  return (
    <Site>
      <section className="guide-index">
        <h1>Page not found</h1>
        <Link className="ink-button" href="/">
          Back to home
        </Link>
      </section>
    </Site>
  );
}
