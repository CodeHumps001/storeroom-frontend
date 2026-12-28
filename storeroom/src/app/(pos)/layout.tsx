"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import HelpGuide from "@/components/shared/HelpGuide";

export default function PosLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="h-screen w-screen overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {children}
      </div>
      <HelpGuide />
    </AuthGuard>
  );
}