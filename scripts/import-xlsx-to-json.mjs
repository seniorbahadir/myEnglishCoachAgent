/**
 * Reads kelime_gruplari_tr_ornekler.xlsx from repo and writes src/data/seed-vocabulary.json
 * Place the Excel file at: assets/data/kelime_gruplari_tr_ornekler.xlsx
 *   or set XLSX_PATH to a custom path.
 *
 * Sütunlar (Türkçe başlıklar dahil) esnek eşlenir:
 * - Kelime: "Dogru / Standart form" → öncelik; yoksa "Orijinal ifade", word, english...
 * - TR: "Turkce karsilik(lar)" vb.
 * - Örnek: "Ornek cumle (EN)" — NOT: sütun adındaki "(EN)" kelime sütunu olarak seçilmez.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as XLSX from "xlsx";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const defaultXlsx = join(
  root,
  "assets",
  "data",
  "kelime_gruplari_tr_ornekler.xlsx"
);
const outPath = join(root, "src", "data", "seed-vocabulary.json");

const xlsxPath = process.env.XLSX_PATH || defaultXlsx;

if (!existsSync(xlsxPath)) {
  console.error(
    `Missing xlsx: ${xlsxPath}\n` +
      "Copy your Excel file there or set XLSX_PATH to the file."
  );
  process.exit(1);
}

const buf = readFileSync(xlsxPath);
const wb = XLSX.read(buf, { type: "buffer" });

function norm(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/** Tam veya kısmi eşleşen sütun anahtarını bul */
function colKey(row, candidates) {
  const keys = Object.keys(row);
  for (const c of candidates) {
    const n = norm(c);
    for (const k of keys) {
      if (norm(k) === n) return k;
    }
  }
  for (const c of candidates) {
    const n = norm(c);
    for (const k of keys) {
      const nk = norm(k);
      if (nk.includes(n) || n.includes(nk)) return k;
    }
  }
  return null;
}

function wordColumnKey(row) {
  const k =
    colKey(row, [
      "Dogru / Standart form",
      "Orijinal ifade",
      "word",
      "english",
      "kelime",
    ]) || null;
  if (k) {
    const nk = norm(k);
    if (/ornek|örnek|example|sentence|cümle|cumle/i.test(nk)) {
      return null;
    }
  }
  return k;
}

function exampleColumnKey(row) {
  return colKey(row, [
    "Ornek cumle (EN)",
    "örnek cümle",
    "example",
    "sentence",
    "cümle",
  ]);
}

function translationColumnKey(row) {
  return colKey(row, [
    "Turkce karsilik(lar)",
    "turkce",
    "türkçe",
    "translation_tr",
    "turkish",
    "tr",
  ]);
}

function levelColumnKey(row) {
  return colKey(row, ["level", "seviye", "cefr", "Kategori"]);
}

/** 01_Giris hariç tüm sheet'lerdeki satırları birleştir */
const sheetNames = wb.SheetNames.filter(
  (n) => !/^01[_-]?giris$/i.test(norm(n).replace(/\s/g, "_"))
);
const allRows = [];
for (const sheetName of sheetNames) {
  const sh = wb.Sheets[sheetName];
  if (!sh) continue;
  const rows = XLSX.utils.sheet_to_json(sh, { defval: "" });
  for (const row of rows) {
    if (typeof row !== "object" || row === null) continue;
    allRows.push(row);
  }
}

const out = [];
const seen = new Set();

for (const row of allRows) {
  const wKey = wordColumnKey(row);
  if (!wKey) continue;

  let word = String(row[wKey] ?? "").trim();
  if (!word) continue;

  if (/[.!?]\s/.test(word) && word.length > 40) {
    continue;
  }

  const wLower = word.toLowerCase();
  if (seen.has(wLower)) continue;
  seen.add(wLower);

  const trKey = translationColumnKey(row);
  const exKey = exampleColumnKey(row);
  const levelKey = levelColumnKey(row);

  const translation_tr = trKey ? String(row[trKey] ?? "").trim() || null : null;
  const exampleRaw = exKey ? String(row[exKey] ?? "").trim() : "";
  const example_sentences = exampleRaw ? [exampleRaw] : [];
  let level = "B1";
  if (levelKey) {
    const lv = String(row[levelKey] ?? "").trim();
    if (/^(A1|A2|B1|B2|C1|C2)$/i.test(lv)) {
      level = lv.toUpperCase();
    }
  }
  const definition_en =
    translation_tr != null
      ? String(translation_tr).slice(0, 120)
      : word;

  out.push({
    word,
    translation_tr,
    definition_en,
    example_sentences,
    level,
  });
}

writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log(
  `Wrote ${out.length} rows to ${outPath} (sheets: ${sheetNames.join(", ")})`
);
