"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PixelBookIcon } from "@/components/PixelIcons";

function NavLinksInner() {
  const pathname = usePathname();

  const isScanner = pathname === "/" || pathname.startsWith("/hasil");
  const isCodex = pathname === "/codex";
  const isLeaderboard = pathname === "/leaderboard";
  const isAbout = pathname === "/about";

  const tabClass = (active: boolean) =>
    active
      ? "bg-primary text-on-primary border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14]"
      : "bg-surface-card text-on-surface-card border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] hover:bg-rarity-rare active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#090A14]";

  return (
    <>
      <nav aria-label="Main navigation" className="hidden md:flex items-center gap-gutter-sm">
        <Link href="/" className={tabClass(isScanner)}>
          SCANNER
        </Link>
        <Link href="/codex" className={tabClass(isCodex)}>
          CODEX
        </Link>
        <Link href="/leaderboard" className={tabClass(isLeaderboard)}>
          LEADERBOARD
        </Link>
      </nav>

      <Link
        href="/about"
        className={`shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-gutter-sm border-4 border-border-pixel px-gutter-sm sm:px-gutter-md py-gutter-sm font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#090A14] ${
          isAbout
            ? "bg-primary text-on-primary"
            : "bg-surface-card text-on-surface-card hover:bg-rarity-rare"
        }`}
      >
        <span>HOW IT WORKS [?]</span>
      </Link>
    </>
  );
}

function MobileNavInner() {
  const pathname = usePathname();

  const isScanner = pathname === "/" || pathname.startsWith("/hasil");
  const isCodex = pathname === "/codex";
  const isLeaderboard = pathname === "/leaderboard";

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden border-t-2 border-surface-card bg-surface px-gutter-md py-gutter-sm grid grid-cols-3 gap-gutter-xs"
    >
      <Link
        href="/"
        className={`text-center py-gutter-xs font-label text-[9px] uppercase border-2 border-border-pixel ${
          isScanner ? "bg-primary text-on-primary" : "bg-surface-card text-on-surface-card"
        }`}
      >
        SCANNER
      </Link>
      <Link
        href="/codex"
        className={`text-center py-gutter-xs font-label text-[9px] uppercase border-2 border-border-pixel ${
          isCodex ? "bg-primary text-on-primary" : "bg-surface-card text-on-surface-card"
        }`}
      >
        CODEX
      </Link>
      <Link
        href="/leaderboard"
        className={`text-center py-gutter-xs font-label text-[9px] uppercase border-2 border-border-pixel ${
          isLeaderboard ? "bg-primary text-on-primary" : "bg-surface-card text-on-surface-card"
        }`}
      >
        RANKING
      </Link>
    </nav>
  );
}

export function Navbar() {
  return (
    <header className="w-full border-b-4 border-border-pixel bg-surface-charcoal sticky top-0 z-30">
      <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <Link
          href="/"
          className="flex items-center gap-gutter-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <PixelBookIcon className="w-9 h-9 shrink-0 text-primary" />
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-primary tracking-wider">
              NameDex
            </span>
            <span className="hidden sm:inline font-body text-body-sm text-surface-muted">
              NUSANTARA NAME SCANNER v1.0
            </span>
          </div>
        </Link>

        <Suspense
          fallback={
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-surface-muted">...</span>
            </div>
          }
        >
          <NavLinksInner />
        </Suspense>
      </div>

      <Suspense fallback={null}>
        <MobileNavInner />
      </Suspense>
    </header>
  );
}
