"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Bot,
  LoaderCircle,
  Package,
  Send,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { deleteToken } from "@/lib/auth";
import { useMe } from "@/hooks/Useme";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3000/api/v1"
    : "");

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

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  context?: BusinessContext;
  sources?: InsightSource[];
}

const suggestedQuestions = [
  "How do my sales compare to the previous 30 days?",
  "Which products are my top sellers over the last 30 days?",
  "Which low-stock items should I restock first?",
  "How much customer credit is still unpaid?",
];

function formatMoney(value: number, currency = "GHS") {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency,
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

function AiAvatar({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 via-orange-500 to-rose-500 text-white shadow-sm shadow-orange-500/25 ${
        compact ? "h-8 w-8" : "h-10 w-10"
      } ${className}`}
    >
      <Bot className={compact ? "h-4 w-4" : "h-5 w-5"} />
      {!compact && (
        <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-white text-orange-500 shadow-sm">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      )}
    </span>
  );
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={index}
          className="font-semibold text-zinc-950 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-2 text-sm leading-6">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) return null;

        // Render bullet lines (•, -, or *)
        if (/^(?:•|-|\*)\s+/.test(line)) {
          const content = line.replace(/^(?:•|-|\*)\s+/, "");
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span className="flex-1">{renderInlineBold(content)}</span>
            </div>
          );
        }

        // Render headings (### or ##) as bold section labels
        if (/^#{1,3}\s+/.test(line)) {
          const headingText = line.replace(/^#{1,3}\s+/, "");
          return (
            <p
              key={index}
              className="pt-1 font-bold text-zinc-900 dark:text-white"
            >
              {renderInlineBold(headingText)}
            </p>
          );
        }

        return <p key={index}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

function InsightsPageContent() {
  const { me } = useMe();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState(
    () => searchParams.get("question")?.slice(0, 2000) ?? "",
  );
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

    const userMsgId = Date.now();
    const assistantMsgId = userMsgId + 1;

    setQuestion("");
    setError(null);
    setSending(true);
    setMessages((current) => [
      ...current,
      { id: userMsgId, role: "user", text: cleanQuestion },
      { id: assistantMsgId, role: "assistant", text: "" },
    ]);

    try {
      if (!API_URL) {
        throw new Error(
          "The backend URL is not configured. Set NEXT_PUBLIC_API_URL to your API's /api/v1 address.",
        );
      }

      const token = localStorage.getItem("token");
      const activeBranchId = localStorage.getItem("activeBranchId");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      if (activeBranchId) {
        headers["X-Branch-Id"] = activeBranchId;
      }

      const response = await fetch(`${API_URL}/insights/ask`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          question: cleanQuestion,
          history: messages.slice(-10).map(({ role, text }) => ({
            role,
            content: text,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        const errBody = await response.json().catch(() => ({}));
        if (response.status === 401 && token) {
          deleteToken();
          if (!window.location.pathname.startsWith("/login")) {
            const here = window.location.pathname + window.location.search;
            window.location.href = `/login?next=${encodeURIComponent(here)}`;
          }
        }
        throw new Error(
          errBody.message ||
            "Unable to get a response right now. Please try again.",
        );
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          const line = rawEvent.trim();
          if (!line.startsWith("data: ")) continue;

          const payload = JSON.parse(line.slice(6));

          if (payload.type === "context") {
            setMessages((current) =>
              current.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, context: payload.businessContext }
                  : msg,
              ),
            );
          } else if (payload.type === "chunk" && payload.text) {
            setMessages((current) =>
              current.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, text: msg.text + payload.text }
                  : msg,
              ),
            );
          } else if (payload.type === "meta" && payload.sources) {
            setMessages((current) =>
              current.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, sources: payload.sources }
                  : msg,
              ),
            );
          } else if (payload.type === "error") {
            throw new Error(payload.message || "AI response failed.");
          }
        }
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to get a response right now. Please try again.",
      );
      setMessages((current) =>
        current.filter((msg) => !(msg.id === assistantMsgId && !msg.text)),
      );
    } finally {
      setSending(false);
    }
  }

  if (!me) {
    return (
      <div className="grid h-full place-items-center text-sm text-zinc-500">
        Checking your account access...
      </div>
    );
  }
  if (me.entitlements?.effectivePlan !== "PRO") {
    return (
      <div className="grid h-full place-items-center bg-white p-6 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <div className="max-w-md rounded-3xl border border-zinc-200 p-7 text-center shadow-sm dark:border-zinc-800">
          <Sparkles className="mx-auto h-8 w-8 text-orange-500" />
          <h1 className="mt-4 text-xl font-bold">
            Unlock AI Insights with Pro
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Upgrade to the Pro plan to get instant answers about your sales,
            inventory levels, and customer credit.
          </p>
          <Link
            href="/settings"
            className="mt-5 inline-flex h-10 items-center rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Upgrade to Pro
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="flex min-h-16 shrink-0 items-center gap-3 border-b border-zinc-200 px-3 dark:border-zinc-800 sm:px-5">
        <Link
          href="/dashboard"
          aria-label="Back to dashboard"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <AiAvatar />
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold">Storeroom AI</h1>
          <p className="text-xs text-zinc-500">Live business assistant</p>
        </div>
      </header>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          ref={scrollContainer}
          className="flex-1 space-y-5 overflow-y-auto px-3 py-5 sm:px-5 md:px-8"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center py-6">
              <div className="mb-5 flex items-start gap-3">
                <AiAvatar />
                <div>
                  <p className="font-bold text-zinc-900 dark:text-zinc-100">
                    Hi{" "}
                    <span
                      className="storeroom-ai-wave inline-block"
                      role="img"
                      aria-label="waving hand"
                    >
                      👋
                    </span>
                    ! How can I help with your store today?
                  </p>
                  <p className="mt-1 text-sm leading-5 text-zinc-500">
                    Ask anything about your recent sales, top-selling products,
                    low stock, or unpaid customer credit.
                  </p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 sm:pl-[52px]">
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

          {messages.map((message) => {
            if (
              message.role === "assistant" &&
              !message.text &&
              !message.context
            ) {
              return null;
            }
            return (
              <article
                key={message.id}
                className={`mx-auto flex w-full max-w-3xl gap-2.5 sm:gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <AiAvatar compact className="mt-1 rounded-xl" />
                )}
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-3 sm:max-w-[82%] sm:px-4 ${
                    message.role === "user"
                      ? "rounded-br-md bg-orange-500 text-white"
                      : "rounded-bl-md border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  {message.text &&
                    (message.role === "assistant" ? (
                      <FormattedMessage text={message.text} />
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-6">
                        {message.text}
                      </p>
                    ))}

                  {message.context && (
                    <div
                      className={`${
                        message.text
                          ? "mt-4 border-t border-zinc-200/80 pt-3 dark:border-zinc-700"
                          : ""
                      }`}
                    >
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Summary ·{" "}
                        {formatDate(
                          message.context.dateRange.currentPeriodStart,
                        )}{" "}
                        – {formatDate(message.context.dateRange.periodEnd)} ·{" "}
                        {message.context.branchScope.branchNames.join(", ")}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <TrendingUp className="h-3.5 w-3.5" />
                            Revenue
                          </div>
                          <p className="mt-1 text-sm font-bold">
                            {formatMoney(
                              message.context.sales.currentPeriod.revenue,
                              message.context.currency,
                            )}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <Package className="h-3.5 w-3.5" />
                            Needs restock
                          </div>
                          <p className="mt-1 text-sm font-bold">
                            {message.context.inventory.lowOrOutOfStockCount}{" "}
                            {message.context.inventory.lowOrOutOfStockCount ===
                            1
                              ? "item"
                              : "items"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white p-3 dark:bg-zinc-950">
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <Wallet className="h-3.5 w-3.5" />
                            Unpaid credit
                          </div>
                          <p className="mt-1 text-sm font-bold">
                            {formatMoney(
                              message.context.credit.outstandingBalance,
                              message.context.currency,
                            )}
                          </p>
                        </div>
                      </div>
                      {!!message.sources?.length && (
                        <p className="mt-2 text-[10px] text-zinc-500">
                          Sources:{" "}
                          {message.sources
                            .map((source) => source.title)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
          {sending && (
            <div className="mx-auto flex w-full max-w-3xl items-center gap-3 text-sm text-zinc-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-orange-500" />
              Analyzing your store data…
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-zinc-200 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 dark:border-zinc-800">
          <div className="mx-auto max-w-3xl">
            {error && (
              <p className="mb-2 px-2 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <form onSubmit={askQuestion} className="flex items-end gap-2">
              <label className="sr-only" htmlFor="business-question">
                Ask about your store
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
                placeholder="Ask about sales, stock, or customer credit…"
                className="min-h-12 flex-1 resize-none rounded-3xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:ring-orange-950"
              />
              <button
                type="submit"
                disabled={sending || !question.trim()}
                aria-label="Send question"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-orange-500 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {sending ? (
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>
            </form>
            <p className="mt-2 px-2 text-center text-[10px] text-zinc-400">
              Answers are based on your live Storeroom records. Double-check key
              figures in your reports before making major decisions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function InsightsPage() {
  return (
    <Suspense fallback={null}>
      <InsightsPageContent />
    </Suspense>
  );
}
