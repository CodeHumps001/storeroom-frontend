"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

const navigation = [
  ["Features", "#features"],
  ["How it works", "#how-it-works"],
  ["Industries", "#industries"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
];

export default function MarketingHeader({
  trialLengthDays,
}: {
  trialLengthDays: number | null;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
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
          {navigation.map(([label, href]) => (
            <a key={href} href={href} className="text-[13px] font-semibold text-slate-600 transition hover:text-orange-600">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950">
            Sign in
          </Link>
          <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-500 px-5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(234,88,12,.7)] transition hover:-translate-y-0.5 hover:bg-orange-600">
            Start {trialLengthDays ? `${trialLengthDays}-day ` : ""}trial
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          className="rounded-xl p-2 text-slate-700 lg:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((value) => !value)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="grid gap-1">
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-orange-50"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/login" className="rounded-xl border border-slate-200 px-3 py-3 text-center text-sm font-semibold">
              Sign in
            </Link>
            <Link href="/register" className="rounded-xl bg-orange-500 px-3 py-3 text-center text-sm font-bold text-white">
              Start free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
