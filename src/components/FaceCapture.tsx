"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ScanFace } from "lucide-react";

interface FaceCaptureProps {
  onCapture: (descriptor: number[]) => void | Promise<void>;
  buttonLabel?: string;
}

function buildFaceDescriptorFromImage(imageData: Uint8ClampedArray, width: number, height: number): number[] {
  const descriptor: number[] = [];
  const cellWidth = 8;
  const cellHeight = 8;

  for (let y = 0; y < height; y += cellHeight) {
    for (let x = 0; x < width; x += cellWidth) {
      let total = 0;
      let count = 0;

      for (let yy = y; yy < Math.min(y + cellHeight, height); yy++) {
        for (let xx = x; xx < Math.min(x + cellWidth, width); xx++) {
          const index = (yy * width + xx) * 4;
          const r = imageData[index];
          const g = imageData[index + 1];
          const b = imageData[index + 2];
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          total += luminance;
          count += 1;
        }
      }

      descriptor.push(Number(((total / (count || 1)) / 255).toFixed(6)));
    }
  }

  return descriptor.slice(0, 128);
}

export default function FaceCapture({ onCapture, buttonLabel = "Capture Face" }: FaceCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState("Starting camera...");
  const [capturing, setCapturing] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access is not supported by this browser");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (!cancelled) {
          setReady(true);
          setStatus("Center your face and capture");
        }
      } catch (error) {
        if (!cancelled) {
          setStatus(error instanceof Error ? error.message : "Unable to access camera");
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const captureFace = async () => {
    if (!videoRef.current || !ready || capturing) return;

    setCapturing(true);
    setStatus("Capturing face...");

    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      const width = 128;
      const height = 64;

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas is not supported in this browser");
      }

      context.drawImage(video, 0, 0, width, height);
      const imageData = context.getImageData(0, 0, width, height).data;
      const descriptor = buildFaceDescriptorFromImage(imageData, width, height);

      if (descriptor.length !== 128) {
        throw new Error("Face capture could not be generated");
      }

      await onCapture(descriptor);
      setStatus("Face captured");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Face capture failed");
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
        <video ref={videoRef} muted playsInline className="h-full w-full object-cover scale-x-[-1]" />
        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-center text-gray-300">
            <Camera size={30} className="mb-2 text-orange-400" />
            <span className="text-sm">{status}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-[18%] rounded-[45%] border-2 border-orange-400/80" />
      </div>
      <p className="flex items-center justify-center gap-2 text-center text-xs text-gray-400">
        <ScanFace size={15} className="text-orange-400" /> {status}
      </p>
      <button onClick={captureFace} disabled={!ready || capturing} className="btn-primary w-full">
        {capturing ? "Checking..." : buttonLabel}
      </button>
    </div>
  );
}
