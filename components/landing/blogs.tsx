export default function Blogs() {
  return (
    <section
      className="mx-auto mb-40 max-w-5xl border border-dashed border-neutral-300 bg-white"
      aria-labelledby="marriage-biodata-blogs"
    >
      <h2 id="marriage-biodata-blogs" className="pt-8 text-center text-3xl tracking-tighter">
        <span className="text-yellow-500">Blogs</span> and{" "}
        <span className="text-yellow-500">Resources</span>
      </h2>

      {/* SEO support paragraph */}
      <p className="mx-auto max-w-3xl px-6 pt-4 pb-8 text-center text-sm text-neutral-500">
        Learn how to create the perfect marriage biodata with our expert articles
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3">
        {cards.map((card, index) => (
          <CardBox url={card.url} index={index} key={index} title={card.title} desc={card.desc} />
        ))}
      </div>
    </section>
  );
}

const CardBox = ({
  title,
  desc,
  index,
  url,
}: {
  title: string;
  desc: string;
  index: number;
  url: string;
}) => {
  return (
    <article
      className={`border ${
        index % 2 === 1 ? "border-r border-l" : "border-r-0 border-l-0"
      } flex flex-col gap-2 border-dashed border-neutral-300 px-8 py-6`}
    >
      <h3 className="text-left text-lg tracking-tighter">{title}</h3>
      <p className="text-left text-sm tracking-tight text-neutral-500">{desc}</p>
      <a
        className="flex w-fit cursor-pointer items-center gap-0.5 text-sm text-yellow-500 hover:text-yellow-600"
        href={url}
      >
        Read more{" "}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-arrow-up-right-icon lucide-arrow-up-right"
        >
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </svg>
      </a>
    </article>
  );
};

const cards = [
  {
    title: "Why Is It Important to Have a Good Marriage Biodata?",
    desc: "A marriage biodata is often the first introduction between families. Learn why clarity, tone, and presentation matter more than decoration.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "Biodata for Marriage – Meaning, Importance, and Modern Formats",
    desc: "Understand what a marriage biodata represents, how it is used in Indian culture, and how modern formats have evolved with time.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "Marriage Biodata as a Piece of Art",
    desc: "Explore how thoughtful design, cultural aesthetics, and balance can turn a simple biodata into a meaningful first impression.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "How to Create Your Marriage Biodata – Step-by-Step Guide (PDF)",
    desc: "A simple, practical guide to creating a clear and well-structured marriage biodata using online tools and ready-to-share PDFs.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "Free vs Paid Biodata Templates – Which One Should You Choose?",
    desc: "Learn the difference between free and premium biodata templates and when each option makes sense for families.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "Free Marriage Biodata Templates — Download, Print-Ready PDFs",
    desc: "Access clean, respectful marriage biodata templates that are easy to fill, easy to share, and ready for print.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
  {
    title: "Do’s and Don’ts of Marriage Biodata",
    desc: "Practical guidance on what to include, what to avoid, and how to keep your biodata clear, honest, and family-friendly.",
    url: "http://bondify.art/free-marriage-biodata-templates",
  },
];
