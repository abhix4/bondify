"use client";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";

export default function CTA() {
  return (
    <section
      className="relative mx-auto max-w-5xl border border-dashed border-neutral-300 bg-white px-6 py-20"
      aria-labelledby="cta-heading"
    >
      <Image
        src="/d.png"
        width={150}
        height={300}
        alt="Traditional Indian wedding decorative element"
        className="mx-auto opacity-90"
        draggable={false}
      />

      <h2
        id="cta-heading"
        className="text-center text-3xl tracking-tighter"
      >
        Begin With the Right{" "}
        <span className="text-yellow-500">Marriage Biodata</span>
      </h2>

      {/* SEO support text */}
      <p className="mx-auto mt-4 max-w-xl text-center text-sm text-neutral-500">
        Create a clear and respectful marriage biodata online to <br className="hidden md:block"/> introduce
        yourself to families with confidence and trust.
      </p>

      <div className="flex justify-center">
        <Button asChild className="mt-6 active:scale-96">
          <Link href="/create">
            Create Free Marriage Biodata
          </Link>
        </Button>
      </div>
    </section>
  );
}
