"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Can I start without a card?",
    answer: "Yes. Create your store and explore the trial without entering card details.",
  },
  {
    question: "Will it work with my barcode scanner?",
    answer: "Yes. USB and Bluetooth scanners that type a barcode and press Enter work with the POS. You can also scan with a phone camera.",
  },
  {
    question: "Can I track more than one shop?",
    answer: "Yes. Pro supports multiple branches with one shared catalogue and separate stock counts for each location.",
  },
  {
    question: "Can I record Mobile Money and credit sales?",
    answer: "Yes. Checkout supports Cash, Mobile Money, Card, Credit, and Split payments, with references and balances recorded against the sale.",
  },
];

export default function FaqSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-white px-4 py-20 sm:px-7 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.75fr_1.25fr]">
        <div data-scroll-reveal>
          <span className="text-xs font-bold uppercase tracking-[.18em] text-orange-600">Good to know</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] text-slate-950 sm:text-4xl">
            Questions, answered.
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Need a hand choosing a plan or setting up your shop? Compare the options and start when you&apos;re ready.
          </p>
          <Link href="#pricing" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-orange-700">
            Compare plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div data-scroll-reveal style={{ transitionDelay: "100ms" }} className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map(({ question, answer }, index) => (
            <div key={question} className="py-1">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-bold text-slate-900"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
              >
                {question}
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${openFaq === index ? "rotate-180" : ""}`} />
              </button>
              {openFaq === index && (
                <p className="max-w-2xl pb-5 pr-8 text-sm leading-6 text-slate-600">{answer}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
