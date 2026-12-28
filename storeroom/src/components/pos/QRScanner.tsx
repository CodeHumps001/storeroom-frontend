"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  prepareZXingModule,
  readBarcodes,
  type ReaderOptions,
} from "zxing-wasm/reader";
import { Flashlight, FlashlightOff } from "lucide-react";

interface QRScannerProps {
  onScan: (value: string) => void;
  /** Ignore the same code if it's read again within this many ms. */
  cooldownMs?: number;
}

const readerOptions: ReaderOptions = {
  formats: ["QRCode", "EANUPC", "Code128", "Code39", "Code93", "ITF", "Codabar"],
  tryHarder: true,
  tryDownscale: true,
  tryInvert: true,
  tryRotate: true,
  maxNumberOfSymbols: 1,
};

const scanIntervalMs = 160;

function getErrorName(error: unknown) {
  return typeof error === "object" && error !== null && "name" in error
    ? String(error.name)
    : "";
}

function cameraError(error: unknown) {
  const name = getErrorName(error);
  if (name === "NotAllowedError")
    return "Camera permission is blocked for this site. Allow camera access in your browser and device privacy settings.";
  if (name === "NotFoundError" || name === "DevicesNotFoundError")
    return "No camera was found on this device.";
  if (name === "OverconstrainedError")
    return "The selected camera could not meet the requested settings. Choose Auto or another camera.";
  if (name === "NotReadableError" || name === "AbortError")
    return "The browser could not open this camera. Try Auto or another camera, and check the browser's device privacy permission.";
  return `Camera could not start${name ? ` (${name})` : ""}.`;
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export default function QRScanner({ onScan, cooldownMs = 2000 }: QRScannerProps) {
  const onScanRef = useRef(onScan);
  const cooldownRef = useRef(cooldownMs);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScanRef = useRef({ text: "", at: 0 });
  const [error, setError] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [camerasLoaded, setCamerasLoaded] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [switchingCamera, setSwitchingCamera] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
    cooldownRef.current = cooldownMs;
  }, [onScan, cooldownMs]);

  const handleDecoded = useCallback((text: string) => {
    const now = Date.now();
    const previous = lastScanRef.current;
    if (text === previous.text && now - previous.at < cooldownRef.current) return;
    lastScanRef.current = { text, at: now };
    onScanRef.current(text);
  }, []);

  const openCamera = useCallback(async (deviceId?: string) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera API is unavailable in this browser.");
    }

    const video = videoRef.current;
    if (!video) throw new Error("Camera preview is unavailable.");

    stopStream(streamRef.current);
    streamRef.current = null;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        ...(deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: { ideal: "environment" } }),
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    });

    streamRef.current = stream;
    video.srcObject = stream;
    try {
      await video.play();
    } catch (error) {
      stopStream(stream);
      streamRef.current = null;
      throw error;
    }
    return stream;
  }, []);

  useEffect(() => {
    let cancelled = false;
    let scanTimer: number | undefined;
    let decoding = false;
    const videoElement = videoRef.current;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });

    const scanFrame = async () => {
      if (cancelled) return;
      const video = videoElement;
      if (!context) {
        setError("Could not prepare an image for barcode scanning.");
        return;
      }
      if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) {
        scanTimer = window.setTimeout(() => void scanFrame(), scanIntervalMs);
        return;
      }
      if (decoding) {
        scanTimer = window.setTimeout(() => void scanFrame(), scanIntervalMs);
        return;
      }

      decoding = true;
      try {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const results = await readBarcodes(image, readerOptions);
        const decoded = results.find((result) => result.isValid && result.text.trim());
        if (decoded) handleDecoded(decoded.text);
      } catch (error) {
        if (!cancelled) {
          const name = getErrorName(error);
          setError(`Barcode decoding failed${name ? ` (${name})` : ""}. Reload the scanner and try again.`);
        }
        return;
      } finally {
        decoding = false;
      }

      if (!cancelled) {
        scanTimer = window.setTimeout(() => void scanFrame(), scanIntervalMs);
      }
    };

    const initialize = async () => {
      if (!window.isSecureContext) {
        setError("Camera scanning requires HTTPS or localhost.");
        return;
      }

      if (!context) {
        setError("Could not prepare an image for barcode scanning.");
        return;
      }

      try {
        await prepareZXingModule({
          overrides: {
            locateFile: (path, prefix) =>
              path.endsWith(".wasm")
                ? new URL("/wasm/zxing_reader.wasm", window.location.origin).toString()
                : `${prefix}${path}`,
          },
          fireImmediately: true,
        });
      } catch (error) {
        if (!cancelled) {
          const name = getErrorName(error);
          setError(`The barcode engine could not load${name ? ` (${name})` : ""}. Reload and try again.`);
        }
        return;
      }

      if (cancelled) return;

      try {
        const stream = await openCamera();
        if (cancelled) {
          stopStream(stream);
          if (streamRef.current === stream) streamRef.current = null;
          return;
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        if (cancelled) return;

        const videoDevices = devices.filter((device) => device.kind === "videoinput");
        const activeDeviceId = stream.getVideoTracks()[0]?.getSettings().deviceId ?? "";

        setCameras(videoDevices);
        setSelectedCameraId(activeDeviceId);
        setCamerasLoaded(true);
        setCameraReady(true);
        setError(null);
        void scanFrame();
      } catch (error) {
        if (!cancelled) setError(cameraError(error));
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      if (scanTimer !== undefined) window.clearTimeout(scanTimer);
      const stream = streamRef.current;
      streamRef.current = null;
      stopStream(stream);
      if (videoElement) videoElement.srcObject = null;
    };
  }, [handleDecoded, openCamera]);

  const switchCamera = async (deviceId: string) => {
    if (switchingCamera || deviceId === selectedCameraId) return;

    setSwitchingCamera(true);
    setCameraReady(false);
    setError(null);
    try {
      const stream = await openCamera(deviceId || undefined);
      const actualDeviceId = stream.getVideoTracks()[0]?.getSettings().deviceId;
      setSelectedCameraId(deviceId || actualDeviceId || "");
      setTorchOn(false);
      setCameraReady(true);
    } catch (error) {
      setError(cameraError(error));
    } finally {
      setSwitchingCamera(false);
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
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
      <div className="relative h-[240px] w-full overflow-hidden rounded-xl bg-black sm:h-[320px]">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full object-contain"
          aria-label="Live camera preview for barcode scanning"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-1/2 h-24 -translate-y-1/2 rounded-xl border-2 border-emerald-400/80 shadow-[0_0_0_999px_rgba(0,0,0,.12)]"
        />
        {!cameraReady && !error && (
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-white">
            Preparing barcode scanner…
          </p>
        )}
      </div>
      {cameras.length > 1 && (
        <label className="mt-3 flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          Camera
          <select
            aria-label="Select camera"
            className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            value={selectedCameraId}
            disabled={!camerasLoaded || switchingCamera}
            onChange={(event) => void switchCamera(event.target.value)}
          >
            <option value="">Auto (rear camera preferred)</option>
            {cameras.map((camera, index) => (
              <option key={camera.deviceId} value={camera.deviceId}>
                {camera.label || `Camera ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        type="button"
        onClick={() => void toggleTorch()}
        disabled={!cameraReady}
        className="mt-2 inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium disabled:opacity-50 dark:border-zinc-700"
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
          Keep the full code in view. For product barcodes, hold the bars horizontally and move close enough for them to appear sharp.
        </p>
      )}
    </div>
  );
}
