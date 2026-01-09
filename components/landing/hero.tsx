"use client";
import Image from "next/image";
import { Button } from "../ui/button";
import Link from "next/link";

export default function Hero() {
  return (
    <section
      className="relative mx-auto flex max-w-5xl flex-col gap-32 border border-t-0 border-dashed border-neutral-300 bg-white p-10 md:p-40"
      aria-labelledby="hero-heading"
    >
      <Image
        src="/garland.png"
        alt="Traditional Indian wedding garland used in marriage ceremonies"
        fill
        priority
        draggable={false}
        className="absolute inset-0 -translate-y-55 object-scale-down opacity-100 md:-translate-y-60 md:object-cover"
      />

      <div className="z-10 mx-auto mt-30 md:mt-50 flex w-76 flex-col items-center justify-center gap-4 md:w-2xl">
        
        {/* Hero heading should be H2, not H1 */}
        <h2
          id="hero-heading"
          className="text-center text-3xl md:text-4xl tracking-tighter mt-8"
        >
          Create a beautiful marriage{" "}
          <span className="text-yellow-500">biodata</span>
          <br />
          that families{" "}
          <span className="text-yellow-500">understand</span> and{" "}
          <span className="text-yellow-500">trust</span>.
        </h2>

        {/* SEO-friendly intro paragraph */}
        <p className="text-center text-sm text-neutral-500">
          Our marriage biodata maker helps you create a professional biodata for
          arranged marriage. <br /> Choose a modern, culturally thoughtful template and
          download your marriage biodata PDF instantly.
        </p>

        {/* Proper CTA link */}
        <Button asChild className="mt-10 active:scale-96">
          <Link href="/create">
            Create Marriage Biodata
          </Link>
        </Button>
      </div>
    </section>
  );
}
