import argparse
import csv
import os
import re
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from dotenv import load_dotenv

WORD_PATTERN = re.compile(r"^[a-z]{2,40}$")

# Non-name words, business/place terms, Roman numerals, and abbreviations
# found in raw Indonesian public registry datasets.
NOISE_WORDS = {
    "aa", "ab", "agr", "aikmel", "ak", "alor", "als", "am", "and", "aneka",
    "apotik", "ar", "area", "aw", "ayam", "az", "bac", "batu", "bazar", "be",
    "bengke", "bfl", "bgs", "bidan", "billiard", "blok", "bn", "broiler",
    "bt", "buah", "bubut", "budidaya", "buku", "bw", "cafe", "cellular",
    "celuler", "cimahi", "cuci", "cucian", "daerah", "dalperef", "de", "dg",
    "dl", "dmt", "dolog", "drh", "dyoungs", "empat", "entah", "esektra", "ex",
    "faks", "farm", "fashion", "fi", "gabah", "gas", "gd", "gdg", "gm",
    "goldfish", "ha", "hai", "healty", "heuleur", "hi", "hm", "hns", "hotel",
    "hp", "hs", "hsb", "idm", "iii", "ii", "ikan", "ikn", "in", "ingin",
    "irigasi", "iv", "jamur", "jetpump", "jws", "ka", "kab", "kantin",
    "karet", "kb", "kdg", "keb", "kebidanan", "kel", "kembar", "kerajinan",
    "khe", "kiosk", "kk", "kkm", "kkota", "kilang", "kol", "kom", "konvensi",
    "kpu", "krt", "ks", "kt", "ktl", "kua", "las", "law", "lb", "lele",
    "lesehan", "lh", "los", "lumbubaratdmt", "lusuh", "maf", "mandiri", "md",
    "mcr", "meubeul", "meubel", "motor", "motorized", "ms", "mzstiker", "ng",
    "ngr", "no", "np", "nrfood", "nst", "ny", "ob", "of", "olt", "pa",
    "pamsimas", "pangan", "pavling", "pd", "pecel", "pede", "peg", "pembenihan",
    "pengasapan", "penginapan", "penjahit", "percetakan", "pemli", "pjka",
    "pnpm", "pompanisasi", "potong", "pra", "psr", "rambutan", "ramp",
    "reservoir", "rest", "rm", "ro", "roti", "rup", "ry", "sa", "sablon",
    "safe", "sawah", "sd", "sel", "selatan", "sepatan", "simpang", "skmmpm",
    "sl", "sm", "smr", "smswh", "sos", "spa", "spbu", "spog", "srg", "ss",
    "ssn", "stasiun", "street", "sumurbor", "tailor", "tambak", "tapioca",
    "tekhnik", "telor", "the", "tiang", "tiram", "tk", "tksembako", "tnk",
    "tok", "toserba", "tp", "trapilo", "tsel", "ud", "udang", "udmikro",
    "usaha", "valve", "vd", "wa", "walet", "warnet", "waruung", "wp", "wr",
    "ys", "yys", "yysn",
}


def sanitize_pg_url(raw_url: str) -> str:
    """Remove Prisma-only query parameters like pgbouncer or schema for psycopg2."""
    parsed = urlparse(raw_url)
    query = parse_qs(parsed.query)
    query.pop("pgbouncer", None)
    query.pop("schema", None)
    cleaned_query = urlencode(query, doseq=True)
    return urlunparse(parsed._replace(query=cleaned_query))


def load_and_clean_csv(csv_path: Path) -> tuple[list[tuple[str, int, int, int]], dict[str, int]]:
    """Read raw CSV, normalize words, filter noise, and deduplicate."""
    aggregated: dict[str, list[int]] = {}
    stats = {
        "raw_rows": 0,
        "invalid_format": 0,
        "noise_filtered": 0,
        "duplicates_merged": 0,
        "valid_unique": 0,
    }

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            stats["raw_rows"] += 1
            raw_word = (row.get("word") or "").strip().lower()

            if not WORD_PATTERN.match(raw_word):
                stats["invalid_format"] += 1
                continue

            if raw_word in NOISE_WORDS:
                stats["noise_filtered"] += 1
                continue

            occ = max(0, int(row.get("occurrence_count") or 0))
            male = max(0, int(row.get("male_count") or 0))
            female = max(0, int(row.get("female_count") or 0))

            if raw_word in aggregated:
                stats["duplicates_merged"] += 1
                aggregated[raw_word][0] += occ
                aggregated[raw_word][1] += male
                aggregated[raw_word][2] += female
            else:
                aggregated[raw_word] = [occ, male, female]

    records = [
        (word, vals[0], vals[1], vals[2])
        for word, vals in aggregated.items()
    ]
    stats["valid_unique"] = len(records)
    return records, stats


def seed_database(records: list[tuple[str, int, int, int]], db_url: str, batch_size: int = 500) -> None:
    """Batch upsert cleaned name tokens into PostgreSQL NameToken table."""
    import psycopg2
    from psycopg2.extras import execute_values

    conn = psycopg2.connect(sanitize_pg_url(db_url))
    try:
        with conn:
            with conn.cursor() as cur:
                query = """
                    INSERT INTO "NameToken" ("word", "occurrenceCount", "maleCount", "femaleCount", "updatedAt")
                    VALUES %s
                    ON CONFLICT ("word") DO UPDATE SET
                        "occurrenceCount" = EXCLUDED."occurrenceCount",
                        "maleCount" = EXCLUDED."maleCount",
                        "femaleCount" = EXCLUDED."femaleCount",
                        "updatedAt" = NOW();
                """
                for i in range(0, len(records), batch_size):
                    batch = records[i : i + batch_size]
                    execute_values(
                        cur,
                        query,
                        batch,
                        template="(%s, %s, %s, %s, NOW())",
                        page_size=batch_size,
                    )
    finally:
        conn.close()


def main() -> None:
    root_dir = Path(__file__).resolve().parent.parent
    load_dotenv(root_dir / ".env")

    parser = argparse.ArgumentParser(description="Clean and seed Indonesian NameToken dataset to PostgreSQL.")
    parser.add_argument(
        "--csv",
        type=Path,
        default=Path(__file__).resolve().parent / "data" / "indonesian_names.csv",
        help="Path to the raw CSV dataset.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Clean and print summary without writing to the database.",
    )
    args = parser.parse_args()

    if not args.csv.exists():
        raise FileNotFoundError(f"Dataset not found: {args.csv}")

    records, stats = load_and_clean_csv(args.csv)
    print("=== NameDex Dataset Cleaning Report ===")
    print(f"Raw rows          : {stats['raw_rows']}")
    print(f"Invalid format    : {stats['invalid_format']}")
    print(f"Noise filtered    : {stats['noise_filtered']}")
    print(f"Duplicates merged : {stats['duplicates_merged']}")
    print(f"Valid unique words: {stats['valid_unique']}")

    if args.dry_run:
        print("\n[DRY RUN] Skipping database import.")
        return

    db_url = os.getenv("DIRECT_URL") or os.getenv("DATABASE_URL")
    if not db_url or "localhost:5432/namedex" in db_url or "[YOUR-PASSWORD]" in db_url:
        raise RuntimeError(
            "DIRECT_URL or DATABASE_URL is not configured in .env. Please set your Supabase connection string first."
        )

    print("\nSeeding NameToken table in PostgreSQL...")
    seed_database(records, db_url)
    print(f"Successfully upserted {len(records)} name tokens into NameToken!")


if __name__ == "__main__":
    main()
