"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";


export default function Home() {
  return (
    <div className="bg-[#F9F8F8]  min-h-screen">
      <div className="relative max-w-5xl border border-dashed mx-auto h-screen flex flex-col">
        <Image
        src="/garland.png"
        alt="garland"
        fill
        priority
        className="absolute inset-0 opacity-100 -translate-y-60"
        />

        <div className="flex flex-col items-center justify-center gap-4 mt-95 z-10">
          <h1 className="text-3xl text-center tracking-tighter">Create a beautiful, respectful marriage biodata <br/>
that families understand and trust.</h1>
<h2 className="text-sm text-center text-neutral-600">
  Modern. Simple. Culturally thoughtful.<br/>
Designed for serious marriage conversations.
</h2>

<Button className="mt-10">
  Create Your Biodata
</Button>
        </div>
      </div>
    </div>
  );
}
