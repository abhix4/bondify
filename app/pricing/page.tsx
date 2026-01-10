export default function PricingPage() {
  return (
    <article className="mx-auto max-w-5xl space-y-14 border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 md:px-32">
      <header className="max-w-3xl space-y-6">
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
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Simple, Thoughtful <span className="text-yellow-500">Pricing</span>
        </h1>

        <p className="text-lg text-neutral-700">
          Creating a respectful marriage biodata should never feel complicated or inaccessible.
          That’s why Bondify offers both free and paid templates — so you can choose what feels
          right for you.
        </p>
      </header>

      {/* FREE */}
      <section className="max-w-3xl space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">Free Templates</h2>

        <p className="text-neutral-700">
          Our free templates are designed to be complete, respectful, and easy to use. They are
          suitable for most families and work well for first-time introductions.
        </p>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>Clean and structured marriage biodata formats</li>
          <li>All essential sections (personal, family, contact details)</li>
          <li>Instant PDF preview and download</li>
          <li>Works on mobile and desktop</li>
          <li>No signup or payment required</li>
        </ul>

        <p className="text-neutral-600">
          For many people, a free template is more than enough — and we fully support that.
        </p>
      </section>

      {/* PAID */}
      <section className="max-w-3xl space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">Premium (Paid) Templates</h2>

        <p className="text-neutral-700">
          Paid templates are for those who want something more personal, more refined, or more
          culturally expressive.
        </p>

        <p className="text-neutral-700">
          These templates are handcrafted with care — inspired by Indian art forms, cultural motifs,
          and thoughtful design principles.
        </p>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>Handcrafted, art-inspired templates (e.g. Maithili-style designs)</li>
          <li>More visual balance and refined typography</li>
          <li>Advanced customization options</li>
          <li>Designed to stand out quietly, not loudly</li>
          <li>One-time payment (no subscriptions)</li>
        </ul>

        <p className="text-neutral-600">
          Premium templates exist not to replace free ones — but to offer a deeper level of care for
          those who want it.
        </p>
      </section>

      {/* WHY PAID EXISTS */}
      <section className="max-w-3xl space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">Why Are Some Templates Paid?</h2>

        <p className="text-neutral-700">
          Designing a biodata that feels calm, balanced, and culturally grounded takes time. Premium
          templates are not auto-generated — they are designed, refined, and tested by hand.
        </p>

        <p className="text-neutral-700">
          Pricing helps support this craft, allowing Bondify to remain sustainable while continuing
          to offer high-quality free templates to everyone.
        </p>
      </section>

      {/* HOW TO CHOOSE */}
      <section className="max-w-3xl space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">Which Option Should You Choose?</h2>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>
            Choose <strong>free templates</strong> if you want something simple, clear, and
            practical.
          </li>
          <li>
            Choose <strong>premium templates</strong> if you value design, cultural expression, and
            a more distinctive first impression.
          </li>
        </ul>

        <p className="text-neutral-700">
          There is no “better” choice — only what feels right for your family and situation.
        </p>
      </section>

      {/* FUTURE */}
      <section className="max-w-3xl space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">What’s Included Going Forward</h2>

        <p className="text-neutral-700">
          As Bondify grows, both free and premium users will benefit from improvements across the
          platform.
        </p>

        <ul className="list-disc space-y-2 pl-6 text-neutral-700">
          <li>More regional and art-inspired templates</li>
          <li>Better customization controls</li>
          <li>Language-friendly layouts</li>
          <li>Improved preview and PDF quality</li>
        </ul>
      </section>

      <footer className="max-w-3xl space-y-4 pt-8">
        <p className="text-neutral-700">
          Bondify believes pricing should feel honest, optional, and respectful — just like the
          biodatas created here.
        </p>

        <p className="text-neutral-700">
          Start with a free template. Upgrade only if it feels meaningful to you.
        </p>
      </footer>
    </article>
  );
}
