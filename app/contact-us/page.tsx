export const metadata = {
  title: "Free Marriage Biodata Templates — Download Print-Ready PDF | Bondify",
  description:
    "Download free marriage biodata templates (traditional, modern, photo-focused) and create print-ready PDF biodata. Handcrafted templates + deep customization.",
  alternates: { canonical: "https://bondify.art/free-marriage-biodata-templates" },
};

export default function ContactUs() {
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
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Contact Us</h1>

        <p className="text-lg text-neutral-700">
          Bondify is built with care, and we value thoughtful conversations. If you have a question,
          feedback, or something to share, we’re here to listen.
        </p>
      </header>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">When Should You Reach Out?</h2>

        <p className="text-neutral-700">
          You’re welcome to contact us for anything related to Bondify — from templates and
          customization to feedback and ideas.
        </p>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>Questions about free or premium templates</li>
          <li>Help with creating or downloading your biodata</li>
          <li>Feedback or suggestions</li>
          <li>Reporting an issue</li>
          <li>Thoughts on what we should build next</li>
        </ul>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">How to Contact Us</h2>

        <p className="text-neutral-700">
          The easiest way to reach us is by email. We read every message carefully and reply as soon
          as possible.
        </p>

        <p className="font-medium text-neutral-800">
          📧 Email:{" "}
          <a href="mailto:hello@bondify.art" className="text-yellow-600 hover:underline">
            hello@bondify.art
          </a>
        </p>

        <p className="text-sm text-neutral-600">
          Please note: replies may take a little time, especially during weekends or festivals.
        </p>
      </section>

      <section className="max-w-3xl space-y-5">
        <h2 className="text-2xl font-medium tracking-tight">A Small Note</h2>

        <p className="text-neutral-700">
          Bondify is intentionally built at a human pace. While we may not respond instantly, every
          message is read with care.
        </p>

        <p className="text-neutral-700">
          If you’re writing to share an idea or feedback — thank you. Many improvements on Bondify
          come directly from thoughtful users.
        </p>
      </section>

      <footer className="max-w-3xl pt-6">
        <p className="text-neutral-700">We look forward to hearing from you.</p>
      </footer>
    </article>
  );
}
