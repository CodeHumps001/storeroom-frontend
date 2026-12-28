"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Banknote,
  Boxes,
  Check,
  ChevronDown,
  CreditCard,
  Menu,
  Package,
  Pill,
  Receipt,
  ScanLine,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Store,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import apiRequest from "@/lib/api";
import { InstallAppButton } from "@/components/shared/InstallPrompt";

type PlanConfig = {
  proMonthlyPrice: number;
  freeProductLimit: number;
  freeBranchLimit: number;
  freeStaffLimit: number;
  proStaffLimit: number;
  trialLengthDays: number | null;
};

const defaultPlan: PlanConfig = {
  proMonthlyPrice: 100,
  freeProductLimit: 50,
  freeBranchLimit: 1,
  freeStaffLimit: 1,
  proStaffLimit: 5,
  trialLengthDays: null,
};

const benefits = [
  { value: "Fast", label: "Checkout built for busy counters" },
  { value: "Live", label: "Stock visibility across branches" },
  { value: "Clear", label: "Credit balances, never guesswork" },
  { value: "Cloud", label: "Secure access from anywhere" },
];

const featureCards = [
  {
    icon: ScanLine,
    title: "Inventory that stays current",
    body: "Scan manufacturer barcodes, see branch-level quantities, and spot low stock before customers do.",
    label: "BARCODE READY",
    visual: "scan",
  },
  {
    icon: Banknote,
    title: "Checkout built for Ghana",
    body: "Record cash, Mobile Money, card, credit, or split payments without slowing the queue.",
    label: "CASH · MOMO · CARD",
    visual: "payments",
  },
  {
    icon: Boxes,
    title: "Every branch, one view",
    body: "Keep one shared product catalogue while tracking what is on hand at each location.",
    label: "MULTI-BRANCH",
    visual: "branches",
  },
  {
    icon: Receipt,
    title: "A credit ledger you can trust",
    body: "Record who owes what, capture repayments, and keep every balance connected to its sale.",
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
    body: "Send digital receipts, print at the counter, or share a receipt link with your customer.",
    label: "DIGITAL · SMS · PRINT",
    visual: "receipt",
  },
];

const industries = [
  { icon: ShoppingBasket, name: "Supermarkets & mini-marts", detail: "Fast-moving shelves, long queues" },
  { icon: Pill, name: "Pharmacies & chemical shops", detail: "Accurate stock, dependable records" },
  { icon: Smartphone, name: "Electronics & phone shops", detail: "High-value products, clear sales history" },
  { icon: Store, name: "Cosmetics & boutiques", detail: "A tidy catalogue across many items" },
  { icon: Boxes, name: "Wholesale & hardware", detail: "Bulk stock and branch transfers" },
];

const faqs = [
  {
    question: "Can I start without a card?",
    answer: "Yes. Create your store and explore the trial without entering card details.",
  },
  {
    question: "Will it work with my barcode scanner?",
    answer: "Yes. USB and Bluetooth scanners that type a barcode and press Enter work with the POS. You can also scan with a phone camera.",
  },
  {
    question: "Can I track more than one shop?",
    answer: "Yes. Pro supports multiple branches with one shared catalogue and separate stock counts for each location.",
  },
  {
    question: "Can I record Mobile Money and credit sales?",
    answer: "Yes. Checkout supports Cash, Mobile Money, Card, Credit, and Split payments, with references and balances recorded against the sale.",
  },
];

const formatGHS = (amount: number) =>
  new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(amount);

function ProductPreview({ type }: { type: string }) {
  if (type === "payments") {
    const paymentTypes: { label: string; Icon: LucideIcon; color: string }[] = [
      { label: "Cash", Icon: Banknote, color: "bg-orange-50 text-orange-700" },
      { label: "MoMo", Icon: Smartphone, color: "bg-emerald-50 text-emerald-700" },
      { label: "Card", Icon: CreditCard, color: "bg-sky-50 text-sky-700" },
    ];
    return (
      <div className="mt-5 grid grid-cols-3 gap-2">
        {paymentTypes.map(({ label, Icon, color }) => {
          return (
            <div key={label} className={`rounded-2xl p-3 text-center ${color}`}>
              <Icon className="mx-auto h-4 w-4" />
              <p className="mt-2 text-[11px] font-semibold">{label}</p>
            </div>
          );
        })}
      </div>
    );
  }
  if (type === "branches") {
    return (
      <div className="mt-5 space-y-2 rounded-2xl bg-white/80 p-3">
        {[
          ["Osu · Main", "128 items"],
          ["East Legon", "86 items"],
        ].map(([name, count], index) => (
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
        <div><p className="text-xs font-semibold text-slate-800">Ama Mensah</p><p className="mt-1 text-[11px] text-slate-500">Due this week</p></div>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">GHS 240</span>
      </div>
    );
  }
  if (type === "staff") {
    return (
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/80 p-3">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">KA</div>
        <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-800">Kofi · Cashier</p><p className="mt-1 text-[11px] text-slate-500">12 sales today</p></div>
        <span className="text-xs font-semibold text-emerald-700">On shift</span>
      </div>
    );
  }
  if (type === "receipt") {
    return (
      <div className="mt-5 rounded-2xl bg-white/80 p-3">
        <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-2 text-xs">
          <span className="font-semibold text-slate-800">Sale complete</span><Check className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500"><span>Receipt #1048</span><span>Shared with customer</span></div>
      </div>
    );
  }
  return (
    <div className="mt-5 rounded-2xl bg-white/80 p-3">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-700"><Package className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">Rice · 5kg</p><p className="mt-1 text-[11px] text-slate-500">Barcode scanned</p></div>
        <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">Low stock</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 w-1/4 rounded-full bg-orange-500" /></div>
    </div>
  );
}

export default function LandingPageRedesign() {
  const [plan, setPlan] = useState(defaultPlan);
  const [pricingError, setPricingError] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const refreshPlan = async () => {
      try {
        const response = await apiRequest("/public/plans", { cache: "no-store" });
        if (!active) return;
        const configuredDays = response.data?.trialLengthDays;
        setPlan({
          ...defaultPlan,
          ...response.data,
          trialLengthDays:
            typeof configuredDays === "number" && configuredDays > 0
              ? configuredDays
              : null,
        });
        setPricingError(false);
      } catch {
        if (active) setPricingError(true);
      }
    };

    void refreshPlan();
    window.addEventListener("focus", refreshPlan);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshPlan);
    };
  }, []);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const revealTargets = document.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    if (!revealTargets.length) return;

    document.documentElement.classList.add("scroll-reveals-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("scroll-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    revealTargets.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("scroll-reveals-ready");
    };
  }, []);

  const nav = [
    ["Features", "#features"],
    ["How it works", "#how-it-works"],
    ["Industries", "#industries"],
    ["Pricing", "#pricing"],
    ["FAQ", "#faq"],
  ];

  return (
    <main className="overflow-hidden bg-[#fbfaf8] text-slate-900">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/70 bg-white/85 shadow-[0_8px_32px_-24px_rgba(15,23,42,.35)] backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Storeroom home">
            <span className="relative h-10 w-10 overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5">
              <Image src="/logo.jpeg" alt="" fill sizes="40px" className="object-cover" />
            </span>
            <span className="text-[20px] font-extrabold tracking-[-0.06em]">
              <span className="text-slate-900">Store</span><span className="text-orange-500">room</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {nav.map(([label, href]) => <a key={href} href={href} className="text-[13px] font-semibold text-slate-600 transition hover:text-orange-600">{label}</a>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950">Sign in</Link>
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-500 px-5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(234,88,12,.7)] transition hover:-translate-y-0.5 hover:bg-orange-600">
              Start {plan.trialLengthDays ? `${plan.trialLengthDays}-day ` : ""}trial <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <button type="button" className="rounded-xl p-2 text-slate-700 lg:hidden" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} onClick={() => setMobileMenuOpen((value) => !value)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileMenuOpen && <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="grid gap-1">{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-orange-50">{label}</a>)}</nav>
          <div className="mt-3 grid grid-cols-2 gap-2"><Link href="/login" className="rounded-xl border border-slate-200 px-3 py-3 text-center text-sm font-semibold">Sign in</Link><Link href="/register" className="rounded-xl bg-orange-500 px-3 py-3 text-center text-sm font-bold text-white">Start free</Link></div>
        </div>}
      </header>

      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_8%,rgba(251,146,60,.2),transparent_42%),linear-gradient(180deg,#fffaf4_0%,#fbfaf8_86%)] pt-24 sm:pt-28">
        <div className="pointer-events-none absolute -right-36 top-32 -z-10 h-[520px] w-[520px] rounded-full border-[80px] border-orange-100/60" />
        <div className="pointer-events-none absolute -left-20 top-72 -z-10 h-64 w-64 rounded-full bg-amber-100/50 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-7 sm:pb-32">
          <div id="demo" data-scroll-reveal className="relative mx-auto max-w-[1180px] scroll-mt-24">
            <div className="hero-dashboard-glow pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-[35%] bg-[radial-gradient(ellipse,rgba(251,146,60,.2),rgba(16,185,129,.08)_42%,transparent_72%)] blur-3xl" />
            <div className="hero-dashboard-float overflow-hidden rounded-[26px] border border-white bg-white p-2 shadow-[0_40px_100px_-44px_rgba(15,23,42,.4)] ring-1 ring-slate-200/80 sm:rounded-[32px] sm:p-3">
              <div className="flex h-10 items-center justify-between rounded-t-[18px] border-b border-slate-100 bg-white px-3 sm:h-12 sm:px-5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[10px] font-semibold text-slate-500 sm:text-xs">Storeroom · Business dashboard</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700 sm:px-3 sm:text-[10px]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />Live</span>
              </div>
              <Image
                src="/images/dashboard-preview.png"
                alt="Storeroom dashboard with live revenue, sales, stock, and payment analytics"
                width={1600}
                height={768}
                priority
                sizes="(max-width: 1280px) 100vw, 1180px"
                className="block h-auto w-full rounded-b-[18px] sm:rounded-b-[22px]"
              />
            </div>
            <div className="hero-dashboard-chip absolute left-0 top-1/4 z-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 p-3 shadow-xl 2xl:-left-44 2xl:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Zap className="h-4 w-4" /></span>
              <span><span className="block text-[10px] font-bold text-slate-800">One clear view</span><span className="mt-0.5 block text-[10px] text-slate-500">Sales, stock &amp; branches</span></span>
            </div>
            <div className="hero-dashboard-chip-reverse absolute right-0 bottom-[16%] z-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 p-3 shadow-xl 2xl:-right-44 2xl:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-100 text-orange-700"><Boxes className="h-4 w-4" /></span>
              <span><span className="block text-[10px] font-bold text-slate-800">Built for busy shops</span><span className="mt-0.5 block text-[10px] text-slate-500">Ready at every counter</span></span>
            </div>
          </div>

          <div data-scroll-reveal style={{ transitionDelay: "120ms" }} className="mx-auto mt-12 max-w-4xl text-center sm:mt-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/85 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-orange-800 shadow-sm sm:text-[11px]">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Built for modern retail &amp; wholesale in Ghana <span aria-hidden="true">🇬🇭</span>
            </div>
            <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.6rem,6vw,5.1rem)] font-extrabold leading-[1.03] tracking-[-.065em] text-slate-950">
              Run every counter, shelf, and branch from <span className="text-orange-600">one smart POS.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Stop losing money to stock shortages, unrecorded credit sales, and manual books. Track inventory in real time, accept Cash and Mobile Money in seconds, and monitor your shop from anywhere.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:bg-orange-600">
                Start {plan.trialLengthDays ? `${plan.trialLengthDays}-day ` : ""}free trial <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-orange-200 hover:bg-white">
                Explore features <ArrowDownRight className="h-4 w-4" />
              </a>
              <InstallAppButton
                label="Install app"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-orange-200 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-orange-300 hover:bg-white disabled:cursor-default disabled:opacity-70"
              />
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">No card required <span className="mx-1.5 text-orange-400">•</span> Setup in 5 minutes <span className="mx-1.5 text-orange-400">•</span> Phone, tablet &amp; PC</p>
          </div>
        </div>
        <svg className="absolute bottom-0 left-0 h-12 w-full translate-y-px sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffffff" d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z" /></svg>
      </section>

      <section className="relative bg-white px-4 py-10 sm:px-7">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-4">
          {benefits.map(({ value, label }, index) => <div key={label} data-scroll-reveal style={{ transitionDelay: `${index * 70}ms` }} className="text-center"><p className="text-2xl font-extrabold tracking-tight text-orange-600 sm:text-3xl">{value}</p><p className="mx-auto mt-1 max-w-[180px] text-[11px] font-medium leading-4 text-slate-500 sm:text-xs">{label}</p></div>)}
        </div>
      </section>

      <section id="features" className="scroll-mt-20 bg-white px-4 pb-24 pt-16 sm:px-7 sm:pb-28">
        <div className="mx-auto max-w-7xl">
          <div data-scroll-reveal className="mx-auto max-w-2xl text-center"><span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">One platform, fewer loose ends</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-5xl">The tools behind a shop that runs smoothly.</h2><p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">From a barcode at the counter to stock across branches, keep the day-to-day under control.</p></div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featureCards.map(({ icon: Icon, title, body, label, visual }, index) => <article key={title} data-scroll-reveal style={{ transitionDelay: `${index * 70}ms` }} className={`group rounded-[26px] border border-slate-200/80 bg-[#fbfaf8] p-5 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-[0_24px_50px_-36px_rgba(15,23,42,.4)] sm:p-6 ${index === 0 || index === 3 ? "xl:col-span-1" : ""}`}>
              <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100 text-orange-700 transition group-hover:bg-orange-500 group-hover:text-white"><Icon className="h-5 w-5" /></span><span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-bold tracking-[.1em] text-slate-500">{label}</span></div>
              <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">{title}</h3><p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-600">{body}</p><ProductPreview type={visual} />
            </article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative scroll-mt-20 overflow-hidden bg-[#f6f2ec] px-4 py-20 sm:px-7 sm:py-24">
        <svg className="absolute left-0 top-0 h-12 w-full -translate-y-px rotate-180 sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffffff" d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z" /></svg>
        <div className="mx-auto grid max-w-7xl gap-12 pt-5 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div data-scroll-reveal><span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">A simpler way to run retail</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">Get up and running before the next rush.</h2><p className="mt-4 max-w-md text-sm leading-7 text-slate-600">Keep setup practical. Bring in your products, connect your team, and start recording sales from the devices you already use.</p><Link href="/register" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-orange-700 hover:text-orange-800">Start setting up <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[["01", "Set up your store", "Add your shop details, products, prices, and opening stock."], ["02", "Bring your team in", "Give cashiers and managers the right branch access."], ["03", "Sell with clarity", "Scan, take payment, and see stock update as you go."]].map(([number, title, body], index) => <div key={number} data-scroll-reveal style={{ transitionDelay: `${index * 80}ms` }} className="rounded-[24px] border border-white bg-white/85 p-5 shadow-sm"><span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-100 text-xs font-extrabold text-orange-700">{number}</span><h3 className="mt-6 font-bold text-slate-900">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{body}</p></div>)}
          </div>
        </div>
      </section>

      <section id="industries" className="scroll-mt-20 bg-white px-4 py-20 sm:px-7 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div data-scroll-reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Made for the way Ghana shops</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">Your kind of business belongs here.</h2></div><p className="max-w-sm text-sm leading-6 text-slate-600">From one neighbourhood shop to a growing chain, Storeroom fits the work behind your counter.</p></div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {industries.map(({ icon: Icon, name, detail }, index) => <article key={name} data-scroll-reveal style={{ transitionDelay: `${index * 65}ms` }} className="rounded-[24px] border border-slate-200 bg-[#fbfaf8] p-5 transition hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-lg"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-orange-700 shadow-sm ring-1 ring-slate-100"><Icon className="h-5 w-5" /></span><h3 className="mt-5 text-sm font-bold text-slate-900">{name}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p></article>)}
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-20 bg-[#fbfaf8] px-4 py-20 sm:px-7 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div data-scroll-reveal className="mx-auto max-w-2xl text-center"><span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Straightforward pricing</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">Start free. Grow when you&apos;re ready.</h2><p className="mt-4 text-sm leading-6 text-slate-600">{plan.trialLengthDays ? `Try Pro free for ${plan.trialLengthDays} days.` : "Explore Pro for free."} No payment card required to get started.</p>{pricingError && <p role="status" className="mt-2 text-xs text-amber-700">Live pricing is temporarily unavailable; these are the default plan details.</p>}</div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <article data-scroll-reveal className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-42px_rgba(15,23,42,.4)] sm:p-8"><div className="flex items-start justify-between"><div><p className="text-sm font-bold text-slate-900">Free</p><p className="mt-1 text-sm text-slate-500">The essentials for your first shop.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">Always free</span></div><p className="mt-7 text-4xl font-extrabold tracking-tight text-slate-950">GHS 0<span className="ml-1 text-sm font-semibold text-slate-500">/ month</span></p><ul className="mt-7 space-y-3">{[`${plan.freeProductLimit} products`, `${plan.freeBranchLimit} branch`, `${plan.freeStaffLimit} user account`, "Core inventory tools"].map((item) => <li key={item} className="flex items-center gap-2.5 text-sm text-slate-600"><Check className="h-4 w-4 text-emerald-600" />{item}</li>)}</ul><Link href="/register" className="mt-8 flex h-12 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-800 transition hover:border-orange-300 hover:bg-orange-50">Create your free store</Link></article>
            <article data-scroll-reveal style={{ transitionDelay: "100ms" }} className="relative rounded-[28px] border border-orange-400 bg-white p-6 shadow-[0_28px_70px_-38px_rgba(234,88,12,.38)] ring-1 ring-orange-200 sm:p-8"><span className="absolute -top-3 right-6 rounded-full bg-orange-500 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em] text-white shadow-md">Most popular</span><div className="flex items-start justify-between"><div><p className="text-sm font-bold text-slate-900">Pro</p><p className="mt-1 text-sm text-slate-500">More control as your business grows.</p></div><span className="grid h-10 w-10 place-items-center rounded-2xl bg-orange-100 text-orange-700"><Sparkles className="h-5 w-5" /></span></div><p className="mt-7 text-4xl font-extrabold tracking-tight text-slate-950">{formatGHS(plan.proMonthlyPrice)}<span className="ml-1 text-sm font-semibold text-slate-500">/ month</span></p><ul className="mt-7 grid gap-3 sm:grid-cols-2">{["Unlimited products", "Multiple branches", `Up to ${plan.proStaffLimit} staff`, "POS & payment tracking", "Credit sales ledger", "Advanced analytics", "Digital receipts"].map((item) => <li key={item} className="flex items-center gap-2.5 text-sm text-slate-600"><Check className="h-4 w-4 shrink-0 text-orange-600" />{item}</li>)}</ul><Link href="/register" className="mt-8 flex h-12 items-center justify-center gap-2 rounded-full bg-orange-500 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:bg-orange-600">Start {plan.trialLengthDays ? `${plan.trialLengthDays}-day ` : ""}free trial <ArrowRight className="h-4 w-4" /></Link><p className="mt-3 text-center text-[11px] text-slate-500">No card required · Cancel anytime</p></article>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-white px-4 py-20 sm:px-7 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.75fr_1.25fr]">
          <div data-scroll-reveal><span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Good to know</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">Questions, answered.</h2><p className="mt-4 text-sm leading-6 text-slate-600">Need a hand choosing a plan or setting up your shop? Compare the options and start when you&apos;re ready.</p><a href="#pricing" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-orange-700">Compare plans <ArrowRight className="h-4 w-4" /></a></div>
          <div data-scroll-reveal style={{ transitionDelay: "100ms" }} className="divide-y divide-slate-200 border-y border-slate-200">{faqs.map(({ question, answer }, index) => <div key={question} className="py-1"><button type="button" className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-bold text-slate-900" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}>{question}<ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${openFaq === index ? "rotate-180" : ""}`} /></button>{openFaq === index && <p className="max-w-2xl pb-5 pr-8 text-sm leading-6 text-slate-600">{answer}</p>}</div>)}</div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-orange-500 px-4 py-20 text-white sm:px-7 sm:py-24">
        <div className="absolute -right-16 top-0 -z-10 h-72 w-72 rounded-full border-[44px] border-white/10" /><div className="absolute -left-20 bottom-0 -z-10 h-64 w-64 rounded-full bg-orange-400 blur-3xl" />
        <svg className="absolute left-0 top-0 h-12 w-full -translate-y-px rotate-180 sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffffff" d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z" /></svg>
        <div data-scroll-reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 pt-6 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-orange-100">Your next business chapter</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">Take full control of your shop today.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-orange-50">Make every sale count. Keep every branch in sync. Start with Storeroom today.</p></div><div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"><Link href="/register" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-orange-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-50">Start your free trial <ArrowRight className="h-4 w-4" /></Link><InstallAppButton label="Install app" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/60 bg-orange-600/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600/50 disabled:cursor-default disabled:opacity-70" /></div></div>
      </section>

      <footer className="bg-[#1e1b18] px-4 py-12 text-white sm:px-7">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div><Link href="/" className="inline-flex items-center gap-2.5"><span className="relative h-9 w-9 overflow-hidden rounded-xl"><Image src="/logo.jpeg" alt="" fill sizes="36px" className="object-cover" /></span><span className="text-lg font-extrabold tracking-tight">Store<span className="text-orange-400">room</span></span></Link><p className="mt-4 max-w-xs text-sm leading-6 text-white/60">Inventory and POS built for the people behind Ghana&apos;s counters.</p></div>
          <div><p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Platform</p><div className="mt-4 grid gap-3 text-sm text-white/75"><a href="#features" className="hover:text-white">Features</a><a href="#how-it-works" className="hover:text-white">How it works</a><a href="#pricing" className="hover:text-white">Pricing</a></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Industries</p><div className="mt-4 grid gap-3 text-sm text-white/75"><a href="#industries" className="hover:text-white">Retail &amp; supermarkets</a><a href="#industries" className="hover:text-white">Pharmacies</a><a href="#industries" className="hover:text-white">Wholesale &amp; hardware</a></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Get started</p><div className="mt-4 grid gap-3 text-sm text-white/75"><Link href="/register" className="hover:text-white">Start a free trial</Link><Link href="/login" className="hover:text-white">Sign in</Link><a href="#faq" className="hover:text-white">Frequently asked questions</a></div><InstallAppButton label="Install Storeroom" className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/15 disabled:cursor-default disabled:opacity-70" /></div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/40 sm:flex-row"><span>© {new Date().getFullYear()} Storeroom. Built for Ghanaian retail.</span><span>Secure cloud access · GHS pricing</span></div>
      </footer>
    </main>
  );
}
