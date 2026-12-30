import Guide from "@/components/landing/guide";
import Link from "next/link";

export const metadata = {
  title: "How to Create a Marriage Biodata (Step-by-Step Guide) | Bondify",
  description:
    "Learn how to create a marriage biodata step by step, what details to include, and how to generate a clean, print-ready PDF.",
  alternates: {
    canonical: "https://bondify.art/how-to-create-marriage-biodata",
  },
};

export default function Page() {
  return (
    <Guide title="How to create a marriage biodata">
      <p>
        <Link href="/create">Open the editor</Link> with a recent photograph and the details you
        want to share. If you have a biodata already,{" "}
        <Link href="/create?import=pdf">import the PDF</Link> and check the spelling, dates and
        numbers before you add the fields.
      </p>
      <h2>1. Personal</h2>
      <p>
        Start with your name, date of birth, height, education, work and current city. Choose{" "}
        <strong>Add field</strong> for an introduction, mother tongue, rashi, nakshatra or a label
        of your own. To rename, move or remove a field, choose <strong>Edit fields</strong>.
      </p>
      <blockquote>
        I grew up in Jaipur and now work as an architect in Pune. I love exploring old
        neighbourhoods with my camera and cooking with my sisters.
      </blockquote>
      <h2>2. Family</h2>
      <p>
        Include the family members you’d like to introduce. If a name and occupation tell only part
        of the story, add <strong>Family Background</strong> and write one or two sentences about
        home.
      </p>
      <h2>3. Contact</h2>
      <p>
        Choose who should receive the first message. You can add a contact person and email address.
        If you prefer to share just your city, leave the full address blank.
      </p>
      <h2>4. Photos</h2>
      <p>
        Pick a clear, recent portrait. Move the portrait slider to adjust the crop. You can keep the
        first photo beside your details or show your photographs on a separate page.
      </p>
      <h2>5. Design</h2>
      <p>
        Choose a <Link href="/templates">template</Link> and an ink colour for the headings. Open{" "}
        <strong>Document settings</strong> for type size, a blessing at the top or a closing line.
        To fit a few extra lines, try <strong>Fit details on one page when possible</strong>. This
        tightens the spacing while keeping your text size.
      </p>
      <h2>Check your PDF</h2>
      <p>
        On a phone, tap <strong>Preview</strong> or <strong>Review biodata</strong>. On a computer,
        the preview appears beside the form. Select a detail on the page to edit it. Double-check
        the contact number, then choose <strong>Download PDF</strong> and open the saved file before
        sharing it.
      </p>
      <p>
        One draft is saved in this browser. If another family member needs a biodata, return to the{" "}
        <Link href="/">homepage</Link> and choose <strong>Start fresh</strong>. Download the current
        PDF before deleting the draft.
      </p>
    </Guide>
  );
}
