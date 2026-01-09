

export default function Faq() {
  return (
    <section
      className="mx-auto mb-40 max-w-5xl bg-white border border-b-0 border-dashed border-neutral-300"
      aria-labelledby="how-marriage-biodata-works"
    >
      <h2
        id="how-marriage-biodata-works"
        className=" py-8 text-center text-3xl tracking-tighter"
      >
       Frequently Asked <span className="text-yellow-500">Questions</span> 
      </h2>

      {/* Supporting SEO paragraph */}
      {/* <p className="mx-auto max-w-3xl px-6 pt-4 pb-8 text-center text-sm text-neutral-600">
        Creating a marriage biodata online is simple and quick. <br /> Follow these
        steps to generate a professional marriage biodata PDF <br /> that families can
        easily review and share.
      </p> */}

      <ol>
        {cards.map((card, index) => (
          <CardBox
            index={index + 1}
            key={index}
            title={card.title}
            desc={card.desc}
          />
        ))}
      </ol>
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
    <li
      className={`border ${
        index === 2 ? "border-y-0" : ""
      } flex gap-8 border-dashed border-neutral-300 border-r-0 border-l-0 px-8 py-6`}
    >
      {/* <p
        className="h-fit w-fit border border-dashed bg-neutral-50 px-5 py-3"
        aria-hidden="true"
      >
        {index}
      </p> */}
      <div>
        <h3 className="text-xl tracking-tighter">{title}</h3>
        <p className="tracking-tight text-neutral-400">{desc}</p>
      </div>
    </li>
  );
};

const cards = [
  {
    title: "Enter Your Details",
    desc: "Fill in personal, family, education, profession, and horoscope details for your marriage biodata.",
  },
  {
    title: "Choose a Biodata Design",
    desc: "Select from minimal, traditional, or modern marriage biodata templates.",
  },
  {
    title: "Download or Share Securely",
    desc: "Download your marriage biodata PDF or share it privately with families.",
  },
];
