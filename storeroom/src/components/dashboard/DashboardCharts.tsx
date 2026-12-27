"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export interface DashboardAnalytics {
  trend: Array<{ date: string; revenue: number; profit: number }>;
  paymentMethods: Record<string, number>;
  topProducts: Array<{ productId: string; productName: string; units: number; revenue: number }>;
  stockHealth: { inStock: number; lowStock: number; outOfStock: number };
  branchComparison: Array<{ branchId: string; branchName: string; revenue: number }>;
}

const formatGHS = (amount: number) =>
  new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" }).format(amount);

export default function DashboardCharts({
  data,
  days,
  onDaysChange,
  error,
}: {
  data: DashboardAnalytics | null;
  days: 7 | 30 | 90;
  onDaysChange: (days: 7 | 30 | 90) => void;
  error: string | null;
}) {
  const maxTrend = Math.max(1, ...(data?.trend.map((point) => point.revenue) ?? []));
  const trendPoints = (key: "revenue" | "profit") =>
    (data?.trend ?? []).map((point, index) => {
      const x = data!.trend.length <= 1 ? 300 : (index / (data!.trend.length - 1)) * 580 + 10;
      const y = 160 - (point[key] / maxTrend) * 140;
      return `${x},${y}`;
    }).join(" ");
  const methods = data?.paymentMethods ?? {};
  const paymentTotal = Object.values(methods).reduce((sum, value) => sum + value, 0);
  const slices = [
    { key: "CASH", label: "Cash", color: "#f97316" },
    { key: "MOBILE_MONEY", label: "Mobile Money", color: "#10b981" },
    { key: "CARD", label: "Card", color: "#3b82f6" },
    { key: "CREDIT", label: "Credit", color: "#a1a1aa" },
  ];
  let accumulated = 0;
  const donut = slices.map((slice) => {
    const start = accumulated;
    accumulated += paymentTotal ? (methods[slice.key] ?? 0) / paymentTotal * 100 : 0;
    return `${slice.color} ${start}% ${accumulated}%`;
  }).join(", ");
  const maxUnits = Math.max(1, ...(data?.topProducts.map((item) => item.units) ?? []));
  const stock = data?.stockHealth ?? { inStock: 0, lowStock: 0, outOfStock: 0 };
  const stockTotal = stock.inStock + stock.lowStock + stock.outOfStock;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Store performance</h2>
          <p className="text-xs text-zinc-500">Branch-aware sales and inventory analytics</p>
        </div>
        <div className="flex gap-1 rounded-full border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
          {([7, 30, 90] as const).map((range) => (
            <Button
              key={range}
              size="sm"
              variant={days === range ? "default" : "ghost"}
              onClick={() => onDaysChange(range)}
              className={days === range ? "bg-orange-500 text-white hover:bg-orange-600" : "h-7 px-2 text-xs"}
            >
              {range}D
            </Button>
          ))}
        </div>
      </div>
      {error ? (
        <Card className="border-amber-200 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/10">
          <CardContent className="p-5 text-sm text-amber-800 dark:text-amber-200">{error}</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <CardHeader><CardTitle className="text-base">Revenue &amp; profit trend</CardTitle></CardHeader>
            <CardContent>
              {data?.trend.some((point) => point.revenue > 0) ? (
                <>
                  <svg viewBox="0 0 600 180" role="img" aria-label="Revenue and profit trend" className="h-48 w-full overflow-visible">
                    {[30, 75, 120, 165].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#e4e4e7" strokeDasharray="4 5" />)}
                    <polyline points={trendPoints("revenue")} fill="none" stroke="#f97316" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                    <polyline points={trendPoints("profit")} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                  <div className="flex gap-4 text-xs text-zinc-500">
                    <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-orange-500" />Revenue</span>
                    <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-500" />Profit</span>
                  </div>
                </>
              ) : <p className="py-16 text-center text-sm text-zinc-500">No sales data for this period yet.</p>}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <CardHeader><CardTitle className="text-base">Sales by payment method</CardTitle></CardHeader>
            <CardContent className="flex min-h-60 flex-wrap items-center justify-center gap-8">
              {paymentTotal ? (
                <>
                  <div className="grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(${donut})` }}>
                    <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-center text-xs font-semibold dark:bg-zinc-950">{formatGHS(paymentTotal)}</div>
                  </div>
                  <div className="space-y-2">
                    {slices.map((slice) => (
                      <p key={slice.key} className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                        <i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                        {slice.label}: {formatGHS(methods[slice.key] ?? 0)}
                      </p>
                    ))}
                  </div>
                </>
              ) : <p className="text-sm text-zinc-500">No payment data yet.</p>}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <CardHeader><CardTitle className="text-base">Top-selling products</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {(data?.topProducts ?? []).length ? data!.topProducts.map((product) => (
                <div key={product.productId}>
                  <div className="mb-1 flex justify-between gap-3 text-xs">
                    <span className="truncate font-medium">{product.productName}</span>
                    <span className="shrink-0 text-zinc-500">{product.units} units · {formatGHS(product.revenue)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="h-2 rounded-full bg-orange-500" style={{ width: `${Math.max(4, product.units / maxUnits * 100)}%` }} />
                  </div>
                </div>
              )) : <p className="py-10 text-center text-sm text-zinc-500">Top products will appear after your first sale.</p>}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <CardHeader><CardTitle className="text-base">Stock health</CardTitle></CardHeader>
            <CardContent>
              {stockTotal ? (
                <>
                  <div className="flex h-4 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="bg-emerald-500" style={{ width: `${stock.inStock / stockTotal * 100}%` }} />
                    <div className="bg-amber-400" style={{ width: `${stock.lowStock / stockTotal * 100}%` }} />
                    <div className="bg-red-500" style={{ width: `${stock.outOfStock / stockTotal * 100}%` }} />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <p className="text-emerald-600">{stock.inStock} In stock</p>
                    <p className="text-amber-600">{stock.lowStock} Low stock</p>
                    <p className="text-red-600">{stock.outOfStock} Out of stock</p>
                  </div>
                </>
              ) : <p className="py-10 text-center text-sm text-zinc-500">No stock data for this branch yet.</p>}
              {!!data?.branchComparison.length && (
                <div className="mt-5 space-y-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <p className="text-xs font-semibold">Sales by branch</p>
                  {data.branchComparison.map((branch) => (
                    <div key={branch.branchId} className="flex justify-between text-xs text-zinc-500">
                      <span>{branch.branchName}</span><span>{formatGHS(branch.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
}
