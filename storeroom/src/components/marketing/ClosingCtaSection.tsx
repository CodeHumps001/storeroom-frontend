import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InstallAppButton } from "@/components/shared/InstallPrompt";

export default function ClosingCtaSection() {
  return (
    <section className="relative isolate overflow-hidden bg-orange-500 px-4 py-20 text-white sm:px-7 sm:py-24">
      <div className="absolute -right-16 top-0 -z-10 h-72 w-72 rounded-full border-[44px] border-white/10" />
      <div className="absolute -left-20 bottom-0 -z-10 h-64 w-64 rounded-full bg-orange-400 blur-3xl" />
      <svg className="absolute left-0 top-0 h-12 w-full -translate-y-px rotate-180 sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#ffffff" d="M0,45 C180,100 330,8 520,48 C720,92 860,17 1040,48 C1220,80 1330,15 1440,38 L1440,100 L0,100 Z" />
      </svg>
      <div data-scroll-reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 pt-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.17em] text-orange-100">Your next business chapter</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">
            Take full control of your shop today.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-orange-50">
            Make every sale count. Keep every branch in sync. Start with Storeroom today.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/register" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-orange-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-50">
            Start your free trial
            <ArrowRight className="h-4 w-4" />
          </Link>
          <InstallAppButton
            label="Install app"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/60 bg-orange-600/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600/50 disabled:cursor-default disabled:opacity-70"
          />
        </div>
      </div>
    </section>
  );
}
