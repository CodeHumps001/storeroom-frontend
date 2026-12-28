"use client";

import { useState } from "react";
import { BookOpen, X } from "lucide-react";

const guideSections = [
  {
    title: "Dashboard and branches",
    body: "The dashboard summarizes your store activity. Use the branch switcher to view a location or the branches you can access. Owners can add locations and manage branch access from Settings.",
  },
  {
    title: "Products, categories, and barcodes",
    body: "Create categories first if you want to organize your catalog. Add products with name, price, and stock details; manufacturer UPC/EAN barcodes are optional. A USB or Bluetooth scanner can enter the barcode in the scan field. Search products to edit their details and quantities.",
  },
  {
    title: "Checkout and sales",
    body: "Open POS, scan or search for products, and adjust item quantities before checkout. Complete the sale with cash, Mobile Money, card, or credit when your plan allows it. Successful sales update stock and appear in Sales; open a sale there to review its details or receipt.",
  },
  {
    title: "Credit, reports, and promotions",
    body: "Credit sales require a customer and are available on Pro. Open Credits to review balances and record repayments. Reports summarize sales and inventory for the selected date range and branch scope. Coupons are managed from Coupons.",
  },
  {
    title: "Staff and organization settings",
    body: "Owners invite staff and manage access from Staff. Settings lets owners update organization contact details, branding, branch configuration, and subscription information. Keep the contact number current for important account messages.",
  },
  {
    title: "Notifications and AI Insights",
    body: "The notification bell shows alerts such as low stock, sales, credit, and subscription updates. AI Insights is available only to Pro organizations and answers questions using your permitted business data.",
  },
  {
    title: "Payouts",
    body: "Organization owners can open Payouts to see verified Paystack card and Mobile Money sales, reserved withdrawals, and the balance available to request. Submit bank or Mobile Money details for each request. Storeroom admins review and process requests manually; pending, approved, processing, and paid requests remain reserved.",
  },
  {
    title: "New organization approval",
    body: "After registration, a new organization must be reviewed by a Storeroom admin. You cannot sign in until approval. We send an SMS to the registered Ghana number when access is approved.",
  },
];

export default function HelpGuide() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <section
          aria-label="Storeroom user guide"
          className="fixed bottom-[10.5rem] right-4 z-[70] flex max-h-[min(78vh,680px)] w-[min(92vw,420px)] flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-950 sm:right-6"
        >
          <header className="flex items-start justify-between gap-4 bg-zinc-950 px-5 py-4 text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-orange-300">Storeroom guide</p>
              <h2 className="mt-1 text-lg font-bold">Learn your way around</h2>
              <p className="mt-1 text-xs text-zinc-300">Quick help for everyday store tasks.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close guide"
              className="rounded-lg p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </header>
          <div className="space-y-2 overflow-y-auto p-3">
            {guideSections.map((section) => (
              <details key={section.title} className="group rounded-2xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <summary className="cursor-pointer list-none text-sm font-semibold text-zinc-800 marker:hidden dark:text-zinc-100">
                  <span className="flex items-center justify-between gap-3">
                    {section.title}
                    <span className="text-orange-500 transition-transform group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{section.body}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Close Storeroom guide" : "Open Storeroom guide"}
        title="Storeroom guide"
        className="fixed bottom-[10.5rem] right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-lg transition hover:scale-105 hover:bg-zinc-800 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white sm:right-6"
      >
        {open ? <X className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
      </button>
    </>
  );
}
