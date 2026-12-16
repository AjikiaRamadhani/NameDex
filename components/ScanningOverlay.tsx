"use client";

import { useEffect, useState } from "react";
import { PixelMagnifierIcon } from "@/components/PixelIcons";

const SCAN_MESSAGES = [
  "MEMINDAI ARSIP NAMA NUSANTARA...",
  "MENGHITUNG INDEKS KELANGKAAN...",
  "MERANGKAI FILOSOFI KARAKTER...",
];

export function ScanningOverlay() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev < 9 ? prev + 1 : 9));
    }, 350);

    return () => clearInterval(timer);
  }, []);

  const messageIndex = step < 3 ? 0 : step < 6 ? 1 : 2;
  const filledSegments = Math.min(10, step + 2);

  return (
    <div
      className="fixed inset-0 z-50 bg-pixel-shadow/85 flex items-center justify-center p-gutter-lg"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-lg bg-surface-charcoal border-4 border-border-legendary p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col items-center text-center gap-gutter-lg">
        <div className="bg-surface-card border-4 border-border-pixel p-gutter-md">
          <PixelMagnifierIcon className="w-14 h-14 animate-bounce" />
        </div>

        <p className="font-headline text-headline-sm text-primary uppercase text-balance">
          {SCAN_MESSAGES[messageIndex]}
        </p>

        <div
          className="w-full grid grid-cols-10 gap-gutter-xs bg-surface border-4 border-border-pixel p-gutter-xs"
          aria-label={`Scanning progress ${filledSegments * 10}%`}
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className={`h-4 ${
                idx < filledSegments ? "bg-secondary" : "bg-surface-charcoal"
              }`}
            />
          ))}
        </div>

        <span className="font-body text-body-sm text-surface-muted">
          MOHON TUNGGU • TERMINAL SEDANG MEMPROSES DATA
        </span>
      </div>
    </div>
  );
}
