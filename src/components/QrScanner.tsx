import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, QrCode, X } from "lucide-react";

type QrScannerProps = {
  onScan: (value: string) => void;
  busy?: boolean;
  placeholder?: string;
  buttonLabel?: string;
};

type BarcodeDetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
};

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => BarcodeDetectorLike;

export function QrScanner({
  onScan,
  busy = false,
  placeholder = "Paste guest QR token or link...",
  buttonLabel = "Check In via QR",
}: QrScannerProps) {
  const [token, setToken] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser. Please paste the QR token.");
      return;
    }

    const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
      .BarcodeDetector;
    if (!Detector) {
      setCameraError(
        "Live QR scanning is not supported in this browser. Please paste the QR token below.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraOpen(true);

      // Attach stream on next tick once <video> mounts
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 50);

      const detector = new Detector({ formats: ["qr_code"] });
      scanTimerRef.current = window.setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const barcodes = await detector.detect(videoRef.current);
          const rawValue = barcodes[0]?.rawValue?.trim();
          if (rawValue) {
            stopCamera();
            setToken(rawValue);
            onScan(rawValue);
          }
        } catch {
          // Ignore transient frame decode errors
        }
      }, 400);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : "Could not access camera. Check permissions or paste the QR token.",
      );
      stopCamera();
    }
  };

  const handleSubmit = () => {
    const trimmed = token.trim();
    if (!trimmed) return;
    onScan(trimmed);
    setToken("");
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <QrCode className="h-4 w-4 shrink-0 text-primary" />
        <input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder={placeholder}
          className="min-w-[180px] flex-1 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
        <button
          type="button"
          onClick={() => (cameraOpen ? stopCamera() : void startCamera())}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
        >
          {cameraOpen ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
          {cameraOpen ? "Stop Camera" : "Scan QR"}
        </button>
        <button
          type="button"
          disabled={busy || !token.trim()}
          onClick={handleSubmit}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      </div>

      {cameraError && <p className="text-xs text-rose-600">{cameraError}</p>}

      {cameraOpen && (
        <div className="relative overflow-hidden rounded-lg border border-border bg-black">
          <video ref={videoRef} className="max-h-64 w-full object-cover" muted playsInline />
          <button
            type="button"
            onClick={stopCamera}
            aria-label="Close camera scanner"
            className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-black"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="bg-black/70 px-3 py-1.5 text-center text-[11px] text-white">
            Point the camera at a guest QR code to check them in automatically.
          </p>
        </div>
      )}
    </div>
  );
}
