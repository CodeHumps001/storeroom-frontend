"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Download, X } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallContextValue {
  installed: boolean;
  install: () => Promise<void>;
}

const InstallContext = createContext<InstallContextValue | null>(null);

export function useInstallApp() {
  const context = useContext(InstallContext);
  if (!context) {
    throw new Error("useInstallApp must be used within InstallPrompt");
  }
  return context;
}

export function InstallAppButton({
  className,
  label = "Install app",
}: {
  className: string;
  label?: string;
}) {
  const { installed, install } = useInstallApp();

  return (
    <button
      type="button"
      onClick={() => void install()}
      disabled={installed}
      className={className}
    >
      {installed ? <span aria-hidden="true">✓</span> : <Download className="h-4 w-4" />}
      {installed ? "App installed" : label}
    </button>
  );
}

function getInstallInstructions() {
  const userAgent = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(userAgent)) {
    return "In Safari, tap Share, then choose “Add to Home Screen”.";
  }
  if (/android/.test(userAgent)) {
    return "Open your browser menu (⋮) and choose “Install app” or “Add to Home screen”.";
  }
  return "Use the install icon in your address bar, or open your browser menu and choose “Install Storeroom”.";
}

export default function InstallPrompt({ children }: { children: ReactNode }) {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("Service worker registration failed", error);
      });
    }

    const handleInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstallEvent(null);
      setInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      navigatorWithStandalone.standalone === true
    ) {
      setInstalled(true);
      return;
    }

    if (!installEvent) {
      setInstructions(getInstallInstructions());
      setShowInstructions(true);
      return;
    }

    const promptEvent = installEvent;
    setInstallEvent(null);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        return;
      }
      setInstructions(getInstallInstructions());
      setShowInstructions(true);
    } catch (error) {
      console.error("App installation prompt failed", error);
      setInstructions(getInstallInstructions());
      setShowInstructions(true);
    }
  }, [installEvent]);

  const contextValue = useMemo(
    () => ({ installed, install }),
    [installed, install],
  );

  return (
    <InstallContext.Provider value={contextValue}>
      {children}
      {installEvent && !installed && (
        <button
          type="button"
          onClick={() => void install()}
          className="fixed bottom-4 right-4 z-[100] inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-orange-600"
        >
          <Download className="h-4 w-4" />
          Install Storeroom
        </button>
      )}
      {showInstructions && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowInstructions(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-instructions-title"
            className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.15em] text-orange-600">
                  Storeroom for your device
                </p>
                <h2 id="install-instructions-title" className="mt-2 text-xl font-extrabold text-slate-900">
                  Add Storeroom to your home screen
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="Close install instructions"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{instructions}</p>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              If your browser doesn&apos;t offer an install option, open this page in a supported browser and make sure you&apos;re online.
            </p>
            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="mt-6 h-11 w-full rounded-full bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </InstallContext.Provider>
  );
}
