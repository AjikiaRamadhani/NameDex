import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative z-10 w-full border-t-4 border-border-pixel bg-surface-charcoal mt-auto">
      <div className="max-w-[1200px] mx-auto px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-surface-muted max-w-2xl">
          Skor kelangkaan merupakan estimasi statistik dari sampel dataset nama publik
          Indonesia. Analisis filosofi dihasilkan oleh AI.
        </p>
        <div className="flex items-center gap-gutter-md shrink-0">
          <Link
            href="/api-docs"
            className="font-label text-label-sm text-primary hover:underline uppercase"
          >
            SWAGGER API DOCS
          </Link>
        </div>
      </div>
    </footer>
  );
}
