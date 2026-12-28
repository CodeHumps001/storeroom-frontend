"use client";

import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import type { MarketingPlanConfig } from "@/components/marketing/MarketingPlanConfig";

interface PricingSectionProps {
  plan: MarketingPlanConfig;
  pricingError: boolean;
}

const formatGHS = (amount: number) =>
  new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(amount);

export default function PricingSection({ plan, pricingError }: PricingSectionProps) {
  const freeFeatures = [
    `${plan.freeProductLimit} products`,
    `${plan.freeBranchLimit} branch`,
    `${plan.freeStaffLimit} user account`,
    "Core inventory tools",
  ];
  const proFeatures = [
    "Unlimited products",
    "Multi-branch support",
    `Up to ${plan.proStaffLimit} staff`,
    "Cash, MoMo & Credit POS checkout",
    "Credit sales ledger",
    "AI insights for sales, stock & credit",
    "Advanced analytics",
    "Digital receipts",
  ];

  return (
    <section id="pricing" className="scroll-mt-20 bg-[#fbfaf8] px-4 py-20 sm:px-7 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div data-scroll-reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Straightforward pricing</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">
            Start free. Grow when you&apos;re ready.
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            {plan.trialLengthDays
              ? `Try Pro free for ${plan.trialLengthDays} days.`
              : "Explore Pro for free."}{" "}
            No payment card required to get started.
          </p>
          {pricingError && (
            <p role="status" className="mt-2 text-xs text-amber-700">
              Live pricing is temporarily unavailable; these are the default plan details.
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article data-scroll-reveal className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-42px_rgba(15,23,42,.4)] sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">Free</p>
                <p className="mt-1 text-sm text-slate-500">The essentials for your first shop.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                Always free
              </span>
            </div>
            <p className="mt-7 text-4xl font-extrabold tracking-tight text-slate-950">
              GHS 0<span className="ml-1 text-sm font-semibold text-slate-500">/ month</span>
            </p>
            <ul className="mt-7 space-y-3">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm text-slate-600">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 flex h-12 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-800 transition hover:border-orange-300 hover:bg-orange-50">
              Create your free store
            </Link>
          </article>

          <article data-scroll-reveal style={{ transitionDelay: "100ms" }} className="relative rounded-[28px] border border-orange-400 bg-white p-6 shadow-[0_28px_70px_-38px_rgba(234,88,12,.38)] ring-1 ring-orange-200 sm:p-8">
            <span className="absolute -top-3 right-6 rounded-full bg-orange-500 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em] text-white shadow-md">
              Most popular
            </span>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">Pro</p>
                <p className="mt-1 text-sm text-slate-500">More control as your business grows.</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-orange-100 text-orange-700">
                <Sparkles className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-7 text-4xl font-extrabold tracking-tight text-slate-950">
              {formatGHS(plan.proMonthlyPrice)}
              <span className="ml-1 text-sm font-semibold text-slate-500">/ month</span>
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {proFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm text-slate-600">
                  <Check className="h-4 w-4 shrink-0 text-orange-600" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 flex h-12 items-center justify-center gap-2 rounded-full bg-orange-500 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:bg-orange-600">
              Start {plan.trialLengthDays ? `${plan.trialLengthDays}-day ` : ""}free trial
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-[11px] text-slate-500">No card required · Cancel anytime</p>
          </article>
        </div>
      </div>
    </section>
  );
}
