"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDownRight, ArrowRight, Boxes, Zap } from "lucide-react";
import { InstallAppButton } from "@/components/shared/InstallPrompt";
import { getToken } from "@/lib/auth";

interface HeroSectionProps {
  trialLengthDays: number | null;
}

const aiQuestionSuggestions = [
  "How are my sales doing?",
  "What stock should I reorder?",
  "Which products sell best?",
];

function HeroDashboardPreview() {
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    let frame = 0;
    const updatePreview = () => {
      frame = 0;
      const rect = preview.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const travel = rect.height + viewportHeight;
      const progress = Math.max(
        0,
        Math.min(1, (viewportHeight - rect.top) / travel),
      );

      preview.style.setProperty("--dashboard-scroll-progress", progress.toFixed(3));
      preview.style.setProperty(
        "--dashboard-scroll-scale",
        (0.96 + progress * 0.04).toFixed(3),
      );
      preview.style.setProperty(
        "--dashboard-scroll-y",
        `${((0.5 - progress) * 18).toFixed(2)}px`,
      );
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updatePreview);
    };

    updatePreview();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      id="demo"
      data-scroll-reveal
      className="relative mx-auto max-w-[1180px] scroll-mt-24"
    >
      <div className="hero-dashboard-glow pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-[35%] bg-[radial-gradient(ellipse,rgba(251,146,60,.2),rgba(16,185,129,.08)_42%,transparent_72%)] blur-3xl" />
      <div ref={previewRef} className="hero-dashboard-scroll-frame">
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
            alt="Storeroom AI dashboard showing live sales and business insights"
            width={1691}
            height={768}
            priority
            sizes="(max-width: 1280px) 100vw, 1180px"
            className="block h-auto w-full rounded-b-[18px] sm:rounded-b-[22px]"
          />
        </div>
      </div>
      <div className="hero-dashboard-chip absolute left-0 top-1/4 z-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 p-3 shadow-xl 2xl:-left-44 2xl:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
          <Zap className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-[10px] font-bold text-slate-800">
            Ask Storeroom AI
          </span>
          <span className="mt-0.5 block text-[10px] text-slate-500">
            Sales, stock &amp; credit answers
          </span>
        </span>
      </div>
      <div className="hero-dashboard-chip-reverse absolute right-0 bottom-[16%] z-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 p-3 shadow-xl 2xl:-right-44 2xl:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-100 text-orange-700">
          <Boxes className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-[10px] font-bold text-slate-800">
            Built for busy shops
          </span>
          <span className="mt-0.5 block text-[10px] text-slate-500">
            Ready at every counter
          </span>
        </span>
      </div>
    </div>
  );
}

export default function HeroSection({ trialLengthDays }: HeroSectionProps) {
  const router = useRouter();
  const [question, setQuestion] = useState("");

  function openAiInsights(rawQuestion: string) {
    const cleanQuestion = rawQuestion.trim();
    if (!cleanQuestion) return;

    const destination = `/insights?question=${encodeURIComponent(cleanQuestion)}`;
    if (getToken()) {
      router.push(destination);
    } else {
      router.push(`/login?next=${encodeURIComponent(destination)}`);
    }
  }

  function handleAskQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    openAiInsights(question);
  }

  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_8%,rgba(251,146,60,.2),transparent_42%),linear-gradient(180deg,#fffaf4_0%,#fbfaf8_86%)] pt-24 sm:pt-28">
      <div className="pointer-events-none absolute -right-36 top-32 -z-10 h-[520px] w-[520px] rounded-full border-[80px] border-orange-100/60" />
      <div className="pointer-events-none absolute -left-20 top-72 -z-10 h-64 w-64 rounded-full bg-amber-100/50 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-7 sm:pb-32 mb-4">
        <div
          data-scroll-reveal
          style={{ transitionDelay: "120ms" }}
          className="mx-auto max-w-4xl text-center"
        >
          {/* <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/85 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-orange-800 shadow-sm sm:text-[11px]">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Built for modern retail &amp; wholesale in Ghana
            <span aria-hidden="true">🇬🇭</span>
          </div> */}
          <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.6rem,6vw,5.1rem)] font-extrabold leading-[1.03] tracking-[-.065em] text-slate-950">
            Run every counter, shelf, and branch from{" "}
            <span className="text-orange-600">one smart POS.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Manage stock and sales across multiple shop locations from one
            account. Check out with cash, Mobile Money, or credit, with each
            credit sale tracked in your customer ledger.
          </p>
          <div className="mx-auto mt-7 max-w-2xl">
            <form
              onSubmit={handleAskQuestion}
              className="rounded-3xl border border-orange-200/80 bg-white p-2 text-left shadow-[0_20px_60px_-32px_rgba(234,88,12,.45)] ring-1 ring-white"
            >
              <label className="sr-only" htmlFor="landing-ai-question">
                Ask Storeroom AI about your business
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  id="landing-ai-question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  maxLength={2000}
                  rows={2}
                  placeholder="Ask about your sales, stock, or products..."
                  className="min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!question.trim()}
                  aria-label="Ask Storeroom AI"
                  className="mb-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange-500 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </form>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-500">
                Try asking
              </span>
              {aiQuestionSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuestion(suggestion)}
                  className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Sign in to get AI insights from your store data.
            </p>
          </div>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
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
