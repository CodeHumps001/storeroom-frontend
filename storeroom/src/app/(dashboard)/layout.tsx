"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, Building2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

import Sidebar from "@/components/shared/sidebar";
import { useMe } from "@/hooks/Useme";
import WhatsAppSupport from "@/components/shared/WhatsAppSupport";
import AiInsightShortcut from "@/components/shared/AiInsightShortcut";
import HelpGuide from "@/components/shared/HelpGuide";
import AuthGuard from "@/components/auth/AuthGuard";
import BranchSwitcher from "@/components/shared/BranchSwitcher";
import NotificationBell from "@/components/shared/NotificationBell";
import RealtimeSync from "@/components/shared/RealtimeSync";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/products": "Products",
  "/categories": "Categories",
  "/sales": "Sales",
  "/reports": "Reports",
  "/insights": "AI Insights",
  "/guide": "Storeroom Guide",
  "/payouts": "Payouts",
  "/staff": "Staff",
  "/settings": "Settings",
  "/coupons": "Coupons",
  "/super-admin": "Platform Admin",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}

// Only renders after AuthGuard has confirmed the login and the role,
// so the old "mounted" / token checks are no longer needed here.
function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isInsights = pathname === "/insights";
  const isGuide = pathname === "/guide";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { me, refetch } = useMe();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    window.addEventListener("storeroom:profile-updated", refetch);
    return () => window.removeEventListener("storeroom:profile-updated", refetch);
  }, [refetch]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const pageTitle = pageTitles[pathname] ?? "Storeroom";

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f6f3] dark:bg-zinc-900">
      <RealtimeSync />
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center gap-3 border-b border-zinc-200/80 bg-white/90 px-3 backdrop-blur-xl md:gap-4 md:px-6 dark:border-zinc-800 dark:bg-zinc-950/90">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="h-9 w-9 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <h2 className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {pageTitle}
          </h2>

          <div className="ml-auto flex items-center gap-3">
            {me && me.role !== "CASHIER" && me.role !== "SUPER_ADMIN" && (
              <Link
                href="/pos"
                className="hidden h-9 items-center gap-2 rounded-full bg-orange-500 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600 sm:inline-flex"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Open POS
              </Link>
            )}
            <BranchSwitcher allowAll />
            <NotificationBell />
            {me && (
              <>
                <div
                  aria-label={`Workspace: ${me.organization.organizationName}`}
                  className="hidden max-w-[220px] items-center gap-2 rounded-2xl border border-orange-100 bg-gradient-to-br from-white to-orange-50/70 p-1.5 shadow-sm lg:flex dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-800"
                >
                  <div className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-white bg-orange-100 text-orange-700 dark:border-zinc-700 dark:bg-orange-950/40 dark:text-orange-300">
                    {me.organization.logoUrl ? (
                      <Image
                        src={me.organization.logoUrl}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 pr-2">
                    <span className="block text-[9px] font-bold uppercase tracking-[.15em] text-orange-600 dark:text-orange-400">
                      Workspace
                    </span>
                    <span
                      title={me.organization.organizationName}
                      className="block max-w-[150px] truncate text-xs font-bold tracking-tight text-zinc-800 dark:text-zinc-100"
                    >
                      {me.organization.organizationName}
                    </span>
                  </div>
                </div>

                <div className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-700 sm:block" />

                <div className="flex items-center gap-2.5">
                  <div className="hidden text-right sm:block">
                    <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                      {me.name}
                    </p>
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      {me.role}
                    </p>
                  </div>
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-500 text-xs font-bold text-white">
                    {me.avatarUrl ? (
                      <Image
                        src={me.avatarUrl}
                        alt={`${me.name} profile`}
                        fill
                        sizes="32px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      getInitials(me.name)
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main
          className={
            isInsights || isGuide
              ? "flex-1 min-h-0 overflow-hidden p-0"
              : "flex-1 overflow-y-auto p-4 md:p-6 lg:p-7"
          }
        >
          {children}
        </main>
      </div>

      {!isInsights && !isGuide && (
        <>
          <WhatsAppSupport />
          <AiInsightShortcut />
          <HelpGuide />
        </>
      )}
    </div>
  );
}