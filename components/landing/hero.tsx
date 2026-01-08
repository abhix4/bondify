"use client";
import Image from "next/image";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter();
  return (
    <div className="relative mx-auto flex max-w-5xl flex-col gap-32 border border-t-0 border-dashed border-neutral-300 bg-white p-10 md:p-40">
      <Image
        src="/garland.png"
        alt="garland"
        fill
        priority
        draggable={false}
        className="absolute inset-0 -translate-y-50 md:-translate-y-60 opacity-100 object-scale-down md:object-cover"
      />

      <div className="z-10 mt-50 flex flex-col items-center justify-center mx-auto gap-4 w-[300px] md:w-2xl ">
        <h1 className="text-center text-3xl tracking-tighter">
          Create a beautiful marriage <span className="text-yellow-500">Biodata</span> <br />
          that families <span className="text-yellow-500">understand</span> and{" "}
          <span className="text-yellow-500">trust</span>.
        </h1>
        <h2 className="text-center text-sm text-neutral-600">
          Modern. Simple. Culturally thoughtful.
          <br />
          Designed for serious marriage conversations.
        </h2>

        <Button className="mt-10 active:scale-96" onClick={() => router.push("/create")}>
          Create Your Biodata
        </Button>
      </div>
    </div>
  );
}
