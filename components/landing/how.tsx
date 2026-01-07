export default function How() {
  return (
    <div className="mx-auto mb-40 max-w-5xl bg-white">
      <h2 className="border border-b-0 border-dashed border-neutral-300 py-4 text-center text-2xl tracking-tighter">
        How it <span className="text-yellow-500">works</span> ?
      </h2>
      <div className="">
        {cards.map((card, index) => (
          <CardBox index={index + 1} key={index} title={card.title} desc={card.desc} />
        ))}
      </div>
    </div>
  );
}

const CardBox = ({ title, desc, index }: { title: string; desc: string; index: number }) => {
  return (
    <div
      className={`border ${index === 2 ? "border-y-0" : ""} flex gap-8 border-dashed border-neutral-300 px-8 py-6`}
    >
      <p className="h-fit w-fit border border-dashed bg-neutral-50 px-5 py-3">{index}</p>
      <div className="">
        <h3 className="text-xl tracking-tighter">{title}</h3>
        <p className="tracking-tight text-neutral-500">{desc}</p>
      </div>
    </div>
  );
};

const cards = [
  {
    title: "Enter Details",
    desc: "Personal, family, education, horoscope",
  },
  {
    title: "Choose a Design",
    desc: "Minimal, traditional, or modern",
  },
  {
    title: "Share Securely",
    desc: "PDF or private link",
  },
];
