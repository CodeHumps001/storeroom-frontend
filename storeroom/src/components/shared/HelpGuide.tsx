"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function HelpGuide() {
  return (
    <Link
      href="/guide"
      title="Storeroom Guide"
      aria-label="Open Storeroom Guide"
      className="fixed bottom-[10.5rem] right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-lg transition hover:scale-105 hover:bg-zinc-800 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white sm:right-6"
    >
      <BookOpen className="h-5 w-5" />
    </Link>
  );
}
