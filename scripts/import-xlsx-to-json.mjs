/**
 * Reads kelime_gruplari_tr_ornekler.xlsx from repo and writes src/data/seed-vocabulary.json
 * Place the Excel file at: assets/data/kelime_gruplari_tr_ornekler.xlsx
 *   or set XLSX_PATH to a custom path.
 *
 * Expected columns (flexible matching, case-insensitive):
 * English / word / EN → word
 * Turkish / TR / translation → translation_tr
 * Example / örnek / sentence → example_sentences (one string)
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

// Excel dosyası birden fazla sheet içeriyor (ör: giriş, tüm liste, konu grupları).
// En kelime yoğun sheet'i hedefleyelim.
const sheetName =
  wb.SheetNames.find((n) => /02_Tum_Liste|_Tum_Liste|Tum.*Liste/i.test(n)) ??
  wb.SheetNames.find((n) => /Tum/i.test(n)) ??
  wb.SheetNames[0];
const sheet = wb.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

function norm(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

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
      if (norm(k).includes(n) || n.includes(norm(k))) return k;
    }
  }
  return null;
}

const out = [];
const seen = new Set();

for (const row of rows) {
  if (typeof row !== "object" || row === null) continue;
  const wKey =
    colKey(row, ["word", "english", "en", "kelime"]) ||
    Object.keys(row).find((k) => /english|word|en/i.test(k));
  const trKey =
    colKey(row, ["translation_tr", "turkish", "tr", "türkçe", "turkce"]) ||
    Object.keys(row).find((k) => /turk|tr|çe/i.test(k));
  const exKey =
    colKey(row, ["example", "örnek", "ornek", "sentence", "cümle"]) ||
    Object.keys(row).find((k) => /example|örnek|sentence|cümle/i.test(k));
  const levelKey = colKey(row, ["level", "seviye", "cefr"]);

  const word = wKey ? String(row[wKey]).trim() : "";
  if (!word) continue;
  const wLower = word.toLowerCase();
  if (seen.has(wLower)) continue;
  seen.add(wLower);

  const translation_tr = trKey ? String(row[trKey]).trim() || null : null;
  const exampleRaw = exKey ? String(row[exKey]).trim() : "";
  const example_sentences = exampleRaw ? [exampleRaw] : [];
  const level = levelKey ? String(row[levelKey]).trim() || "B1" : "B1";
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
  `Wrote ${out.length} rows to ${outPath} (sheet: ${sheetName})`
);
