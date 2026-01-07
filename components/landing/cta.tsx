"use client";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import Image from "next/image";

export default function CTA() {
  const router = useRouter();
  return (
    <div className="relative mx-auto max-w-5xl border border-dashed border-neutral-300 bg-white py-20">
      <Image
        src="/d.png"
        width={150}
        height={300}
        alt="decor"
        className="mx-auto opacity-90"
        draggable={false}
      />
      <h2 className="text-center text-2xl tracking-tighter">
        Begin With the Right <span className="text-yellow-500">Introduction</span>
      </h2>
      <div className="flex justify-center">
        <Button className="mt-6 active:scale-96" onClick={() => router.push("/create")}>
          Create Your Biodata
        </Button>
      </div>
    </div>
  );
}
