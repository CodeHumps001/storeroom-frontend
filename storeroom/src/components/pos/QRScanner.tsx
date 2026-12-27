"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Flashlight, FlashlightOff } from "lucide-react";

interface QRScannerProps {
  onScan: (value: string) => void;
  /** Ignore the same code if it's read again within this many ms. */
  cooldownMs?: number;
}

function friendlyError(err: unknown) {
  const msg = String(err);
  if (/NotAllowed|Permission/i.test(msg))
    return "Camera access is blocked. Allow camera permission for this site in your browser settings, then reopen the scanner.";
  if (/NotFound|no camera|Requested device/i.test(msg))
    return "No camera found on this device.";
  return "Could not start the camera. Close other apps using it and try again.";
}

export default function QRScanner({ onScan, cooldownMs = 2000 }: QRScannerProps) {
  const regionId = "qr-region-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const onScanRef = useRef(onScan);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    let cancelled = false;
    let scanner: Html5Qrcode | null = null;
    let startPromise: Promise<unknown> | null = null;
    const last = { text: "", at: 0 };

    const initialize = async () => {
      if (!window.isSecureContext) {
        await Promise.resolve();
        if (!cancelled) {
          setError(
            "Camera scanning needs a secure (https) connection. It works on localhost and on your live site.",
          );
        }
        return;
      }

      scanner = new Html5Qrcode(regionId, {
        verbose: false,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
        ],
      });
      scannerRef.current = scanner;
      try {
        startPromise = scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (w, h) => ({
              width: Math.floor(w * 0.8),
              height: Math.floor(Math.min(w, h) * 0.6),
            }),
          },
          (text) => {
            const now = Date.now();
            if (text === last.text && now - last.at < cooldownMs) return;
            last.text = text;
            last.at = now;
            onScanRef.current(text);
          },
          () => {},
        );
        await startPromise;
      } catch (err) {
        if (!cancelled) setError(friendlyError(err));
      }
    };
    void initialize();

    return () => {
      cancelled = true;
      if (scanner) {
        void (startPromise?.catch(() => undefined) ?? Promise.resolve())
          .then(async () => {
            if (!scanner) return;
            await scanner.stop();
            scanner.clear();
          })
          .catch(() => undefined);
      }
      scannerRef.current = null;
    };
  }, [regionId, cooldownMs]);

  const toggleTorch = async () => {
    const scanner = scannerRef.current;
    if (!scanner) return;
    const next = !torchOn;
    try {
      await scanner.applyVideoConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
      setError(null);
    } catch {
      setError("Flashlight control is not available on this camera.");
    }
  };

  return (
    <div className="w-full">
      <div
        id={regionId}
        className="min-h-[240px] w-full overflow-hidden rounded-xl bg-black"
      />
      <button
        type="button"
        onClick={() => void toggleTorch()}
        className="mt-2 inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-700"
      >
        {torchOn ? <FlashlightOff className="h-4 w-4" /> : <Flashlight className="h-4 w-4" />}
        {torchOn ? "Turn off flashlight" : "Flashlight"}
      </button>
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}