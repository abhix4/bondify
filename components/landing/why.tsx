export default function Why() {
  return (
    <section
      className="mx-auto mb-40 max-w-5xl bg-white border border-y-0 border-dashed border-neutral-300"
      aria-labelledby="why-marriage-biodata"
    >
      <h2
        id="why-marriage-biodata"
        className=" pt-8 text-center text-3xl tracking-tighter"
      >
        Why a Marriage <span className="text-yellow-500">Biodata</span> Is Important?
      </h2>

      {/* SEO support paragraph */}
      <p className="mx-auto max-w-3xl px-6 pt-4 pb-8 text-center text-sm text-neutral-500">
        A marriage biodata acts as the first introduction between families in an
        arranged marriage. <br /> It presents personal, educational, and family details
        in a respectful and easy-to-understand format.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3">
        {cards.map((card, index) => (
          <CardBox
            index={index}
            key={index}
            title={card.title}
            desc={card.desc}
          />
        ))}
      </div>
    </section>
  );
}

const CardBox = ({
  title,
  desc,
  index,
}: {
  title: string;
  desc: string;
  index: number;
}) => {
  return (
    <article
      className={`border ${
        index === 1 ? "border-x-0 border-r-1 border-l-1" : ""
      } flex flex-col gap-2 border-dashed border-neutral-300 border-r-0 border-l-0 px-8 py-6`}
    >
      <h3 className="text-center text-xl tracking-tighter">{title}</h3>
      <p className="text-center text-sm tracking-tight text-neutral-500">{desc}</p>
    </article>
  );
};

const cards = [
  {
    title: "Strong First Impression",
    desc: "A clear and respectful introduction for arranged marriage discussions before meetings.",
  },
  {
    title: "Better Compatibility Check",
    desc: "View education, profession, family background, and values in one structured marriage biodata.",
  },
  {
    title: "Family Friendly Format",
    desc: "Designed so parents and elders can easily read and understand marriage details.",
  },
];
