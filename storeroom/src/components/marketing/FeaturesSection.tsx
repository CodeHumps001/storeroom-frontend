import {
  Banknote,
  Boxes,
  Check,
  Package,
  Receipt,
  ScanLine,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";

const featureCards = [
  {
    icon: ScanLine,
    title: "Inventory that stays current",
    body: "Scan manufacturer barcodes, see branch-level quantities, and ask Storeroom AI what stock needs attention.",
    label: "BARCODE READY",
    visual: "scan",
  },
  {
    icon: Banknote,
    title: "Cash, Mobile Money & Credit Checkout",
    body: "Record every sale, then ask Storeroom AI to compare sales or find your best-selling products.",
    label: "CASH · MOMO · CREDIT",
    visual: "payments",
  },
  {
    icon: Boxes,
    title: "Multi-branch management",
    body: "Track stock and sales across locations, then ask Storeroom AI about the branch you have selected.",
    label: "MULTI-BRANCH",
    visual: "branches",
  },
  {
    icon: Receipt,
    title: "A credit ledger you can trust",
    body: "Record who owes what and ask Storeroom AI for a clear summary of outstanding credit.",
    label: "CUSTOMER CREDIT",
    visual: "credit",
  },
  {
    icon: Users,
    title: "Know who did what",
    body: "Give cashiers and branch managers the right access, then review sales by team and location.",
    label: "STAFF ACCOUNTABILITY",
    visual: "staff",
  },
  {
    icon: Smartphone,
    title: "Receipts in a tap",
    body: "Send digital receipts, print at the counter, or share a receipt link. Recorded sales also power AI insights.",
    label: "DIGITAL · SMS · PRINT",
    visual: "receipt",
  },
];

function ProductPreview({ type }: { type: string }) {
  if (type === "payments") {
    const paymentTypes: { label: string; Icon: LucideIcon; color: string }[] = [
      { label: "Cash", Icon: Banknote, color: "bg-orange-50 text-orange-700" },
      { label: "MoMo", Icon: Smartphone, color: "bg-emerald-50 text-emerald-700" },
      { label: "Credit", Icon: Receipt, color: "bg-sky-50 text-sky-700" },
    ];

    return (
      <div className="mt-5 grid grid-cols-3 gap-2">
        {paymentTypes.map(({ label, Icon, color }) => (
          <div key={label} className={`rounded-2xl p-3 text-center ${color}`}>
            <Icon className="mx-auto h-4 w-4" />
            <p className="mt-2 text-[11px] font-semibold">{label}</p>
          </div>
        ))}
      </div>
    );
  }

  if (type === "branches") {
    return (
      <div className="mt-5 space-y-2 rounded-2xl bg-white/80 p-3">
        {[["Osu · Main", "128 items"], ["East Legon", "86 items"]].map(([name, count], index) => (
          <div key={name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-medium text-slate-700">
              <span className={`h-2 w-2 rounded-full ${index ? "bg-orange-400" : "bg-emerald-500"}`} />
              {name}
            </span>
            <span className="text-slate-500">{count}</span>
          </div>
        ))}
      </div>
    );
  }

  if (type === "credit") {
    return (
      <div className="mt-5 flex items-center justify-between rounded-2xl bg-white/80 p-3">
        <div>
          <p className="text-xs font-semibold text-slate-800">Ama Mensah</p>
          <p className="mt-1 text-[11px] text-slate-500">Due this week</p>
        </div>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">GHS 240</span>
      </div>
    );
  }

  if (type === "staff") {
    return (
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/80 p-3">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">KA</div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-800">Kofi · Cashier</p>
          <p className="mt-1 text-[11px] text-slate-500">12 sales today</p>
        </div>
        <span className="text-xs font-semibold text-emerald-700">On shift</span>
      </div>
    );
  }

  if (type === "receipt") {
    return (
      <div className="mt-5 rounded-2xl bg-white/80 p-3">
        <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-2 text-xs">
          <span className="font-semibold text-slate-800">Sale complete</span>
          <Check className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
          <span>Receipt #1048</span>
          <span>Shared with customer</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 rounded-2xl bg-white/80 p-3">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
          <Package className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-800">Rice · 5kg</p>
          <p className="mt-1 text-[11px] text-slate-500">Barcode scanned</p>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">Low stock</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-slate-100">
        <div className="h-1.5 w-1/4 rounded-full bg-orange-500" />
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 bg-white px-4 pb-24 pt-16 sm:px-7 sm:pb-28">
      <div className="mx-auto max-w-7xl">
        <div data-scroll-reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">One platform, fewer loose ends</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-5xl">
            The tools behind a shop that runs smoothly.
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            Run your day-to-day with clear tools, then ask Storeroom AI about sales, stock, and customer credit in plain language.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featureCards.map(({ icon: Icon, title, body, label, visual }, index) => (
            <article
              key={title}
              data-scroll-reveal
              style={{ transitionDelay: `${index * 70}ms` }}
              className="group rounded-[26px] border border-slate-200/80 bg-[#fbfaf8] p-5 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-[0_24px_50px_-36px_rgba(15,23,42,.4)] sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100 text-orange-700 transition group-hover:bg-orange-500 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-bold tracking-[.1em] text-slate-500">
                  {label}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">{title}</h3>
              <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-600">{body}</p>
              <ProductPreview type={visual} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
