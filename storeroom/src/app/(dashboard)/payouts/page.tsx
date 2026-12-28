"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, CircleDollarSign, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMe } from "@/hooks/Useme";
import apiRequest from "@/lib/api";

type PayoutMethod = "BANK" | "MOBILE_MONEY";
type WithdrawalStatus = "PENDING" | "APPROVED" | "PROCESSING" | "PAID" | "REJECTED";

interface Withdrawal {
  id: string;
  amountPesewas: number;
  status: WithdrawalStatus;
  payoutMethod: PayoutMethod;
  recipientName: string;
  accountNumber: string;
  bankName: string | null;
  mobileNetwork: string | null;
  adminNote: string | null;
  requestedAt: string;
  processedAt: string | null;
}

interface FinanceData {
  summary: {
    grossPaystackSalesPesewas: number;
    reservedWithdrawalPesewas: number;
    availableWithdrawalPesewas: number;
  };
  requests: Withdrawal[];
}

const formatGHS = (pesewas: number) =>
  new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" }).format(pesewas / 100);

const statusStyles: Record<WithdrawalStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  APPROVED: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
  PROCESSING: "bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300",
  PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
};

export default function PayoutsPage() {
  const { me } = useMe();
  const [data, setData] = useState<FinanceData | null>(null);
  const [method, setMethod] = useState<PayoutMethod>("MOBILE_MONEY");
  const [amount, setAmount] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [mobileNetwork, setMobileNetwork] = useState("MTN");
  const [bankName, setBankName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    try {
      const response = await apiRequest("/withdrawals");
      setData(response.data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load payout information");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const handleRefresh = () => void loadData();
    window.addEventListener("storeroom:data-updated", handleRefresh);
    return () => window.removeEventListener("storeroom:data-updated", handleRefresh);
  }, [loadData]);

  const submitRequest = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest("/withdrawals", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          recipientName,
          payoutMethod: method,
          accountNumber,
          ...(method === "BANK" ? { bankName } : { mobileNetwork }),
        }),
      });
      setNotice(response.message ?? "Withdrawal request submitted for admin review.");
      setAmount("");
      setRecipientName("");
      setAccountNumber("");
      setBankName("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit withdrawal request");
    } finally {
      setSubmitting(false);
    }
  };

  if (me?.role !== "OWNER") {
    return <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950">Payout requests are available to organization owners.</p>;
  }

  const summaryCards = data
    ? [
        { label: "Verified Paystack sales", value: data.summary.grossPaystackSalesPesewas, icon: CircleDollarSign },
        { label: "Reserved / paid withdrawals", value: data.summary.reservedWithdrawalPesewas, icon: Clock3 },
        { label: "Available to request", value: data.summary.availableWithdrawalPesewas, icon: ArrowDownToLine },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-orange-600">Paystack settlement requests</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Payouts</h1>
        <p className="mt-1 text-sm text-zinc-500">Request a manual payout from verified card and Mobile Money sales.</p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{notice}</p>}

      <div className="grid gap-3 md:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-3xl border-zinc-200/80 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="flex items-center justify-between p-5">
              <div><p className="text-xs text-zinc-500">{label}</p><p className="mt-2 text-xl font-bold">{formatGHS(value)}</p></div>
              <Icon className="h-5 w-5 text-orange-500" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card className="rounded-3xl border-zinc-200/80 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader><CardTitle className="text-base">Request a withdrawal</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submitRequest} className="space-y-4">
              <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Amount (GHS)
                <Input type="number" min="0.01" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Payout method
                <select value={method} onChange={(event) => setMethod(event.target.value as PayoutMethod)} className="h-10 w-full rounded-lg border border-zinc-300 bg-transparent px-3 text-sm dark:border-zinc-700">
                  <option value="MOBILE_MONEY">Mobile Money</option>
                  <option value="BANK">Bank account</option>
                </select>
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Recipient / account holder name
                <Input required maxLength={120} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} />
              </label>
              {method === "BANK" ? (
                <>
                  <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Bank name
                    <Input required maxLength={100} value={bankName} onChange={(event) => setBankName(event.target.value)} />
                  </label>
                  <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Account number
                    <Input required autoComplete="off" value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} />
                  </label>
                </>
              ) : (
                <>
                  <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Mobile network
                    <select value={mobileNetwork} onChange={(event) => setMobileNetwork(event.target.value)} className="h-10 w-full rounded-lg border border-zinc-300 bg-transparent px-3 text-sm dark:border-zinc-700">
                      <option>MTN</option><option>Telecel</option><option>AT</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Mobile Money number
                    <Input type="tel" required autoComplete="off" value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} placeholder="0241234567 or +233241234567" />
                  </label>
                </>
              )}
              <Button type="submit" disabled={submitting || loading || (data?.summary.availableWithdrawalPesewas ?? 0) <= 0} className="w-full bg-orange-500 text-white hover:bg-orange-600">
                {submitting ? "Submitting..." : "Submit for admin review"}
              </Button>
              <p className="text-xs leading-5 text-zinc-500">Requests under review, approved, processing, and paid are reserved from your available balance. Rejected requests release those funds.</p>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-zinc-200/80 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader><CardTitle className="text-base">Withdrawal history</CardTitle></CardHeader>
          <CardContent>
            {loading ? <p className="py-8 text-center text-sm text-zinc-500">Loading payout data...</p> : !data?.requests.length ? (
              <p className="py-8 text-center text-sm text-zinc-500">No withdrawal requests yet.</p>
            ) : (
              <div className="space-y-3">
                {data.requests.map((request) => (
                  <article key={request.id} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{formatGHS(request.amountPesewas)}</p>
                        <p className="mt-1 text-xs text-zinc-500">{request.payoutMethod === "BANK" ? request.bankName : request.mobileNetwork} · {request.accountNumber}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusStyles[request.status]}`}>{request.status}</span>
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">Requested {new Date(request.requestedAt).toLocaleString()}</p>
                    {request.adminNote && <p className="mt-2 rounded-lg bg-zinc-50 p-2 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">Admin note: {request.adminNote}</p>}
                  </article>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
