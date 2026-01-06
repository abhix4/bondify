"use client";

import CTA from "@/components/landing/cta";
import Hero from "@/components/landing/hero";
import How from "@/components/landing/how";
import Trust from "@/components/landing/trust";
import Why from "@/components/landing/why";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function Home() {
  return (
    <div className="bg-[#F9F8F8]">
      <Hero />
      <Why />
      <How />
      <Trust />
      <CTA />
    </div>
  );
}
