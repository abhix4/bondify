import { Button } from "../ui/button";

export default function CTA() {
  return (
    <div className="mx-auto max-w-5xl border border-dashed border-neutral-300 py-20">
      <h2 className="text-center text-2xl tracking-tighter">Begin With the Right Introduction</h2>
      <div className="flex justify-center">
        <Button className="mt-6 active:scale-99">Create Your Biodata</Button>
      </div>
    </div>
  );
}
