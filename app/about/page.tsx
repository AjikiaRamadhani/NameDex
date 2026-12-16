import Link from "next/link";
import { RetroBackground } from "@/components/RetroBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  return (
    <>
      <RetroBackground />
      <Navbar />

      <main
        id="top"
        className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl"
      >
        <section className="bg-surface-charcoal border-4 border-border-pixel p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b-4 border-surface-card pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-primary uppercase">
                HOW NAMEDEX WORKS
              </h1>
              <p className="font-body text-body-md text-surface-muted">
                Metodologi dataset statistik, algoritma kelangkaan, dan etimologi AI.
              </p>
            </div>
            <span className="font-label text-label-sm bg-surface-card text-primary border-2 border-border-legendary px-gutter-md py-gutter-xs uppercase">
              MANUAL v1.0
            </span>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full bg-surface-card border-4 border-border-pixel p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col gap-gutter-md">
              <span className="inline-block w-fit font-label text-label-sm bg-primary text-on-primary px-gutter-sm py-gutter-xs uppercase">
                STEP 1
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                INPUT &amp; TOKENIZE
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Nama lengkap (1–6 kata) dibersihkan dari karakter non-alfabet,
                dinormalisasi menjadi huruf kecil, lalu dipecah menjadi token kata
                individu.
              </p>
            </article>

            <article className="h-full bg-surface-card border-4 border-border-pixel p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col gap-gutter-md">
              <span className="inline-block w-fit font-label text-label-sm bg-rarity-epic text-on-rarity-epic px-gutter-sm py-gutter-xs uppercase">
                STEP 2
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                RARITY &amp; LAPLACE
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Setiap token dicocokkan ke tabel NameToken di PostgreSQL dengan
                Laplace Smoothing (0.5) agar kata sangat langka tetap terhitung
                tanpa pembagian nol.
              </p>
            </article>

            <article className="h-full bg-surface-card border-4 border-border-legendary p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col gap-gutter-md">
              <span className="inline-block w-fit font-label text-label-sm bg-secondary text-on-secondary px-gutter-sm py-gutter-xs uppercase">
                STEP 3
              </span>
              <h2 className="font-headline text-headline-sm text-primary uppercase">
                AI &amp; 9:16 CARD
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Google Gemini membedah asal bahasa, arti harfiah, dan filosofi
                keseluruhan nama, lalu hasil di-cache di database dan siap diunduh
                sebagai PNG 9:16.
              </p>
            </article>
          </div>
        </section>

        <section className="bg-surface-charcoal border-4 border-border-pixel p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b-4 border-surface-card pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-primary uppercase">
              TRANSPARENCY &amp; PRIVACY
            </h2>
            <span className="font-label text-label-sm text-surface-muted">
              GUARDRAILS
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface text-pretty">
            NameDex tidak pernah meminta atau menyimpan data sensitif (NIK, tanggal
            lahir, nomor telepon, atau alamat). Nama yang dipindai hanya tampil di
            Hall of Fame publik jika kamu secara sadar mencentang persetujuan
            opt-in. Skor kelangkaan merupakan estimasi statistik dari sampel dataset
            nama publik Indonesia, dan analisis filosofi dihasilkan oleh AI.
          </p>
          <div className="flex flex-wrap gap-gutter-md pt-gutter-xs">
            <Link
              href="/"
              className="bg-primary text-on-primary border-4 border-border-pixel px-gutter-md py-gutter-sm font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14]"
            >
              MULAI SCAN NAMA &gt;
            </Link>
            <Link
              href="/api-docs"
              className="bg-surface-card text-on-surface-card border-4 border-border-pixel px-gutter-md py-gutter-sm font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14]"
            >
              BUKA SWAGGER DOCS
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
