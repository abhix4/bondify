export default function Why() {
  return (
    <div className="mx-auto mb-40 max-w-5xl bg-white">
      <h2 className="border border-y-0 border-dashed border-neutral-300 py-4 text-center text-2xl tracking-tighter">
        Why a Marriage <span className="text-yellow-500">Biodata</span> ?
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3">
        {cards.map((card, index) => (
          <CardBox index={index} key={index} title={card.title} desc={card.desc} />
        ))}
      </div>
    </div>
  );
}

const CardBox = ({ title, desc, index }: { title: string; desc: string; index: number }) => {
  return (
    <div
      className={`border ${index === 1 ? "border-x-0" : ""} flex flex-col gap-6 border-dashed border-neutral-300 px-8 py-6`}
    >
      <h3 className="text-center text-xl tracking-tighter">{title}</h3>
      <p className="text-center tracking-tight text-neutral-500">{desc}</p>
    </div>
  );
};

const cards = [
  {
    title: "First Impression",
    desc: "A clear and respectful introduction before meetings.",
  },
  {
    title: "Compatibility Check",
    desc: "Education, family, values — all in one place.",
  },
  {
    title: "Family Friendly",
    desc: "Structured so elders can understand easily.",
  },
];
