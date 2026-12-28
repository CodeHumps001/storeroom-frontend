const benefits = [
  { value: "Fast", label: "Checkout built for busy counters" },
  { value: "Live", label: "Stock visibility across branches" },
  { value: "Clear", label: "Credit balances, never guesswork" },
  { value: "Cloud", label: "Secure access from anywhere" },
];

export default function BenefitsSection() {
  return (
    <section className="relative bg-white px-4 py-10 sm:px-7">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-4">
        {benefits.map(({ value, label }, index) => (
          <div
            key={label}
            data-scroll-reveal
            style={{ transitionDelay: `${index * 70}ms` }}
            className="text-center"
          >
            <p className="text-2xl font-extrabold tracking-tight text-orange-600 sm:text-3xl">{value}</p>
            <p className="mx-auto mt-1 max-w-[180px] text-[11px] font-medium leading-4 text-slate-500 sm:text-xs">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
