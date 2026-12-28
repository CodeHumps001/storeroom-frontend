"use client";

import { useEffect, useState } from "react";
import BenefitsSection from "@/components/marketing/BenefitsSection";
import ClosingCtaSection from "@/components/marketing/ClosingCtaSection";
import FaqSection from "@/components/marketing/FaqSection";
import FeaturesSection from "@/components/marketing/FeaturesSection";
import HeroSection from "@/components/marketing/HeroSection";
import HowItWorksSection from "@/components/marketing/HowItWorksSection";
import IndustriesSection from "@/components/marketing/IndustriesSection";
import MarketingFooter from "@/components/marketing/MarketingFooter";
import MarketingHeader from "@/components/marketing/MarketingHeader";
import type { MarketingPlanConfig } from "@/components/marketing/MarketingPlanConfig";
import PricingSection from "@/components/marketing/PricingSection";

const defaultPlan: MarketingPlanConfig = {
  proMonthlyPrice: 149,
  freeProductLimit: 50,
  freeBranchLimit: 1,
  freeStaffLimit: 1,
  proStaffLimit: 10,
  trialLengthDays: 14,
};

export default function LandingPageRedesign() {
  const [plan, setPlan] = useState<MarketingPlanConfig>(defaultPlan);
  const [pricingError, setPricingError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadPlans = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/public/plans`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(`Plan request failed: ${response.status}`);
        const result = await response.json();
        const configuredPlan = result?.data;

        if (active && configuredPlan) {
          setPlan((current) => ({ ...current, ...configuredPlan }));
          setPricingError(false);
        }
      } catch {
        if (active) setPricingError(true);
      }
    };

    void loadPlans();
    window.addEventListener("focus", loadPlans);

    return () => {
      active = false;
      window.removeEventListener("focus", loadPlans);
    };
  }, []);

  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-950">
      <MarketingHeader trialLengthDays={plan.trialLengthDays} />
      <HeroSection trialLengthDays={plan.trialLengthDays} />
      <BenefitsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <IndustriesSection />
      <PricingSection plan={plan} pricingError={pricingError} />
      <FaqSection />
      <ClosingCtaSection />
      <MarketingFooter />
    </main>
  );
}
