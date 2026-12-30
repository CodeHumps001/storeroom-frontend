"use client";

import { useEffect, useRef, useState } from "react";
import { LifeBuoy, X } from "lucide-react";
import WhatsAppSupport from "@/components/shared/WhatsAppSupport";
import AiInsightShortcut from "@/components/shared/AiInsightShortcut";
import HelpGuide from "@/components/shared/HelpGuide";

export default function FloatingAssistMenu() {
  const [open, setOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-hide the floating callout message after 30 seconds
  useEffect(() => {
    if (!showCallout) return;

    const timer = window.setTimeout(() => {
      setShowCallout(false);
    }, 30_000);

    return () => window.clearTimeout(timer);
  }, [showCallout]);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Quarter-circle arc coordinates (radius ~86px up and left from bottom-right)
  const arcItems = [
    {
      key: "insights",
      label: "AI Insights",
      component: <AiInsightShortcut />,
      // Top of the arc (90 deg: straight up)
      openTransform: "translate(0px, -88px) scale(1)",
      delay: "delay-[0ms]",
    },
    {
      key: "guide",
      label: "Guidebook",
      component: <HelpGuide />,
      // Middle of the arc (45 deg: diagonal up-left)
      openTransform: "translate(-64px, -64px) scale(1)",
      delay: "delay-[45ms]",
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      component: <WhatsAppSupport />,
      // Bottom of the arc (0 deg: straight left)
      openTransform: "translate(-88px, 0px) scale(1)",
      delay: "delay-[90ms]",
    },
  ];

  const handleToggle = () => {
    setOpen((prev) => !prev);
    setShowCallout(false);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 flex items-center justify-center"
    >
      {/* Subtle backdrop blur when expanded */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 -z-10 bg-black/15 backdrop-blur-[1px] transition-opacity duration-300"
        />
      )}

      {/* Auto-dismissing 30-second helper callout */}
      {showCallout && !open && (
        <div
          role="status"
          className="absolute right-16 flex items-center gap-2 whitespace-nowrap rounded-2xl border border-orange-100 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 shadow-lg shadow-zinc-900/10 transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <button
            type="button"
            onClick={handleToggle}
            className="text-left hover:text-orange-600 dark:hover:text-orange-400"
          >
            Need help, AI insights, or support?
          </button>
          <button
            type="button"
            onClick={() => setShowCallout(false)}
            aria-label="Dismiss tip"
            className="ml-1 grid h-4 w-4 place-items-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <X className="h-3 w-3" />
          </button>
          {/* Little pointer arrow toward the button */}
          <span
            aria-hidden="true"
            className="absolute -right-1.5 h-3 w-3 rotate-45 border-r border-t border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
      )}

      {/* Arc items */}
      {arcItems.map((item) => (
        <div
          key={item.key}
          title={item.label}
          style={{
            transform: open
              ? item.openTransform
              : "translate(0px, 0px) scale(0.4)",
          }}
          className={`absolute flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            item.delay
          } ${
            open
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          } [&>*]:!static [&>*]:!inset-auto [&>*]:!m-0 [&>*]:shadow-lg`}
        >
          {item.component}
        </div>
      ))}

      {/* Main single container trigger button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        className="relative z-10 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-orange-500 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/30 transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        <span
          className={`transition-transform duration-300 ${
            open ? "rotate-90" : "rotate-0"
          }`}
        >
          {open ? <X className="h-6 w-6" /> : <LifeBuoy className="h-6 w-6" />}
        </span>
      </button>
    </div>
  );
}
