"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useMe } from "@/hooks/Useme";

export default function AiInsightShortcut() {
  const { me } = useMe();
  if (me?.entitlements?.effectivePlan !== "PRO") return null;

  return (
    <Link
      href="/insights"
      title="Open Storeroom AI"
      aria-label="Open Storeroom AI"
      className="fixed bottom-24 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg transition-all hover:scale-110 hover:bg-orange-600 active:scale-95"
    >
      <Sparkles className="h-6 w-6" />
    </Link>
  );
}
