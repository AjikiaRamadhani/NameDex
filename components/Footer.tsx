import Link from "next/link";
import { PixelBookIcon } from "@/components/PixelIcons";

const footerLinks = [
  { href: "/", label: "Scanner" },
  { href: "/codex", label: "Rarity Codex" },
  { href: "/leaderboard", label: "Hall of Legends" },
  { href: "/about", label: "Cara Kerja" },
];

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto w-full border-t-4 border-border-pixel bg-surface-charcoal">
      <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-xl sm:px-gutter-lg">
        <div className="grid gap-gutter-xl border-b-2 border-surface-card pb-gutter-xl md:grid-cols-[1.2fr_1fr_1.2fr] md:items-start">
          <div className="flex flex-col gap-gutter-md">
            <Link
              href="/"
              className="flex w-fit items-center gap-gutter-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <PixelBookIcon className="h-9 w-9 shrink-0" />
              <span className="font-headline text-headline-sm tracking-wider text-primary">
                NameDex
              </span>
            </Link>
            <p className="max-w-sm font-body text-body-sm leading-relaxed text-surface-muted">
              Temukan kelangkaan, asal kata, dan filosofi di balik nama Indonesia.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-col items-start gap-gutter-sm">
            <h2 className="mb-gutter-xs font-label text-label-sm uppercase text-secondary">
              Jelajahi
            </h2>
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-body text-body-sm text-on-surface hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {link.label} <span aria-hidden="true">-&gt;</span>
              </Link>
            ))}
          </nav>

          <div className="flex flex-col items-start gap-gutter-sm">
            <h2 className="mb-gutter-xs font-label text-label-sm uppercase text-secondary">
              Untuk developer
            </h2>
            <p className="font-body text-body-sm leading-relaxed text-surface-muted">
              Integrasikan data NameDex lewat dokumentasi API.
            </p>
            <Link
              href="/api-docs"
              className="mt-gutter-xs inline-flex items-center gap-gutter-sm border-2 border-border-pixel bg-surface-card px-gutter-sm py-gutter-xs font-label text-[9px] uppercase text-on-surface-card shadow-[3px_3px_0px_#090A14] hover:bg-rarity-rare focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Buka API Docs <span aria-hidden="true">-&gt;</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-[11px] leading-relaxed text-surface-muted">
            Skor kelangkaan adalah estimasi statistik dari dataset nama publik Indonesia.
            Analisis filosofi dibuat dengan bantuan AI.
          </p>
          <p className="shrink-0 font-label text-[9px] uppercase text-primary">
            NAMEDEX // NUSANTARA NAME SCANNER
          </p>
        </div>
      </div>
    </footer>
  );
}
