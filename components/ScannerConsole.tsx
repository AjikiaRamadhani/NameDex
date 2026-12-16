"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PixelWarningIcon } from "@/components/PixelIcons";
import { ScanningOverlay } from "@/components/ScanningOverlay";

const PRESETS = [
  "Aji Kia Ramadhani",
  "Dewi Lestari Putri",
  "Bagas Pratama",
];

const RANDOM_SAMPLES = [
  "Raden Ayu Kartika",
  "Bima Sakti Nusantara",
  "Siti Nurhaliza",
  "Galih Rakasiwi",
  "Nawang Wulan Sari",
  "Prabu Adityawarman",
  "Candra Kirana Putri",
  "Guntur Wijaya Kusuma",
];

export function ScannerConsole({ tokenCount }: { tokenCount: number }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const runScan = async (nameToScan: string) => {
    setError(null);
    const trimmed = nameToScan.trim();
    if (trimmed.length < 2) {
      setError("INPUT TIDAK VALID: Masukkan minimal 2 huruf alfabet.");
      return;
    }

    setScanning(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30_000);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: trimmed, isPublic }),
        signal: controller.signal,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memindai nama. Silakan coba lagi.");
        setScanning(false);
        return;
      }

      router.push(`/hasil/${data.slug}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("TIMEOUT: Proses scan terlalu lama (>30 detik). Silakan coba lagi.");
      } else {
        setError("KONEKSI TERPUTUS: Gagal menghubungi server NameDex.");
      }
      setScanning(false);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runScan(fullName);
  };

  const handleRandomSample = () => {
    const pick = RANDOM_SAMPLES[Math.floor(Math.random() * RANDOM_SAMPLES.length)];
    setFullName(pick);
    setError(null);
  };

  return (
    <>
      <section aria-label="Scanner Console" className="w-full max-w-3xl mx-auto">
        <div className="bg-surface-charcoal border-4 border-border-pixel p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b-4 border-surface-card pb-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-block w-3 h-3 bg-secondary border-2 border-border-pixel" />
              <span className="font-label text-label-sm text-secondary uppercase">
                SCANNER TERMINAL READY
              </span>
            </div>
            <span className="font-label text-label-sm text-surface-muted tabular-nums">
              DB: {tokenCount.toLocaleString("en-US")} ROOTS
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label htmlFor="name-input" className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-primary uppercase">
                ENTER SUBJECT NAME TO SCAN...
              </span>
              <div className="flex flex-col sm:flex-row items-stretch gap-gutter-md">
                <input
                  id="name-input"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={60}
                  placeholder="e.g., Aji Kia Ramadhani"
                  className="flex-1 bg-surface text-on-surface placeholder:text-rarity-common border-4 border-border-pixel px-gutter-md py-gutter-md font-body text-body-lg focus:outline-none focus:border-border-legendary focus:ring-0 shadow-[inset_4px_4px_0px_#090A14]"
                />
                <button
                  type="submit"
                  disabled={scanning}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary border-4 border-border-pixel px-gutter-lg py-gutter-md font-label text-label-lg uppercase shadow-[4px_4px_0px_#090A14] border-b-[8px] border-b-bevel-gold hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#090A14] disabled:opacity-60 cursor-pointer shrink-0"
                >
                  <span>SCAN NAME &gt;</span>
                </button>
              </div>
            </label>

            {/* Opt-in Leaderboard Privacy Checkbox */}
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none w-fit">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="w-5 h-5 accent-[#FFCD75] bg-surface border-2 border-border-pixel cursor-pointer"
              />
              <span className="font-body text-body-sm text-surface-muted">
                Tampilkan namaku di Hall of Fame publik
              </span>
            </label>

            {/* RPG Error Dialog */}
            {error && (
              <div
                role="alert"
                className="bg-surface border-4 border-rarity-epic p-gutter-md shadow-[4px_4px_0px_#090A14] flex items-start gap-gutter-md"
              >
                <PixelWarningIcon className="w-6 h-6 shrink-0 mt-gutter-xs" />
                <p className="font-body text-body-md text-on-surface">{error}</p>
              </div>
            )}

            {/* Presets & Random Sample */}
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <span className="font-body text-body-sm text-surface-muted">
                TRY PRESET:
              </span>
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setFullName(preset);
                    setError(null);
                  }}
                  className="bg-surface-card text-on-surface-card border-2 border-border-pixel px-gutter-sm py-gutter-xs font-body text-body-sm hover:border-border-legendary hover:text-primary cursor-pointer"
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={handleRandomSample}
                className="bg-secondary text-on-secondary border-2 border-border-pixel px-gutter-sm py-gutter-xs font-label text-[10px] uppercase hover:brightness-110 cursor-pointer"
              >
                RANDOM SAMPLE
              </button>
            </div>
          </form>
        </div>
      </section>

      {scanning && <ScanningOverlay />}
    </>
  );
}
