"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, Boxes, Zap } from "lucide-react";
import { InstallAppButton } from "@/components/shared/InstallPrompt";

interface HeroSectionProps {
  trialLengthDays: number | null;
}

function HeroDashboardPreview() {
  return (
    <div id="demo" data-scroll-reveal className="relative mx-auto max-w-[1180px] scroll-mt-24">
      <div className="hero-dashboard-glow pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-[35%] bg-[radial-gradient(ellipse,rgba(251,146,60,.2),rgba(16,185,129,.08)_42%,transparent_72%)] blur-3xl" />
      <div className="hero-dashboard-float overflow-hidden rounded-[26px] border border-white bg-white p-2 shadow-[0_40px_100px_-44px_rgba(15,23,42,.4)] ring-1 ring-slate-200/80 sm:rounded-[32px] sm:p-3">
        <div className="flex h-10 items-center justify-between rounded-t-[18px] border-b border-slate-100 bg-white px-3 sm:h-12 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="text-[10px] font-semibold text-slate-500 sm:text-xs">
            Storeroom · Business dashboard
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700 sm:px-3 sm:text-[10px]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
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
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
          <Zap className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-[10px] font-bold text-slate-800">One clear view</span>
          <span className="mt-0.5 block text-[10px] text-slate-500">Sales, stock &amp; branches</span>
        </span>
      </div>
      <div className="hero-dashboard-chip-reverse absolute right-0 bottom-[16%] z-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 p-3 shadow-xl 2xl:-right-44 2xl:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-100 text-orange-700">
          <Boxes className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-[10px] font-bold text-slate-800">Built for busy shops</span>
          <span className="mt-0.5 block text-[10px] text-slate-500">Ready at every counter</span>
        </span>
      </div>
    </div>
  );
}

export default function HeroSection({ trialLengthDays }: HeroSectionProps) {
  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_8%,rgba(251,146,60,.2),transparent_42%),linear-gradient(180deg,#fffaf4_0%,#fbfaf8_86%)] pt-24 sm:pt-28">
      <div className="pointer-events-none absolute -right-36 top-32 -z-10 h-[520px] w-[520px] rounded-full border-[80px] border-orange-100/60" />
      <div className="pointer-events-none absolute -left-20 top-72 -z-10 h-64 w-64 rounded-full bg-amber-100/50 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-7 sm:pb-32">
        <div data-scroll-reveal style={{ transitionDelay: "120ms" }} className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/85 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-orange-800 shadow-sm sm:text-[11px]">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Built for modern retail &amp; wholesale in Ghana
            <span aria-hidden="true">🇬🇭</span>
          </div>
          <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.6rem,6vw,5.1rem)] font-extrabold leading-[1.03] tracking-[-.065em] text-slate-950">
            Run every counter, shelf, and branch from{" "}
            <span className="text-orange-600">one smart POS.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Stop losing money to stock shortages, unrecorded credit sales, and
            manual books. Track inventory in real time, accept Cash and Mobile
            Money in seconds, and monitor your shop from anywhere.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Start {trialLengthDays ? `${trialLengthDays}-day ` : ""}free trial
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-orange-200 hover:bg-white"
            >
              Explore features
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <InstallAppButton
              label="Install app"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-orange-200 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-orange-300 hover:bg-white disabled:cursor-default disabled:opacity-70"
            />
          </div>
          <p className="mt-4 text-xs font-medium text-slate-500">
            No card required <span className="mx-1.5 text-orange-400">•</span>
            Setup in 5 minutes <span className="mx-1.5 text-orange-400">•</span>
            Phone, tablet &amp; PC
          </p>
        </div>

        <HeroDashboardPreview />
      </div>
      <svg
        className="absolute bottom-0 left-0 h-12 w-full translate-y-px sm:h-20"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="#ffffff"
          d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z"
        />
      </svg>
    </section>
  );
}
