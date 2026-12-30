import Guide from "@/components/landing/guide";
import Link from "next/link";

export const metadata = {
  title: "Free vs Paid Marriage Biodata Templates | Bondify",
  description:
    "Compare free and paid marriage biodata templates. Learn what each offers and decide which option is right for your family.",
  alternates: {
    canonical: "https://bondify.art/free-vs-paid-biodata-templates",
  },
};

export default function Page() {
  return (
    <Guide title="Comparing free and paid biodata designs">
      <p>
        Start by checking what you can download. On Bondify, every template in the{" "}
        <Link href="/templates">current gallery</Link> includes a free A4 PDF. You can change the
        design, edit your details and download again.
      </p>
      <h2>Look at an actual sample</h2>
      <p>
        Open a sample on the phone your family will use. Check whether you can read the name,
        occupation and contact number. Try a printout if your family prefers a paper copy.
      </p>
      <h2>Decide what you’d pay for</h2>
      <p>
        A custom illustration for your family, help writing a personal introduction or a bespoke
        layout might be worth paying for. When comparing offers, ask whether changes, a proof and
        the final PDF are included in the price.
      </p>
      <h2>Check what you can change yourself</h2>
      <p>
        In the <Link href="/create">editor</Link>, you can add custom fields, move a portrait and
        choose colours. Try these options with your own details before deciding whether you need a
        custom design.
      </p>
      <p>
        See <Link href="/pricing">pricing</Link> for the features included with Bondify.
      </p>
    </Guide>
  );
}
