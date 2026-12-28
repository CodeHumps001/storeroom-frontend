import Image from "next/image";
import Link from "next/link";
import { InstallAppButton } from "@/components/shared/InstallPrompt";

export default function MarketingFooter() {
  return (
    <footer className="bg-[#1e1b18] px-4 py-12 text-white sm:px-7">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="relative h-9 w-9 overflow-hidden rounded-xl">
              <Image src="/logo.jpeg" alt="" fill sizes="36px" className="object-cover" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Store<span className="text-orange-400">room</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
            Inventory and POS built for the people behind Ghana&apos;s counters.
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Platform</p>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how-it-works" className="hover:text-white">How it works</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Industries</p>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <a href="#industries" className="hover:text-white">Retail &amp; supermarkets</a>
            <a href="#industries" className="hover:text-white">Pharmacies</a>
            <a href="#industries" className="hover:text-white">Wholesale &amp; hardware</a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Get started</p>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <Link href="/register" className="hover:text-white">Start a free trial</Link>
            <Link href="/login" className="hover:text-white">Sign in</Link>
            <a href="#faq" className="hover:text-white">Frequently asked questions</a>
          </div>
          <InstallAppButton
            label="Install Storeroom"
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/15 disabled:cursor-default disabled:opacity-70"
          />
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/40 sm:flex-row">
        <span>© {new Date().getFullYear()} Storeroom. Built for modern Ghanaian retail &amp; wholesale.</span>
        <span>Secure cloud access · GHS pricing</span>
      </div>
    </footer>
  );
}
