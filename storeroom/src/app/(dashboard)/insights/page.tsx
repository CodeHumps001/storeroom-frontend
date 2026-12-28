"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  Bot,
  LoaderCircle,
  Package,
  Send,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import apiRequest from "@/lib/api";

interface BusinessContext {
  currency: string;
  dateRange: {
    currentPeriodStart: string;
    periodEnd: string;
    previousPeriodStart: string;
    comparison: string;
  };
  branchScope: {
    branchCount: number;
    branchNames: string[];
    includesAllAccessibleBranches: boolean;
  };
  sales: {
    currentPeriod: { saleCount: number; revenue: number };
    previousPeriod: { saleCount: number; revenue: number };
    revenueChangePercent: number | null;
    topProducts: Array<{
      productName: string;
      unitsSold: number;
    }>;
  };
  inventory: {
    trackedProductBranchCount: number;
    lowOrOutOfStockCount: number;
    lowOrOutOfStockProducts: Array<{
      productName: string;
      branchName: string;
      quantity: number;
      lowStockThreshold: number;
    }>;
  };
  credit: {
    unpaidAccountCount: number;
    outstandingBalance: number;
  };
}

interface InsightSource {
  document_id: string;
  title: string;
  chunk_index: number;
  similarity: number;
}

interface InsightResponse {
  status: string;
  data: {
    answer: string;
    sources: InsightSource[];
    businessContext: BusinessContext;
  };
}

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  context?: BusinessContext;
  sources?: InsightSource[];
}

const suggestedQuestions = [
  "How are sales doing compared with the previous 30 days?",
  "Which products sold the most in the last 30 days?",
  "What stock should I reorder first?",
  "How much credit is still outstanding?",
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function InsightsPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainer.current?.scrollTo({
      top: scrollContainer.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending]);

  useEffect(() => {
    const handleBranchChange = () => setMessages([]);
    window.addEventListener("storeroom:branch-change", handleBranchChange);
    return () =>
      window.removeEventListener("storeroom:branch-change", handleBranchChange);
  }, []);

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanQuestion = question.trim();
    if (!cleanQuestion || sending) return;

    setQuestion("");
    setError(null);
    setSending(true);
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: cleanQuestion },
    ]);

    try {
      const response = (await apiRequest("/insights/ask", {
        method: "POST",
        body: JSON.stringify({
          question: cleanQuestion,
          history: messages.slice(-10).map(({ role, text }) => ({
            role,
            content: text,
          })),
        }),
      })) as InsightResponse;

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: response.data.answer,
          context: response.data.businessContext,
          sources: response.data.sources,
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not get business insights.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-5xl flex-col gap-5">
      <section className="rounded-3xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-700 p-6 text-white shadow-lg shadow-orange-900/10 md:p-8">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-100">
              Storeroom AI
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
              Your business, in plain language.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-orange-50">
              Ask about sales, products, stock, and credit. Answers use a
              verified snapshot for the branch selected above and the latest
              30-day period.
            </p>
          </div>
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div
          ref={scrollContainer}
          className="flex-1 space-y-5 overflow-y-auto p-4 md:p-6"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center">
              <div className="mb-5 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-zinc-100">
                    Ask your first question
                  </p>
                  <p className="text-xs text-zinc-500">
                    Sales and inventory numbers come from Storeroom, not model
                    guesses.
                  </p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {suggestedQuestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuestion(suggestion)}
                    className="rounded-2xl border border-zinc-200 p-3 text-left text-sm font-medium text-zinc-700 transition hover:border-orange-300 hover:bg-orange-50/60 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-orange-900 dark:hover:bg-orange-950/20"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <article
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 md:max-w-[82%] ${
                  message.role === "user"
                    ? "bg-orange-500 text-white"
                    : "border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-6">
                  {message.text}
                </p>
                {message.context && (
                  <div className="mt-4 border-t border-zinc-200/80 pt-3 dark:border-zinc-700">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      Verified data · {formatDate(message.context.dateRange.currentPeriodStart)} –{" "}
                      {formatDate(message.context.dateRange.periodEnd)} ·{" "}
                      {message.context.branchScope.branchNames.join(", ")}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                          <TrendingUp className="h-3.5 w-3.5" />
                          Sales
                        </div>
                        <p className="mt-1 text-sm font-bold">
                          {formatMoney(message.context.sales.currentPeriod.revenue)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                          <Package className="h-3.5 w-3.5" />
                          Low / out of stock
                        </div>
                        <p className="mt-1 text-sm font-bold">
                          {message.context.inventory.lowOrOutOfStockCount} items
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                          <Wallet className="h-3.5 w-3.5" />
                          Credit outstanding
                        </div>
                        <p className="mt-1 text-sm font-bold">
                          {formatMoney(message.context.credit.outstandingBalance)}
                        </p>
                      </div>
                    </div>
                    {!!message.sources?.length && (
                      <p className="mt-2 text-[10px] text-zinc-500">
                        Reference notes:{" "}
                        {message.sources.map((source) => source.title).join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
          {sending && (
            <div className="flex items-center gap-3 text-sm text-zinc-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-orange-500" />
              Checking your business data and preparing an answer…
            </div>
          )}
        </div>

        <div className="border-t border-zinc-200 p-3 md:p-4 dark:border-zinc-800">
          {error && (
            <p className="mb-2 px-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <form onSubmit={askQuestion} className="flex items-end gap-2">
            <label className="sr-only" htmlFor="business-question">
              Ask about your business
            </label>
            <textarea
              id="business-question"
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
              placeholder="Ask a question about your business…"
              className="min-h-12 flex-1 resize-none rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:ring-orange-950"
            />
            <button
              type="submit"
              disabled={sending || !question.trim()}
              aria-label="Send question"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-orange-500 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {sending ? (
                <LoaderCircle className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </form>
          <p className="mt-2 px-2 text-[10px] text-zinc-400">
            AI can summarize the available data; verify important business
            decisions against your reports.
          </p>
        </div>
      </section>
    </div>
  );
}
