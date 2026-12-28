import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  ["01", "Set up your store", "Add your shop details, products, prices, and opening stock."],
  ["02", "Bring your team in", "Give cashiers and managers the right branch access."],
  ["03", "Sell with clarity", "Scan, take payment, and see stock update as you go."],
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 overflow-hidden bg-[#f6f2ec] px-4 py-20 sm:px-7 sm:py-24">
      <svg className="absolute left-0 top-0 h-12 w-full -translate-y-px rotate-180 sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#ffffff" d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z" />
      </svg>
      <div className="mx-auto grid max-w-7xl gap-12 pt-5 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <div data-scroll-reveal>
          <span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">A simpler way to run retail</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">
            Get up and running before the next rush.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
            Keep setup practical. Bring in your products, connect your team, and start recording sales from the devices you already use.
          </p>
          <Link href="/register" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-orange-700 hover:text-orange-800">
            Start setting up
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {steps.map(([number, title, body], index) => (
            <div
              key={number}
              data-scroll-reveal
              style={{ transitionDelay: `${index * 80}ms` }}
              className="rounded-[24px] border border-white bg-white/85 p-5 shadow-sm"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-100 text-xs font-extrabold text-orange-700">{number}</span>
              <h3 className="mt-6 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
