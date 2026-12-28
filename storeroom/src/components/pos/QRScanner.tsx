"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Flashlight, FlashlightOff } from "lucide-react";

interface QRScannerProps {
  onScan: (value: string) => void;
  /** Ignore the same code if it's read again within this many ms. */
  cooldownMs?: number;
}

type CameraDevice = Awaited<ReturnType<typeof Html5Qrcode.getCameras>>[number];

const cameraSelection = (cameraId?: string): string | MediaTrackConstraints =>
  cameraId || { facingMode: "environment" };

const scanConfig = (cameraId?: string) => ({
  fps: 10,
  videoConstraints: {
    ...(cameraId
      ? { deviceId: { exact: cameraId } }
      : { facingMode: { ideal: "environment" } }),
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
});

const rearCameraLabel = /\b(back|rear|environment|world)\b/i;
const nativeFormats = [
  "qr_code",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "code_93",
  "itf",
];

interface NativeBarcodeDetector {
  getSupportedFormats: () => Promise<string[]>;
}

function isNativeBarcodeDetector(value: unknown): value is NativeBarcodeDetector {
  if (typeof value !== "function" || !("getSupportedFormats" in value)) return false;
  return typeof value.getSupportedFormats === "function";
}

async function supportsNativeFormats() {
  const detector: unknown = Reflect.get(window, "BarcodeDetector");
  if (!isNativeBarcodeDetector(detector)) return false;

  try {
    const supportedFormats = await detector.getSupportedFormats();
    return nativeFormats.every((format) => supportedFormats.includes(format));
  } catch {
    return false;
  }
}

function friendlyError(err: unknown) {
  const name =
    typeof err === "object" && err !== null && "name" in err
      ? String(err.name)
      : "";
  const message = err instanceof Error ? err.message : String(err);

  if (name === "NotAllowedError" || /NotAllowed|Permission/i.test(message))
    return "Camera access is blocked. Allow camera permission for this site in your browser settings, then reopen the scanner.";
  if (
    name === "NotFoundError" ||
    name === "DevicesNotFoundError" ||
    /NotFound|no camera|Requested device/i.test(message)
  )
    return "No camera found on this device.";
  if (name === "OverconstrainedError")
    return "The selected camera is unavailable. Choose Auto or select another camera.";
  if (name === "NotReadableError" || name === "AbortError")
    return "The browser could not open this camera. Try Auto or another camera, and check that your browser has camera access in the device's privacy settings.";
  return `Camera setup failed${name ? ` (${name})` : ""}. Choose Auto or another camera, then try again.`;
}

export default function QRScanner({ onScan, cooldownMs = 2000 }: QRScannerProps) {
  const regionId = "qr-region-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const onScanRef = useRef(onScan);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const lastScanRef = useRef({ text: "", at: 0 });

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const handleDecoded = useCallback((text: string) => {
    const now = Date.now();
    const last = lastScanRef.current;
    if (text === last.text && now - last.at < cooldownMs) return;
    lastScanRef.current = { text, at: now };
    onScanRef.current(text);
  }, [cooldownMs]);

  useEffect(() => {
    let cancelled = false;
    let scanner: Html5Qrcode | null = null;
    let startPromise: Promise<null> | null = null;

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

      const useNativeDecoder = await supportsNativeFormats();
      if (cancelled) return;

      scanner = new Html5Qrcode(regionId, {
        verbose: false,
        useBarCodeDetectorIfSupported: useNativeDecoder,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.ITF,
        ],
      });
      scannerRef.current = scanner;

      let devices: CameraDevice[] = [];
      try {
        devices = await Html5Qrcode.getCameras();
      } catch (err) {
        if (!cancelled) setError(friendlyError(err));
      }

      if (cancelled) return;

      const rearCamera = devices.find((device) => rearCameraLabel.test(device.label));
      const initialCameraId = rearCamera?.id ?? "";
      setCameras(devices);
      setSelectedCameraId(initialCameraId);

      try {
        startPromise = scanner.start(
          cameraSelection(initialCameraId || undefined),
          scanConfig(initialCameraId || undefined),
          handleDecoded,
          () => {},
        );
        await startPromise;
        if (!cancelled) {
          setCameraReady(true);
          setError(null);
        }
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
            if (scanner.isScanning) await scanner.stop();
            scanner.clear();
          })
          .catch(() => undefined);
      }
      scannerRef.current = null;
    };
  }, [handleDecoded, regionId]);

  const switchCamera = async (cameraId: string) => {
    const scanner = scannerRef.current;
    if (!scanner || !cameraReady || cameraId === selectedCameraId) return;

    setError(null);
    try {
      if (scanner.isScanning) await scanner.stop();
      await scanner.start(
        cameraSelection(cameraId || undefined),
        scanConfig(cameraId || undefined),
        handleDecoded,
        () => {},
      );
      setSelectedCameraId(cameraId);
      setTorchOn(false);
    } catch (err) {
      setError(friendlyError(err));
    }
  };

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
      <div className="relative min-h-[240px] w-full overflow-hidden rounded-xl bg-black">
        <div id={regionId} className="min-h-[240px] w-full" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-1/2 h-24 -translate-y-1/2 rounded-xl border-2 border-emerald-400/80 shadow-[0_0_0_999px_rgba(0,0,0,.12)]"
        />
      </div>
      {cameras.length > 1 && (
        <label className="mt-3 flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          Camera
          <select
            aria-label="Select camera"
            className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            value={selectedCameraId}
            disabled={!cameraReady}
            onChange={(event) => void switchCamera(event.target.value)}
          >
            <option value="">Auto (rear camera preferred)</option>
            {cameras.map((camera, index) => (
              <option key={camera.id} value={camera.id}>
                {camera.label || `Camera ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
      )}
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
      {!error && (
        <p className="mt-2 text-center text-xs text-zinc-500">
          Use the rear camera. Center the full barcode in the guide, keep it in focus, and hold steady.
        </p>
      )}
    </div>
  );
}