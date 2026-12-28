import { Boxes, Pill, ShoppingBasket, Smartphone, Store } from "lucide-react";

const industries = [
  { icon: ShoppingBasket, name: "Supermarkets & mini-marts", detail: "Fast-moving shelves, long queues" },
  { icon: Pill, name: "Pharmacies & chemical shops", detail: "Accurate stock, dependable records" },
  { icon: Smartphone, name: "Electronics & phone shops", detail: "High-value products, clear sales history" },
  { icon: Store, name: "Cosmetics & boutiques", detail: "A tidy catalogue across many items" },
  { icon: Boxes, name: "Wholesale & hardware", detail: "Bulk stock and branch transfers" },
];

export default function IndustriesSection() {
  return (
    <section id="industries" className="scroll-mt-20 bg-white px-4 py-20 sm:px-7 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div data-scroll-reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Made for the way Ghana shops</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">
              Your kind of business belongs here.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-600">
            From one neighbourhood shop to a growing chain, Storeroom fits the work behind your counter.
          </p>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {industries.map(({ icon: Icon, name, detail }, index) => (
            <article
              key={name}
              data-scroll-reveal
              style={{ transitionDelay: `${index * 65}ms` }}
              className="rounded-[24px] border border-slate-200 bg-[#fbfaf8] p-5 transition hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-lg"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-orange-700 shadow-sm ring-1 ring-slate-100">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-sm font-bold text-slate-900">{name}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
