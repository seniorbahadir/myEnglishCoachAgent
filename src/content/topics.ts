import type { TopicItem, UnitMeta } from "../types";
import { UNIT1_GRAMMAR_BODY } from "./unit1Grammar";

export const UNITS: UnitMeta[] = [
  { id: "unit1", label: "Unit 1" },
  { id: "unit2", label: "Unit 2" },
  { id: "unit3", label: "Unit 3" },
  { id: "unit4", label: "Unit 4" },
  { id: "unit5", label: "Unit 5" },
  { id: "unit6", label: "Unit 6" },
  { id: "unit7", label: "Unit 7" },
  { id: "unit8", label: "Unit 8" },
];

const PLACEHOLDER = `Bu ünite için içerik yakında eklenecek.

İstersen metni buraya ekleyebilirsin; uygulama güncellemesiyle birlikte güncellenebilir.`;

function unitBody(explanation: string, questions: string) {
  return `[EXPLANATION]\n${explanation.trim()}\n\n[QUESTIONS]\n${questions.trim()}`;
}

const UNIT2_BODY = unitBody(
  `
### Module 1 — At the Bank (Polite requests: would + like)
- “Would you like to …?” ile kibar istek bildirirsin.
- Olumsuz hali: “Wouldn’t you like to …?”
- Sık yapı: “I would like to + infinitive” (Ben … isterim).

### Module 2 — Jobs in Banking (Relative pronouns: that / which / who / whose / where)
- Relative pronoun’lar iki parçayı bağlar:
  - that / which (eşyalar/şeyler için)
  - who / whose (insanlar ve sahiplik için)
  - where (yer için)
- Cümle içindeki rolüne göre doğru olanı seçersin (özne/tümleç).

### Module 3 — Budgeting (in order to / so that / in case)
- “in order to” ve “so that” amaç bildirir.
- “in case” olası bir duruma karşı önlem/tedbir söyler.

### Module 4 — Financial Advice (who / where / whose / whom)
- “who/whom/whose/where” gibi formlar, “kim/nerede/kimin/neyin…” anlamlarını netleştirir.
- Özellikle “so that / in order to / in case” ile birlikte doğru soru kalıbını seçmek önemlidir.
`,
  `
1. What would you like to drink?
2. Where would you like to go for your honeymoon?
3. Would you like to open an account?
4. What type of account would you like to open?
5. What would the manager do in your situation?
6. Complete the dialogue: Do you have any form of identification, sir?
7. Choose the correct relative pronoun: “a place ___ I can open an account”
8. Choose the correct relative pronoun: “the person ___ helps customers”
9. Make a sentence with “in order to”: “I study every day ___ (pass the exam).”
10. Make a sentence with “in case”: “Take an umbrella ___ (it rains).”
`
);

const UNIT3_BODY = unitBody(
  `
### Module 1 — Different Genres (Past events: when … / ago)
- Geçmişte ilk kez yapılan şeyleri “when” ile sorup cevaplayabilirsin.
- “years ago / last night / last summer” gibi zaman ifadeleri Past Simple’ı işaret eder.

### Module 2 — A Good Story (Time conjunctions + used to)
- “while / when / before / after” gibi zaman bağlaçlarını kullan.
- “used to” geçmişte olan ama şimdi olmayan alışkanlıklar için kullanılır.
  - “didn’t use to” = eskiden yapmazdım / yapmazdı

### Module 3 — Getting into Acting (Past Continuous: while + action)
- Aynı anda olan iki eylem için “while” + Past Continuous kullanılır.
- Sık kalıp: “While I was …, I …”

### Module 4 — Types of Films (Adjectives & adverbs / -ly)
- “adjective” (sıfat) isimleri açıklar: “a scary movie”
- “adverb” (zarf) fiilleri açıklar: “the movie is frightening / runs quickly”
`,
  `
1. When did he write his first novel?
2. You watched TV all night long. Write it using Past Simple.
3. While she was cooking, her husband slipped. (complete with the verbs in parentheses)
4. Rewrite with “used to”: “I was very fat when I was a child.”
5. Rewrite with “used to”: “I didn’t play the flute until three years ago.”
6. Write a “while” sentence: “A bright light was shining through the window when she screamed.”
7. Fill in: “The children were playing snowball when ___ (continue) the snow.”
8. Choose the correct form (adj/adv): “It was a ___ movie.” vs “He acted ___.”
9. Make a sentence with “when”: “He fell and broke his leg when …”
10. Make a sentence with “before”: “I had dinner before …”
`
);

const UNIT4_BODY = unitBody(
  `
### Module 1 — New Zealand (Advice / offers with will + prompts)
- “Your friend feels bad…” gibi durumlarda teklif/yardım kalıpları kullanılır.
- Genellikle: “I’ll / I promise I’ll …” gibi geleceğe yönelik söz verirsin.

### Module 2 — Caribbean Cruise (Going to for plans)
- “going to” yakın plan / niyet için kullanılır.
- Cümle kurarken fiilleri prompt’taki sıraya göre yerleştir.

### Module 3 — Madagascar (Collocations with get)
- “get + adjective” ile durum değişimini anlatır:
  - get frightened / get nervous / get tired gibi.

### Module 4 — Vietnam (Future forms: present continuous / future meaning)
- Sabit program/plan varsa present continuous kullanılabilir.
- Satırları okuyup doğru future form’u seç: leaving / going to / will.
`,
  `
1. Your friend feels bad. Some water would do her harm. What do you say?
2. Your friend needs some money. What do you say? (lend)
3. You have too much homework to do. What do you ask your friend? (help)
4. Your friend is 29 years old now. What will be true next birthday? (be 30)
5. You want to have a plan for reading. What do you say using “going to”?
6. You are studying law at university. Say it using “going to” / future meaning.
7. Choose the right “get” collocation: “I was ___ when I saw the spider.”
8. Choose the right “get” collocation: “She gets ___ about it.” (nervous / excited)
9. Make a future sentence with present continuous: “The train ___ in 20 minutes.”
10. Make a question: “What time are you leaving in the morning?”
`
);

const UNIT5_BODY = unitBody(
  `
### Module 1 — The Red Cross (Present Perfect: have + past participle)
- “have/has + V3” ile geçmişten şimdiye uzanan deneyimi anlatırsın.
- “ever / never / already / just” gibi sinyaller kullanılır.

### Module 2 — Seeing a Doctor (Present Perfect Continuous: have been + V-ing)
- “since / for” ile süreyi anlat.
- Yakın zamanda başlayan ve devam eden durumları anlatır.

### Module 3 — Staying in Hospital (already / yet / just)
- “already” genelde olumlu cümlede gelir.
- “yet” soru/olumsuzda sık kullanılır.
- “just” = az önce.

### Module 4 — Hospital Policies (Perfect vs Past Simple)
- Bazı durumlarda:
  - “present perfect” deneyim/sonuç (hasta oldu mu?)
  - “past simple” bitmiş geçmiş (o gün ne yaptı?)
  ayrımını doğru yapmak gerekir.
`,
  `
1. Mark has ___ (see) many interesting places. (Use present perfect)
2. Has your best friend ever ___ (fly) before?
3. Have you ever ___ (think) about doing volunteer work?
4. How long have you been learning English?
5. She has been ___ (ache) all night. (Use present perfect continuous)
6. He ___ (walk) in the rain for an hour. (present perfect continuous)
7. Have you arrived at the hospital yet? (use already/yet)
8. Complete: Where has the nurse gone? She ___ (just / leave).
9. Complete: The nurse ___ (give / medication / yet)?
10. Choose correct tense: “I’ve already taken the medicine.” vs “I took the medicine yesterday.”
`
);

const UNIT6_BODY = unitBody(
  `
### Module 3 — The Cashier (Question tags: auxiliary + not)
- Question tag’lerde yardımcı fiilini kullan.
- “doesn’t it / isn’t he / can she …” gibi yapılar.

### Module 4 — The Manager (Causative: have / get + past participle)
- “have/get something done” başkasına yaptırmak demektir.
- Örn: “I must have my car repaired.”
- Dialoglarda:
  - “had decorated / got repaired” gibi formlar.
`,
  `
1. The Sun rises from the East, ___? (tag)
2. Jack has been unemployed, ___? (tag)
3. She can manage her finances well, ___? (tag)
4. The thief admitted stealing the ring, ___? (tag)
5. Your brother wasn’t able to pass his finals, ___? (tag)
6. I must have my car ___ (repair). (causative)
7. I will show you the pictures after I get the film ___ (develop). (causative)
8. Rewrite with causative: “They built their new house.” → “They had …”
9. Dialog: “Did you decorate the office yourself?” → “No, I ___ the office decorated.”
10. Dialog: “Who made that dress?” → “No, I ___ by the dressmaker.”
`
);

export const TOPICS: TopicItem[] = [
  {
    id: "unit1-grammar",
    unitId: "unit1",
    title:
      "GRAMER: Present Simple & Continuous · Stative verbs · Kelime konuları",
    body: unitBody(
      UNIT1_GRAMMAR_BODY,
      `
1. Do you ever buy second-hand goods?
2. Does she work in an office?
3. How often does he go shopping?
4. Are they working in the bank?
5. Is she selling her car?
6. What are you doing right now?
7. Where are you planning to go this evening?
8. Why is she selling her car?
      `
    ),
  },
  {
    id: "unit2",
    unitId: "unit2",
    title: "Unit 2 — Finances (Konu Anlatımı & Ünite Soruları)",
    body: UNIT2_BODY,
  },
  {
    id: "unit3",
    unitId: "unit3",
    title: "Unit 3 — Money / Stories (Konu Anlatımı & Ünite Soruları)",
    body: UNIT3_BODY,
  },
  {
    id: "unit4",
    unitId: "unit4",
    title: "Unit 4 — Travel / Plans (Konu Anlatımı & Ünite Soruları)",
    body: UNIT4_BODY,
  },
  {
    id: "unit5",
    unitId: "unit5",
    title: "Unit 5 — Health / Hospital (Konu Anlatımı & Ünite Soruları)",
    body: UNIT5_BODY,
  },
  {
    id: "unit6",
    unitId: "unit6",
    title: "Unit 6 — Service Jobs (Konu Anlatımı & Ünite Soruları)",
    body: UNIT6_BODY,
  },
  {
    id: "unit7-empty",
    unitId: "unit7",
    title: "Unit 7 — içerik eklenecek",
    body: PLACEHOLDER,
  },
  {
    id: "unit8-empty",
    unitId: "unit8",
    title: "Unit 8 — içerik eklenecek",
    body: PLACEHOLDER,
  },
];

export function getTopicById(id: string): TopicItem | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function getTopicSections(): {
  title: string;
  unitId: string;
  data: TopicItem[];
}[] {
  return UNITS.map((u) => ({
    title: u.label,
    unitId: u.id,
    data: TOPICS.filter((t) => t.unitId === u.id),
  }));
}
