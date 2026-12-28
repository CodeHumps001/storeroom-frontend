"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Activity, Building2, Crown, Search, Store, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiRequest from "@/lib/api";

interface PlatformOverview {
  totalStores: number;
  totalBranches: number;
  activeSubscriptions: number;
  trialStores: number;
  expiredSubscriptions: number;
  monthlyRecurringRevenue: number;
  grossSales: number;
  recentSignups: Array<{ id: string; organizationName: string; createdAt: string; plan: string }>;
}

interface StoreRow {
  id: string;
  name: string;
  location: string;
  contact: string;
  owner: { name: string; email: string; avatarUrl: string | null } | null;
  plan: string;
  subscriptionStatus: string;
  trialEnd: string | null;
  subscriptionExpiry: string | null;
  isSuspended: boolean;
  createdAt: string;
  branchCount: number;
  branches: Array<{ id: string; name: string; isActive: boolean }>;
  productCount: number;
  totalSales: number;
}

interface Config {
  proMonthlyPrice: number;
  freeProductLimit: number;
  freeBranchLimit: number;
  freeStaffLimit: number;
  proBranchLimit: number | null;
  proStaffLimit: number;
  trialLengthDays: number;
}

const formatGHS = (amount: number) =>
  new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" }).format(amount);

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function SuperAdminPage() {
  const [overview, setOverview] = useState<PlatformOverview | null>(null);
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [search, setSearch] = useState("");
  const [expandedStore, setExpandedStore] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (searchTerm = "") => {
    try {
      const [overviewResult, storesResult, configResult] = await Promise.all([
        apiRequest("/super-admin/overview"),
        apiRequest(`/super-admin/stores${searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : ""}`),
        apiRequest("/super-admin/config"),
      ]);
      setOverview(overviewResult.data);
      setStores(storesResult.data);
      setConfig(configResult.data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load platform data");
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const storeAction = async (id: string, action: Record<string, unknown>) => {
    setSaving(true);
    try {
      await apiRequest(`/super-admin/stores/${id}`, { method: "PATCH", body: JSON.stringify(action) });
      await loadData(search);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update store");
    } finally {
      setSaving(false);
    }
  };

  const saveConfig = async (event: FormEvent) => {
    event.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      await apiRequest("/super-admin/config", { method: "PATCH", body: JSON.stringify(config) });
      await loadData(search);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save pricing");
    } finally {
      setSaving(false);
    }
  };

  const statCards = overview ? [
    { title: "Stores", value: String(overview.totalStores), icon: Store },
    { title: "Branches", value: String(overview.totalBranches), icon: Building2 },
    { title: "Active PRO", value: String(overview.activeSubscriptions), icon: Crown },
    { title: "Trial / Expired", value: `${overview.trialStores} / ${overview.expiredSubscriptions}`, icon: Activity },
    { title: "MRR", value: formatGHS(overview.monthlyRecurringRevenue), icon: TrendingUp },
    { title: "Gross sales", value: formatGHS(overview.grossSales), icon: TrendingUp },
  ] : [];

  return (
    <div className="space-y-7 pb-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-orange-600">Platform control center</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Super Admin</h1>
        <p className="mt-1 text-sm text-zinc-500">Storeroom platform operations and plan controls.</p>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map(({ title, value, icon: Icon }) => (
          <Card key={title} className="group rounded-3xl border-zinc-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="flex items-center justify-between p-5">
              <div><p className="text-xs uppercase tracking-wide text-zinc-500">{title}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>
              <Icon className="h-5 w-5 text-orange-500 transition-transform duration-200 group-hover:scale-110" />
            </CardContent>
          </Card>
        ))}
      </div>

      {overview?.recentSignups.length ? (
        <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader><CardTitle className="text-base">Recent signups</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {overview.recentSignups.map((signup) => (
              <span key={signup.id} className="rounded-lg bg-zinc-100 px-3 py-2 text-xs dark:bg-zinc-800">
                {signup.organizationName} · {new Date(signup.createdAt).toLocaleDateString()}
              </span>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <CardHeader><CardTitle className="text-base">Stores</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input className="pl-9" placeholder="Search stores or owners" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void loadData(search); }} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50/80 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70">
                <tr>{["Store / Owner", "Location", "Plan", "Branches", "Products", "Sales volume", "Created", "Actions"].map((heading) => <th key={heading} className="px-3 py-2 font-semibold">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.id} className="border-b border-zinc-100 align-top transition-colors hover:bg-orange-50/30 dark:border-zinc-800 dark:hover:bg-zinc-900/60">
                    <td className="px-3 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-orange-100 to-amber-200 text-xs font-extrabold text-orange-800 ring-2 ring-white dark:from-orange-950 dark:to-zinc-800 dark:text-orange-200 dark:ring-zinc-950">
                          {store.owner?.avatarUrl ? (
                            <Image
                              src={store.owner.avatarUrl}
                              alt={`${store.owner.name} profile`}
                              fill
                              sizes="40px"
                              unoptimized
                              className="object-cover"
                            />
                          ) : store.owner ? (
                            getInitials(store.owner.name)
                          ) : (
                            <Store className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{store.name}</p>
                          <p className="truncate text-zinc-500">
                            {store.owner?.name
                              ? `${store.owner.name} · ${store.owner.email}`
                              : store.contact}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">{store.location}</td>
                    <td className="px-3 py-3">{store.plan} · {store.subscriptionStatus}{store.isSuspended ? " · Suspended" : ""}<p className="text-zinc-500">{store.trialEnd ? `Trial to ${new Date(store.trialEnd).toLocaleDateString()}` : ""}</p></td>
                    <td className="px-3 py-3">{store.branchCount}<button onClick={() => setExpandedStore(expandedStore === store.id ? null : store.id)} className="ml-2 text-orange-600">Inspect</button></td>
                    <td className="px-3 py-3">{store.productCount}</td>
                    <td className="px-3 py-3">{formatGHS(store.totalSales)}</td>
                    <td className="px-3 py-3">{new Date(store.createdAt).toLocaleDateString()}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" disabled={saving} onClick={() => void storeAction(store.id, { grantPro: true })}>Grant PRO</Button>
                        <Button size="sm" variant="outline" disabled={saving} onClick={() => void storeAction(store.id, { extendTrialDays: 14 })}>+14 trial days</Button>
                        <Button size="sm" variant="outline" disabled={saving} onClick={() => void storeAction(store.id, { suspended: !store.isSuspended })}>{store.isSuspended ? "Reactivate" : "Suspend"}</Button>
                      </div>
                      {expandedStore === store.id && <div className="mt-2 text-zinc-500">{store.branches.map((branch) => <p key={branch.id}>{branch.name} · {branch.isActive ? "Active" : "Inactive"}</p>)}</div>}
                    </td>
                  </tr>
                ))}
                {!stores.length && <tr><td colSpan={8} className="py-8 text-center text-zinc-500">No stores found.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {config && (
        <Card className="rounded-3xl border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader><CardTitle className="text-base">Dynamic pricing &amp; limits</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={saveConfig} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {([
                ["proMonthlyPrice", "PRO monthly price (GHS)"],
                ["freeProductLimit", "Free products"],
                ["freeBranchLimit", "Free branches"],
                ["freeStaffLimit", "Free user accounts"],
                ["proBranchLimit", "PRO branch limit (blank = unlimited)"],
                ["proStaffLimit", "PRO staff accounts"],
                ["trialLengthDays", "Trial days"],
              ] as const).map(([field, label]) => (
                <label key={field} className="space-y-1 text-xs text-zinc-500">
                  {label}
                  <Input
                    type="number"
                    min="0"
                    value={config[field] ?? ""}
                    onChange={(event) => setConfig((current) => current && ({
                      ...current,
                      [field]: event.target.value === "" && field === "proBranchLimit" ? null : Number(event.target.value),
                    }))}
                  />
                </label>
              ))}
              <Button disabled={saving} className="bg-orange-500 text-white hover:bg-orange-600 sm:col-span-2 lg:col-span-4">Save platform settings</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
