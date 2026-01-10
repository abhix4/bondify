export const metadata = {
  title: "Free Marriage Biodata Templates — Download Print-Ready PDF | Bondify",
  description:
    "Download free marriage biodata templates (traditional, modern, photo-focused) and create print-ready PDF biodata. Handcrafted templates + deep customization.",
  alternates: { canonical: "https://bondify.art/free-marriage-biodata-templates" },
};

export default function RefundPolicy() {
  return (
    <article className="mx-auto max-w-5xl space-y-12 border border-dashed border-neutral-300 px-6 md:px-32 py-8 leading-relaxed md:py-16">
      <a
        className="flex cursor-pointer items-center gap-1 text-neutral-600"
        href="https://bondify.art/"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-reply-icon lucide-reply"
        >
          <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
          <path d="m9 17-5-5 5-5" />
        </svg>
        <p>Back</p>
      </a>
      <header className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Refund Policy</h1>

        <p className="text-lg text-neutral-700">
          Bondify is committed to fairness and transparency. This page explains how refunds work for
          our free and paid templates.
        </p>
      </header>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">Free Templates</h2>

        <p className="text-neutral-700">
          All free templates on Bondify are available at no cost. Since no payment is involved,
          refunds do not apply to free templates.
        </p>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">Paid (Premium) Templates</h2>

        <p className="text-neutral-700">
          Premium templates on Bondify are digital products delivered instantly after purchase.
          These include downloadable and previewable PDF-based marriage biodata templates.
        </p>

        <p className="text-neutral-700">
          Because of the nature of digital content, refunds are generally not provided once a
          template has been accessed or downloaded.
        </p>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">When a Refund May Be Considered</h2>

        <p className="text-neutral-700">
          While we do not offer automatic refunds, we understand that genuine issues can occur. A
          refund may be considered in the following cases:
        </p>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>Duplicate payment for the same template</li>
          <li>Payment completed but template not accessible due to a technical issue</li>
          <li>Incorrect charge caused by a system error</li>
        </ul>

        <p className="text-neutral-700">
          In such cases, please contact us within a reasonable time after purchase so we can review
          the issue fairly.
        </p>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">When Refunds Are Not Provided</h2>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>Change of mind after accessing or downloading a template</li>
          <li>Preference for a different design or style</li>
          <li>Accidental purchase without reviewing template details</li>
          <li>Misuse or misunderstanding of customization options</li>
        </ul>

        <p className="text-neutral-700">
          We encourage users to carefully review template previews and descriptions before
          completing a purchase.
        </p>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">How to Request Support</h2>

        <p className="text-neutral-700">
          If you believe you qualify for a refund under the conditions mentioned above, please reach
          out to us with your payment details and a brief explanation of the issue.
        </p>

        <p className="font-medium text-neutral-800">
          📧 Email:{" "}
          <a href="mailto:hello@bondify.art" className="text-yellow-600 hover:underline">
            hello@bondify.art
          </a>
        </p>

        <p className="text-sm text-neutral-600">
          We aim to review and respond to refund-related requests within a reasonable timeframe.
        </p>
      </section>

      <footer className="max-w-3xl pt-6">
        <p className="text-neutral-700">
          Bondify believes in building trust through clarity and fairness. Thank you for supporting
          thoughtful design and craftsmanship.
        </p>
      </footer>
    </article>
  );
}
