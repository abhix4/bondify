import Guide from "@/components/landing/guide";
import Link from "next/link";

export const metadata = {
  title: "Free Marriage Biodata Templates — Download Print-Ready PDF | Bondify",
  description:
    "Download free marriage biodata templates (traditional, modern, photo-focused) and create print-ready PDF biodata. Handcrafted templates + deep customization.",
  alternates: { canonical: "https://bondify.art/free-marriage-biodata-templates" },
};

export default function Page() {
  return (
    <Guide title="Free marriage biodata templates">
      <p>
        Designs in the <Link href="/templates">template gallery</Link> start without a photo. Turn
        on <strong>Photo</strong> to see how each layout fits a portrait alongside your details.
      </p>
      <h2>Choose a style</h2>
      <ul>
        <li>
          For an indigo arch inspired by traditional windows, try{" "}
          <Link href="/create?template=jharokha">Jharokha</Link>.
        </li>
        <li>
          For pink lotuses and delicate green leaves, try{" "}
          <Link href="/create?template=kamal">Kamal</Link>.
        </li>
        <li>
          For marigolds and a wedding toran, try <Link href="/create?template=genda">Genda</Link>.
        </li>
        <li>
          For a simple page with a small Ganesh motif, try{" "}
          <Link href="/create?template=basic">The Classic</Link>.
        </li>
      </ul>
      <h2>Compare the finished pages</h2>
      <p>
        Tap the heart beside a design. Open <strong>Saved</strong> in the gallery to see your
        favourites together. These designs will also appear first in the editor on this browser.
      </p>
      <p>
        Open a preview and choose <strong>Download sample PDF</strong> to check it on your phone or
        print it at home. The sample uses fictional details.
      </p>
      <h2>Make it yours</h2>
      <p>
        Choose <strong>Use this design</strong> to open the editor. Enter your details, add photos
        and download your own PDF. You can switch designs as you work. Your details stay in place.
      </p>
    </Guide>
  );
}
