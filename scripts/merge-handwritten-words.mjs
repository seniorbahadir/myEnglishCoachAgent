/**
 * Bir kerelik: el yazısı kelime listesini seed-vocabulary.json ile birleştirir (kelime bazında tekil).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const path = join(root, "src", "data", "seed-vocabulary.json");

const additions = [
  {
    word: "consider",
    translation_tr:
      "düşünmek; aklında bulundurmak; göz önünde bulundurmak; dikkate almak",
    definition_en: "to think about something carefully before deciding",
    example_sentences: [
      "You should consider all the risks before you invest.",
    ],
    level: "B1",
  },
  {
    word: "conversation",
    translation_tr: "sohbet; konuşma",
    definition_en: "an informal talk between people",
    example_sentences: [
      "We had a long conversation about our plans for the summer.",
    ],
    level: "B1",
  },
  {
    word: "foundations",
    translation_tr: "temeller; temel ilkeler",
    definition_en: "basic ideas or principles that something is based on",
    example_sentences: [
      "Strong vocabulary is one of the foundations of fluent English.",
    ],
    level: "B1",
  },
  {
    word: "edge",
    translation_tr: "uç; kenar; avantaj (an edge)",
    definition_en: "the outer limit of an object; or a slight advantage",
    example_sentences: [
      "Be careful — that knife has a very sharp edge.",
    ],
    level: "B1",
  },
  {
    word: "case",
    translation_tr: "vaka; durum; dava; kutu",
    definition_en: "a particular situation or example",
    example_sentences: [
      "In this case, we should wait until we have more information.",
    ],
    level: "B1",
  },
  {
    word: "concern",
    translation_tr: "endişe; kaygı; ilgilendirmek (fiil)",
    definition_en: "a worry; or to worry someone",
    example_sentences: [
      "My main concern is whether we can finish the project on time.",
    ],
    level: "B1",
  },
  {
    word: "privacy",
    translation_tr: "gizlilik; mahremiyet",
    definition_en: "the state of being free from public attention",
    example_sentences: [
      "Please respect my privacy and do not share my phone number.",
    ],
    level: "B1",
  },
  {
    word: "policy",
    translation_tr: "politika; kural; ilke",
    definition_en: "a set of rules or plans used by a company or government",
    example_sentences: [
      "Our company has a clear policy on remote work.",
    ],
    level: "B1",
  },
  {
    word: "coarse",
    translation_tr: "kaba; pürüzlü (dokuma)",
    definition_en: "rough or coarse in texture; not fine or polite",
    example_sentences: [
      "The sand on this beach feels coarse under your feet.",
    ],
    level: "B1",
  },
  {
    word: "capabilities",
    translation_tr: "yetenekler; kabiliyetler; olanaklar",
    definition_en: "the abilities or features that someone or something has",
    example_sentences: [
      "The new software has powerful capabilities for data analysis.",
    ],
    level: "B1",
  },
  {
    word: "relevant",
    translation_tr: "ilgili; alakalı",
    definition_en: "closely connected to the subject",
    example_sentences: [
      "Only include facts that are relevant to your argument.",
    ],
    level: "B1",
  },
  {
    word: "context",
    translation_tr: "bağlam; bağlam içinde anlam",
    definition_en: "the situation or text around a word that helps explain it",
    example_sentences: [
      "You need to understand the word in context to use it correctly.",
    ],
    level: "B1",
  },
  {
    word: "entire",
    translation_tr: "tüm; bütün",
    definition_en: "whole; with nothing left out",
    example_sentences: [
      "She read the entire book in one weekend.",
    ],
    level: "B1",
  },
  {
    word: "bring",
    translation_tr: "getirmek",
    definition_en: "to carry something to a place",
    example_sentences: [
      "Could you bring your laptop to the meeting tomorrow?",
    ],
    level: "B1",
  },
  {
    word: "provider",
    translation_tr: "sağlayıcı; (internet) operatör",
    definition_en: "a company or person that supplies a service",
    example_sentences: [
      "We switched to a cheaper internet provider last year.",
    ],
    level: "B1",
  },
  {
    word: "fetch",
    translation_tr: "gidip getirmek; çekmek (veri)",
    definition_en: "to go and bring back; or to retrieve data",
    example_sentences: [
      "The dog ran across the field to fetch the ball.",
    ],
    level: "B1",
  },
  {
    word: "less",
    translation_tr: "daha az",
    definition_en: "a smaller amount (uncountable)",
    example_sentences: [
      "We should use less sugar in this recipe.",
    ],
    level: "B1",
  },
  {
    word: "since",
    translation_tr: "-den beri; çünkü",
    definition_en: "from a time in the past until now; or because",
    example_sentences: [
      "I haven't seen her since Monday.",
    ],
    level: "B1",
  },
  {
    word: "pre-loaded",
    translation_tr: "önceden yüklenmiş",
    definition_en: "already installed or loaded before use",
    example_sentences: [
      "The phone comes pre-loaded with a few useful apps.",
    ],
    level: "B1",
  },
  {
    word: "more often",
    translation_tr: "daha sık",
    definition_en: "more frequently",
    example_sentences: [
      "You should call your grandparents more often.",
    ],
    level: "B1",
  },
  {
    word: "snippets",
    translation_tr: "kısa parçalar; kod parçacıkları",
    definition_en: "small pieces of text or code",
    example_sentences: [
      "She copied a few code snippets from the documentation.",
    ],
    level: "B1",
  },
  {
    word: "inside",
    translation_tr: "içinde; içeride",
    definition_en: "in or within something",
    example_sentences: [
      "The keys are inside the top drawer.",
    ],
    level: "B1",
  },
  {
    word: "instead",
    translation_tr: "bunun yerine; yerine",
    definition_en: "in place of someone or something",
    example_sentences: [
      "Let's take the train instead of driving.",
    ],
    level: "B1",
  },
  {
    word: "visualizations",
    translation_tr: "görselleştirmeler",
    definition_en: "charts or graphs that show data visually",
    example_sentences: [
      "The report includes clear visualizations of last year's sales.",
    ],
    level: "B1",
  },
  {
    word: "execution",
    translation_tr: "yürütme; çalıştırma; infaz",
    definition_en: "the process of carrying out a plan or task",
    example_sentences: [
      "The execution of the plan went smoothly from start to finish.",
    ],
    level: "B1",
  },
  {
    word: "egress",
    translation_tr: "çıkış; (ağ) giden trafik",
    definition_en: "the action of going out; exit; outbound network traffic",
    example_sentences: [
      "Fire egress routes must be clearly marked in every building.",
    ],
    level: "B1",
  },
  {
    word: "perform",
    translation_tr: "gerçekleştirmek; yapmak; performans göstermek",
    definition_en: "to do a task; to act or perform",
    example_sentences: [
      "The team will perform better with more practice.",
    ],
    level: "B1",
  },
  {
    word: "moved",
    translation_tr: "taşındı; (moved) duygulandı",
    definition_en: "past of move — changed location or was emotionally touched",
    example_sentences: [
      "We moved to a new apartment last month.",
    ],
    level: "B1",
  },
  {
    word: "deploy",
    translation_tr: "dağıtmak; yayınlamak; konuşlandırmak (yazılım)",
    definition_en: "to put software or troops into position for use",
    example_sentences: [
      "They deploy the new version to production every Friday.",
    ],
    level: "B1",
  },
  {
    word: "passed",
    translation_tr: "geçmek; vermek; iletilmek (passed)",
    definition_en: "past of pass — succeeded, gave, or went past",
    example_sentences: [
      "She passed the exam with a very high score.",
    ],
    level: "B1",
  },
];

const raw = readFileSync(path, "utf8");
const data = JSON.parse(raw);
const seen = new Set(data.map((x) => String(x.word).toLowerCase().trim()));
let added = 0;
for (const row of additions) {
  const key = row.word.toLowerCase().trim();
  if (seen.has(key)) continue;
  seen.add(key);
  data.push({
    word: row.word,
    translation_tr: row.translation_tr,
    definition_en: row.definition_en,
    example_sentences: row.example_sentences,
    level: row.level,
  });
  added++;
}
writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(`Merged handwritten list: added ${added} new words. Total: ${data.length}`);
