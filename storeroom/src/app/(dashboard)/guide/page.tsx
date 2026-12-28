"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2 } from "lucide-react";
import { useMe } from "@/hooks/Useme";

const guideSections = [
  {
    title: "Getting started and account approval",
    summary: "Sign in after your organization has been approved.",
    steps: [
      "New organizations are reviewed by a Storeroom admin before dashboard access is enabled.",
      "After approval, an SMS is sent to the Ghanaian contact number entered during registration.",
      "Sign in with the owner email and password used to register. Invite staff after you can access the dashboard.",
    ],
  },
  {
    title: "Dashboard and branch views",
    summary: "Use the dashboard to check current business activity.",
    steps: [
      "Review sales, stock, and other summary cards at the start of your shift.",
      "Use the branch switcher in the top bar to focus on one shop or the branches your account can access.",
      "If a number looks unexpected, confirm the date range and selected branch before comparing it with reports.",
    ],
  },
  {
    title: "Categories, products, and barcodes",
    summary: "Set up your catalog before selling.",
    steps: [
      "Create categories to group related items, then add products with their name, cost, selling price, and stock quantity.",
      "A manufacturer UPC, EAN, or GTIN barcode is optional. Leave it blank for products without one.",
      "Search the Products screen to find and edit an item's details or stock. Keep names and prices current so POS receipts are accurate.",
    ],
  },
  {
    title: "Scanning products",
    summary: "Use a scanner as a fast keyboard input.",
    steps: [
      "Connect a USB or Bluetooth scanner that types the barcode and sends Enter.",
      "Click the barcode scan field before scanning. The app looks up the matching product; the barcode stays optional for manual products.",
      "If a scan is not found, check the digits and product barcode. You can create a product using the scanned code from the not-found prompt.",
    ],
  },
  {
    title: "POS checkout and payments",
    summary: "Build a cart and record the payment at the counter.",
    steps: [
      "Open POS, scan or search for each product, and adjust quantities before checkout.",
      "Choose cash, card, or Mobile Money as appropriate. Card and Mobile Money transactions require Paystack confirmation before the sale is recorded.",
      "Credit or partial-payment sales require a customer and Pro access. Confirm the amount received and balance due before completing checkout.",
      "After a successful sale, stock is updated and the sale can be reviewed from Sales.",
    ],
  },
  {
    title: "Sales history and reports",
    summary: "Review completed transactions and business trends.",
    steps: [
      "Open Sales to search recent transactions and inspect individual sale details or receipts.",
      "Use Reports to compare activity over a date range and branch scope.",
      "For Paystack sales, the Super Admin platform view reports verified card and Mobile Money sales separately from other sales.",
    ],
  },
  {
    title: "Customer credit",
    summary: "Track balances created by credit and partial sales.",
    steps: [
      "Credit checkout needs a customer name and is a Pro feature.",
      "Open Credits to review outstanding customer balances and record repayments against the correct account.",
      "Check the remaining balance after each repayment; paid-off accounts should no longer have an outstanding amount.",
    ],
  },
  {
    title: "Branches and staff",
    summary: "Give people access to the right parts of your operation.",
    steps: [
      "Owners manage branches from Settings and can use the branch switcher to review locations.",
      "Invite team members from Staff and assign an appropriate role and branch access.",
      "Cashiers are limited to POS and scan workflows; owners and branch managers have broader dashboard access.",
    ],
  },
  {
    title: "Coupons and discounts",
    summary: "Manage promotional codes from Coupons.",
    steps: [
      "Create and configure coupons before checkout, including the applicable discount and validity rules.",
      "Apply an eligible coupon in POS and verify the adjusted total before taking payment.",
      "Review the sale record if you need to confirm which promotion was applied.",
    ],
  },
  {
    title: "Notifications and system alerts",
    summary: "Keep track of important changes.",
    steps: [
      "Open the bell in the dashboard or POS top bar to read in-app notifications.",
      "Use the notification controls to enable browser system notifications on this device. Allow the browser permission when prompted.",
      "Payout request and payout status changes appear as notifications for the relevant platform admins or organization owner.",
    ],
  },
  {
    title: "Storeroom AI Insights",
    summary: "Ask business questions using organization-scoped data.",
    steps: [
      "AI Insights is available to Pro organizations only.",
      "Ask a focused question about sales, products, inventory, or customer credit and include a useful time period when relevant.",
      "The answer is based on the business information the signed-in user is authorized to access. Use Reports to verify figures before making financial decisions.",
    ],
  },
  {
    title: "Payout requests",
    summary: "Request a manual payout and follow its status.",
    steps: [
      "Owners open Payouts to see gross verified Paystack sales, amounts already reserved, and the balance available to request.",
      "Enter the amount and bank or Mobile Money destination for each request. Check the recipient name and account number carefully before submitting.",
      "Storeroom admins review and process payout requests manually. Pending, approved, processing, and paid requests remain reserved; rejected requests release the reserve.",
      "The owner who requested a payout receives an in-app notification when an admin changes its status. Enable system notifications to receive browser push alerts when supported.",
    ],
  },
  {
    title: "Organization settings and subscription",
    summary: "Keep your workspace details and plan current.",
    steps: [
      "Open Settings to update organization contact details, branding, branch configuration, and theme preferences.",
      "Review the plan and subscription information there. Pro enables features such as AI Insights and credit checkout.",
      "Use a Ghanaian phone number with or without the leading zero or +233 country code when updating the organization contact.",
    ],
  },
];

export default function StoreroomGuidePage() {
  const { me } = useMe();
  const backHref = me?.role === "SUPER_ADMIN"
    ? "/super-admin"
    : me?.role === "CASHIER"
      ? "/pos"
      : "/dashboard";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#f7f6f3] dark:bg-zinc-900">
      <header className="flex shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950 sm:px-7">
        <Link
          href={backHref}
          aria-label="Back to Storeroom"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Storeroom Guide</h1>
          <p className="text-xs text-zinc-500">Practical help for managing your store and account.</p>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-7 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <section className="rounded-3xl bg-zinc-950 p-6 text-white sm:p-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-orange-300">
              <CheckCircle2 className="h-4 w-4" />
              Store operations, explained
            </p>
            <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl">Find the steps for the task you want to do.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-300">
              Open a topic below for step-by-step guidance. Access to some features depends on your role, branch permissions, and subscription plan.
            </p>
          </section>

          <div className="mt-5 space-y-3">
            {guideSections.map((section, index) => (
              <details
                key={section.title}
                open={index === 0}
                className="group rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-4 sm:px-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-xs font-extrabold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-zinc-900 dark:text-zinc-100">{section.title}</span>
                    <span className="mt-0.5 block text-xs text-zinc-500">{section.summary}</span>
                  </span>
                  <span aria-hidden="true" className="text-xl text-orange-500 transition-transform group-open:rotate-45">+</span>
                </summary>
                <ol className="space-y-3 border-t border-zinc-100 px-5 py-4 pl-[4.25rem] text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400 sm:pl-[4.75rem]">
                  {section.steps.map((step) => <li key={step} className="list-decimal pl-1">{step}</li>)}
                </ol>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-zinc-500">Need more help? Contact Storeroom support from your organization account.</p>
        </div>
      </main>
    </div>
  );
}
