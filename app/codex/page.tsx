import { RetroBackground } from "@/components/RetroBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const CODEX_TIERS = [
  {
    name: "★ LEGENDARY (97.0 – 100.0% XP)",
    badgeClass: "bg-rarity-legendary text-on-rarity-legendary",
    borderClass: "border-border-legendary",
    scoreColor: "text-primary",
    threshold: "≥ 97.0",
    description:
      "Kombinasi kata nama yang sangat langka di arsip Nusantara, akar Kawi/Sansekerta klasik, atau gabungan lintas budaya unik yang hampir tidak memiliki kembaran.",
  },
  {
    name: "◆ EPIC (85.0 – 96.9% XP)",
    badgeClass: "bg-rarity-epic text-on-rarity-epic",
    borderClass: "border-border-pixel",
    scoreColor: "text-on-surface",
    threshold: "85.0 – 96.9",
    description:
      "Akar kata puitis berbahasa Jawa Kuno, Persia, Arab klasik, atau Sansekerta dengan frekuensi kemunculan rendah di dataset publik.",
  },
  {
    name: "◈ RARE (65.0 – 84.9% XP)",
    badgeClass: "bg-rarity-rare text-on-rarity-rare",
    borderClass: "border-border-pixel",
    scoreColor: "text-on-surface",
    threshold: "65.0 – 84.9",
    description:
      "Nama khas Nusantara atau serapan modern berkarakter kuat yang tidak terlalu pasaran namun tetap familiar di telinga masyarakat.",
  },
  {
    name: "◇ UNCOMMON (40.0 – 64.9% XP)",
    badgeClass: "bg-rarity-uncommon text-on-rarity-uncommon",
    borderClass: "border-border-pixel",
    scoreColor: "text-on-surface",
    threshold: "40.0 – 64.9",
    description:
      "Kombinasi nama populer bernuansa doa, kebajikan, atau budaya daerah yang cukup sering ditemui dengan variasi rangkaian unik.",
  },
  {
    name: "● COMMON (< 40.0% XP)",
    badgeClass: "bg-rarity-common text-on-rarity-common",
    borderClass: "border-border-pixel",
    scoreColor: "text-surface-muted",
    threshold: "< 40.0",
    description:
      "Nama-nama klasik Indonesia berfrekuensi sangat tinggi yang menjadi identitas akrab jutaan masyarakat di berbagai daerah.",
  },
];

export default function CodexPage() {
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
                RARITY CODEX
              </h1>
              <p className="font-body text-body-md text-surface-muted">
                Ensiklopedia 5 tingkatan kelangkaan nama berdasarkan skor statistik
                NameDex.
              </p>
            </div>
            <span className="font-label text-label-sm bg-surface-card text-primary border-2 border-border-legendary px-gutter-md py-gutter-xs uppercase">
              5 TIERS
            </span>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {CODEX_TIERS.map((tier) => (
              <article
                key={tier.name}
                className={`bg-surface-card border-4 ${tier.borderClass} p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md`}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className={`inline-block w-fit font-label text-label-sm ${tier.badgeClass} px-gutter-sm py-gutter-xs uppercase`}
                  >
                    {tier.name}
                  </span>
                  <p className="font-body text-body-md text-on-surface-card text-pretty">
                    {tier.description}
                  </p>
                </div>
                <span
                  className={`font-headline text-headline-md ${tier.scoreColor} tabular-nums shrink-0`}
                >
                  {tier.threshold}
                </span>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
