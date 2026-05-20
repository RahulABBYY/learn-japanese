// Core N5 grammar points. Hand-authored — extend by appending entries.
// Each point: 1 explanation, 3-5 examples, 5 practice questions.

export interface GrammarExample {
  jp: string;
  romaji: string;
  english: string;
  note?: string;
}

export type GrammarQuestionType = "mcq" | "fill";

export interface GrammarQuestion {
  id: string;
  type: GrammarQuestionType;
  prompt: string;
  correctAnswer: string;
  options?: string[];
  explanation?: string;
}

export interface GrammarPoint {
  id: string;
  title: string;
  pattern: string;
  summary: string;
  explanation: string;
  examples: GrammarExample[];
  practice: GrammarQuestion[];
  tags: string[];
}

export const GRAMMAR_N5: GrammarPoint[] = [
  {
    id: "desu",
    title: "です — copula",
    pattern: "Noun + です",
    summary: "Polite \"X is Y\" — attaches です to a noun or na-adjective.",
    explanation:
      "です is the polite copula. It comes at the end of a sentence and means \"is/am/are\" when the predicate is a noun or na-adjective. " +
      "The question form is ですか (the sentence-final か turns any statement into a question without changing word order). " +
      "Negative is じゃありません / ではありません. Past is でした. Past negative is じゃありませんでした.",
    examples: [
      {
        jp: "私は学生です。",
        romaji: "Watashi wa gakusei desu.",
        english: "I am a student.",
        note: "私 (watashi) = I; は marks the topic; 学生 (gakusei) = student.",
      },
      {
        jp: "あれは何ですか。",
        romaji: "Are wa nan desu ka.",
        english: "What is that (over there)?",
        note: "何 reads なに but becomes なん before です/だ.",
      },
      {
        jp: "彼は先生じゃありません。",
        romaji: "Kare wa sensei ja arimasen.",
        english: "He is not a teacher.",
        note: "じゃ is the casual contraction of では.",
      },
      {
        jp: "昨日は休みでした。",
        romaji: "Kinou wa yasumi deshita.",
        english: "Yesterday was a day off.",
        note: "でした = past affirmative.",
      },
    ],
    practice: [
      {
        id: "desu-q1",
        type: "mcq",
        prompt: "Complete: 私は会社員＿＿。 (I am a company employee.)",
        correctAnswer: "です",
        options: ["です", "ます", "じゃ", "でした"],
        explanation: "Plain present polite of a noun predicate = です.",
      },
      {
        id: "desu-q2",
        type: "mcq",
        prompt: "Make a question: \"これは何＿\"",
        correctAnswer: "ですか",
        options: ["ですか", "ましたか", "ですよ", "でしたか"],
        explanation: "Sentence-final か turns the statement into a question.",
      },
      {
        id: "desu-q3",
        type: "fill",
        prompt: "He is not a doctor. → 彼は医者＿＿＿＿＿＿。 (one common form)",
        correctAnswer: "じゃありません",
        explanation: "Casual contracted polite negative. ではありません also accepted.",
      },
      {
        id: "desu-q4",
        type: "fill",
        prompt: "Yesterday was Saturday. → 昨日は土曜日＿＿＿＿。",
        correctAnswer: "でした",
        explanation: "Past affirmative copula.",
      },
      {
        id: "desu-q5",
        type: "mcq",
        prompt: "What's wrong: 「彼は先生ですじゃありません。」",
        correctAnswer: "Can't use です and じゃありません together",
        options: [
          "Can't use です and じゃありません together",
          "Missing は",
          "彼 should be 彼女",
          "Nothing wrong",
        ],
        explanation: "です (affirmative) and じゃありません (negative) cannot both appear. Pick one.",
      },
    ],
    tags: ["copula", "polite", "core"],
  },
  {
    id: "masu",
    title: "ます — polite verb form",
    pattern: "Verb-stem + ます",
    summary: "Standard polite present/future verb ending.",
    explanation:
      "ます attaches to the verb stem to form the polite present/future. Negative is ません. Past is ました. Past negative is ませんでした. " +
      "For Group 1 (godan) verbs: drop the final -u, append -i + ます (kak-u → kak-i-masu). " +
      "For Group 2 (ichidan): drop る + ます (tabe-ru → tabe-masu). " +
      "Irregulars: する → します, 来る → 来ます.",
    examples: [
      {
        jp: "毎日コーヒーを飲みます。",
        romaji: "Mainichi koohii o nomimasu.",
        english: "I drink coffee every day.",
        note: "飲む (nomu) → 飲みます (nomimasu).",
      },
      {
        jp: "明日学校へ行きません。",
        romaji: "Ashita gakkou e ikimasen.",
        english: "I won't go to school tomorrow.",
        note: "行く (iku) → 行きません (ikimasen).",
      },
      {
        jp: "昨日ラーメンを食べました。",
        romaji: "Kinou raamen o tabemashita.",
        english: "I ate ramen yesterday.",
        note: "食べる (taberu) → 食べました (tabemashita).",
      },
      {
        jp: "宿題をしませんでした。",
        romaji: "Shukudai o shimasendeshita.",
        english: "I didn't do my homework.",
        note: "する → しません + でした. The で here is part of でした, not the particle で.",
      },
    ],
    practice: [
      {
        id: "masu-q1",
        type: "mcq",
        prompt: "Conjugate 書く (kaku, \"to write\") to polite present.",
        correctAnswer: "書きます",
        options: ["書きます", "書ます", "書るます", "書みます"],
        explanation: "Godan: replace -u with -i, then add ます. kak-u → kak-i + ます.",
      },
      {
        id: "masu-q2",
        type: "mcq",
        prompt: "Conjugate 食べる (taberu) to polite past.",
        correctAnswer: "食べました",
        options: ["食べました", "食べた", "食べりました", "食べります"],
        explanation: "Ichidan: drop る, add ました.",
      },
      {
        id: "masu-q3",
        type: "fill",
        prompt: "I don't drink alcohol. → お酒を＿＿＿＿＿。",
        correctAnswer: "飲みません",
        explanation: "飲む → 飲みません (polite negative).",
      },
      {
        id: "masu-q4",
        type: "fill",
        prompt: "Polite past negative of する (to do): ＿＿＿＿＿＿＿＿",
        correctAnswer: "しませんでした",
        explanation: "する is irregular: します / しません / しました / しませんでした.",
      },
      {
        id: "masu-q5",
        type: "mcq",
        prompt: "Which is correct: 'I came': 来ます / 来ました / 来りました ?",
        correctAnswer: "来ました",
        options: ["来ました", "来ます", "来りました", "来りました"],
        explanation: "来る is irregular but its ます-stem is 来 (き), past = 来ました (kimashita).",
      },
    ],
    tags: ["verb", "polite", "core"],
  },
  {
    id: "wa",
    title: "は — topic particle",
    pattern: "Topic + は + ...",
    summary: "Marks the topic of the sentence — \"as for X\".",
    explanation:
      "は (written but pronounced \"wa\") marks the TOPIC of the sentence — what the rest of the sentence is about. " +
      "It is NOT the subject marker (that's が). は often translates as \"as for ...\". " +
      "は is the right choice when introducing or contrasting topics, or for general statements.",
    examples: [
      {
        jp: "私は日本人です。",
        romaji: "Watashi wa nihonjin desu.",
        english: "I am Japanese. (As for me, I'm Japanese.)",
        note: "Topic = 私.",
      },
      {
        jp: "東京は大きいです。",
        romaji: "Toukyou wa ookii desu.",
        english: "Tokyo is big.",
        note: "Topic = Tokyo.",
      },
      {
        jp: "コーヒーは飲みますが、お茶は飲みません。",
        romaji: "Koohii wa nomimasu ga, ocha wa nomimasen.",
        english: "I drink coffee, but I don't drink tea.",
        note: "Two は's set up a contrast.",
      },
    ],
    practice: [
      {
        id: "wa-q1",
        type: "fill",
        prompt: "Fill the topic particle: 田中さん＿先生です。",
        correctAnswer: "は",
        explanation: "Tanaka-san is the topic.",
      },
      {
        id: "wa-q2",
        type: "mcq",
        prompt: "Which particle introduces a topic?",
        correctAnswer: "は",
        options: ["は", "が", "を", "に"],
        explanation: "は marks topic. が marks subject; the two are distinct.",
      },
      {
        id: "wa-q3",
        type: "fill",
        prompt: "Contrast: I like cats, but I don't like dogs. 猫＿好きですが、犬＿好きじゃありません。",
        correctAnswer: "は",
        explanation: "Both blanks take は — classic contrastive usage.",
      },
      {
        id: "wa-q4",
        type: "mcq",
        prompt: "How is は (topic particle) pronounced?",
        correctAnswer: "wa",
        options: ["wa", "ha", "ba", "pa"],
        explanation: "Written は but pronounced wa when used as a particle.",
      },
      {
        id: "wa-q5",
        type: "mcq",
        prompt: "What does \"私は学生です\" most directly mean?",
        correctAnswer: "As for me, I am a student.",
        options: [
          "As for me, I am a student.",
          "I make students.",
          "I see a student.",
          "I have students.",
        ],
        explanation: "は = \"as for ___\", noun + です = \"is a ___\".",
      },
    ],
    tags: ["particle", "topic", "core"],
  },
  {
    id: "ga",
    title: "が — subject particle",
    pattern: "Subject + が + verb/adjective",
    summary: "Marks the grammatical subject, especially in new info or focus.",
    explanation:
      "が marks the subject of a verb or adjective. Use が (not は) when:\n" +
      "  • Introducing new information or pointing out (\"There IS a cat over there.\")\n" +
      "  • Answering a who/what question (the answer takes が)\n" +
      "  • With certain verbs/adjectives like ある/いる, 好き, 上手, わかる.",
    examples: [
      {
        jp: "猫がいます。",
        romaji: "Neko ga imasu.",
        english: "There is a cat.",
        note: "New info — the cat's existence is news.",
      },
      {
        jp: "誰が来ましたか。",
        romaji: "Dare ga kimashita ka.",
        english: "Who came?",
        note: "誰 = who. Who/what questions take が.",
      },
      {
        jp: "私は寿司が好きです。",
        romaji: "Watashi wa sushi ga suki desu.",
        english: "I like sushi.",
        note: "好き takes が, not を. 私 is topic (は); 寿司 is what's liked (が).",
      },
    ],
    practice: [
      {
        id: "ga-q1",
        type: "fill",
        prompt: "Fill: 部屋に犬＿います。",
        correctAnswer: "が",
        explanation: "Existence sentences with いる / ある take が for the existing thing.",
      },
      {
        id: "ga-q2",
        type: "mcq",
        prompt: "Choose: I like coffee. 私は コーヒー___ 好きです。",
        correctAnswer: "が",
        options: ["が", "を", "に", "で"],
        explanation: "好き takes が, not を — a very common N5 trap.",
      },
      {
        id: "ga-q3",
        type: "mcq",
        prompt: "Who answered? Pattern: 誰＿答えましたか。 — A: 田中さん＿答えました。",
        correctAnswer: "が / が",
        options: ["が / が", "は / は", "は / が", "を / は"],
        explanation: "Who-questions and their answers both take が.",
      },
      {
        id: "ga-q4",
        type: "fill",
        prompt: "I understand Japanese. 私は日本語＿わかります。",
        correctAnswer: "が",
        explanation: "わかる takes が — the language you understand is grammatically the subject.",
      },
      {
        id: "ga-q5",
        type: "mcq",
        prompt: "True/False: は and が are interchangeable.",
        correctAnswer: "False",
        options: ["True", "False"],
        explanation: "は = topic, が = subject. Different roles — see [[wa]] vs [[ga]].",
      },
    ],
    tags: ["particle", "subject", "core"],
  },
  {
    id: "wo",
    title: "を — object particle",
    pattern: "Noun + を + transitive verb",
    summary: "Marks the direct object of a transitive verb.",
    explanation:
      "を (pronounced \"o\") marks the direct object — the thing being acted upon by a transitive verb. " +
      "For motion verbs of traversal (歩く, 走る, 渡る, 飛ぶ), を can also mark the path or area traversed.",
    examples: [
      {
        jp: "本を読みます。",
        romaji: "Hon o yomimasu.",
        english: "I read a book.",
      },
      {
        jp: "りんごを食べました。",
        romaji: "Ringo o tabemashita.",
        english: "I ate an apple.",
      },
      {
        jp: "公園を散歩します。",
        romaji: "Kouen o sanpo shimasu.",
        english: "I take a walk in the park.",
        note: "を with a motion verb marks the path traversed.",
      },
    ],
    practice: [
      {
        id: "wo-q1",
        type: "fill",
        prompt: "I drink water. → 水＿飲みます。",
        correctAnswer: "を",
        explanation: "飲む is transitive; the thing drunk takes を.",
      },
      {
        id: "wo-q2",
        type: "mcq",
        prompt: "How is the particle を pronounced?",
        correctAnswer: "o",
        options: ["o", "wo", "yo", "u"],
        explanation: "Modern Japanese pronounces を as \"o\".",
      },
      {
        id: "wo-q3",
        type: "fill",
        prompt: "Walking down the street: 道＿歩きます。",
        correctAnswer: "を",
        explanation: "Path of motion — を, not に or で.",
      },
      {
        id: "wo-q4",
        type: "mcq",
        prompt: "Which is the direct object: 私はパンを食べます。",
        correctAnswer: "パン",
        options: ["私", "は", "パン", "食べます"],
        explanation: "パン (bread) takes を, so it's the object.",
      },
      {
        id: "wo-q5",
        type: "mcq",
        prompt: "Pick the WRONG particle: コーヒー__作ります。 (\"to make coffee\")",
        correctAnswer: "に",
        options: ["を", "に", "は"],
        explanation: "を (or は in contrast) is right; に means \"into / to\" and is wrong here.",
      },
    ],
    tags: ["particle", "object", "core"],
  },
  {
    id: "ni",
    title: "に — location / destination / time",
    pattern: "Various — see explanation",
    summary: "Multi-purpose particle: location of existence, destination, time, indirect object.",
    explanation:
      "に has several N5 uses:\n" +
      "  1. Location of existence with ある / いる: 部屋にテレビがあります。\n" +
      "  2. Destination with motion verbs 行く / 来る / 帰る: 学校に行きます。 (へ is also OK)\n" +
      "  3. Specific time point: 7時に起きます。\n" +
      "  4. Indirect object / recipient: 友達に手紙を書きました。",
    examples: [
      {
        jp: "机の上に本があります。",
        romaji: "Tsukue no ue ni hon ga arimasu.",
        english: "There is a book on the desk.",
        note: "Location of existence.",
      },
      {
        jp: "明日東京に行きます。",
        romaji: "Ashita Toukyou ni ikimasu.",
        english: "I'll go to Tokyo tomorrow.",
        note: "Destination.",
      },
      {
        jp: "毎日6時に起きます。",
        romaji: "Mainichi rokuji ni okimasu.",
        english: "I wake up at 6 every day.",
        note: "Specific time point.",
      },
      {
        jp: "母にプレゼントをあげました。",
        romaji: "Haha ni purezento o agemashita.",
        english: "I gave my mom a present.",
        note: "Indirect object.",
      },
    ],
    practice: [
      {
        id: "ni-q1",
        type: "fill",
        prompt: "I get up at 7 o'clock. 7時＿起きます。",
        correctAnswer: "に",
        explanation: "Specific time point — に.",
      },
      {
        id: "ni-q2",
        type: "mcq",
        prompt: "Choose for destination: 私は会社＿行きます。",
        correctAnswer: "に",
        options: ["に", "を", "で", "が"],
        explanation: "に or へ both work for destination of motion. に is more common.",
      },
      {
        id: "ni-q3",
        type: "mcq",
        prompt: "Which particle for \"every day\" (毎日)?",
        correctAnswer: "(no particle)",
        options: ["に", "で", "を", "(no particle)"],
        explanation: "Relative-time words like 毎日, 今日, 明日 take no particle.",
      },
      {
        id: "ni-q4",
        type: "fill",
        prompt: "There's a cat in the room. 部屋＿猫がいます。",
        correctAnswer: "に",
        explanation: "Location of existence — に with ある/いる.",
      },
      {
        id: "ni-q5",
        type: "fill",
        prompt: "I'll give it to Tanaka-san. 田中さん＿あげます。",
        correctAnswer: "に",
        explanation: "Indirect object/recipient takes に.",
      },
    ],
    tags: ["particle", "core"],
  },
  {
    id: "de",
    title: "で — means / location of action",
    pattern: "Noun + で + verb",
    summary: "How / where an action happens (not where something exists).",
    explanation:
      "で has two main N5 uses:\n" +
      "  1. Location of an ACTION (vs. に which is location of existence): 図書館で勉強します。\n" +
      "  2. Means / tool / method: 鉛筆で書きます。 (with a pencil) 電車で行きます。 (by train)",
    examples: [
      {
        jp: "レストランで昼ご飯を食べました。",
        romaji: "Resutoran de hirugohan o tabemashita.",
        english: "I ate lunch at a restaurant.",
        note: "Location of action.",
      },
      {
        jp: "バスで学校に行きます。",
        romaji: "Basu de gakkou ni ikimasu.",
        english: "I go to school by bus.",
        note: "Means of transport.",
      },
      {
        jp: "日本語で話してください。",
        romaji: "Nihongo de hanashite kudasai.",
        english: "Please speak in Japanese.",
        note: "Language as a tool.",
      },
    ],
    practice: [
      {
        id: "de-q1",
        type: "fill",
        prompt: "I study at the library. 図書館＿勉強します。",
        correctAnswer: "で",
        explanation: "Location of action — で.",
      },
      {
        id: "de-q2",
        type: "mcq",
        prompt: "Choose for means: 新幹線＿行きます。 (\"by Shinkansen\")",
        correctAnswer: "で",
        options: ["で", "に", "を", "から"],
        explanation: "Means of transport: で.",
      },
      {
        id: "de-q3",
        type: "mcq",
        prompt: "Location of EXISTENCE vs ACTION: 教室＿先生がいます。",
        correctAnswer: "に",
        options: ["に", "で", "を", "が"],
        explanation: "Existence with いる → に, NOT で.",
      },
      {
        id: "de-q4",
        type: "fill",
        prompt: "I write with a pen. ペン＿書きます。",
        correctAnswer: "で",
        explanation: "Tool/means → で.",
      },
      {
        id: "de-q5",
        type: "mcq",
        prompt: "Which is the location of an action? 部屋＿勉強します vs 部屋＿テレビがあります",
        correctAnswer: "勉強します with で; テレビがあります with に",
        options: [
          "勉強します with で; テレビがあります with に",
          "Both で",
          "Both に",
          "勉強します with に; テレビがあります with で",
        ],
        explanation: "Studying = action → で. TV existing = existence → に.",
      },
    ],
    tags: ["particle", "core"],
  },
  {
    id: "te-form",
    title: "て-form — linking actions",
    pattern: "Verb-て + (next clause)",
    summary: "Connects two actions, requests, ongoing states, and more.",
    explanation:
      "The て-form is a verb form ending in -て (or -で). It links clauses and is the gateway to many N5 patterns: " +
      "てください (please do), ています (am doing), てもいいですか (may I), て (and then).\n" +
      "Conjugation by last syllable of the dictionary form (Group 1):\n" +
      "  う/つ/る → って   ex. 待つ → 待って\n" +
      "  む/ぶ/ぬ → んで   ex. 飲む → 飲んで\n" +
      "  く → いて          ex. 書く → 書いて   (行く is irregular → 行って)\n" +
      "  ぐ → いで          ex. 泳ぐ → 泳いで\n" +
      "  す → して          ex. 話す → 話して\n" +
      "Group 2: drop る, add て (食べる → 食べて). Irregulars: する → して, 来る → 来て.",
    examples: [
      {
        jp: "朝起きて、コーヒーを飲みます。",
        romaji: "Asa okite, koohii o nomimasu.",
        english: "I wake up in the morning and drink coffee.",
        note: "Two sequential actions.",
      },
      {
        jp: "ちょっと待ってください。",
        romaji: "Chotto matte kudasai.",
        english: "Please wait a moment.",
        note: "て + ください = polite request.",
      },
      {
        jp: "今、本を読んでいます。",
        romaji: "Ima, hon o yonde imasu.",
        english: "I'm reading a book right now.",
        note: "て + います = present continuous.",
      },
    ],
    practice: [
      {
        id: "te-q1",
        type: "fill",
        prompt: "て-form of 書く (kaku) is ___?",
        correctAnswer: "書いて",
        explanation: "く → いて. 書く → 書いて.",
      },
      {
        id: "te-q2",
        type: "fill",
        prompt: "て-form of 食べる (taberu) is ___?",
        correctAnswer: "食べて",
        explanation: "Ichidan: drop る, add て.",
      },
      {
        id: "te-q3",
        type: "mcq",
        prompt: "て-form of 行く (iku)?",
        correctAnswer: "行って",
        options: ["行って", "行いて", "行きて", "行んで"],
        explanation: "行く is IRREGULAR. Don't follow the く → いて rule for this one.",
      },
      {
        id: "te-q4",
        type: "mcq",
        prompt: "\"Please eat\" =",
        correctAnswer: "食べてください",
        options: ["食べてください", "食べますください", "食べるください", "食べたください"],
        explanation: "て-form + ください = polite request.",
      },
      {
        id: "te-q5",
        type: "fill",
        prompt: "\"I am studying right now.\" 今勉強＿＿＿＿＿＿。",
        correctAnswer: "しています",
        explanation: "する → して + います.",
      },
    ],
    tags: ["verb", "te-form", "core"],
  },
  {
    id: "tai",
    title: "～たい — want to do",
    pattern: "Verb-stem + たい",
    summary: "Expresses the speaker's desire to do something.",
    explanation:
      "Attach たい to the ます-stem to mean \"want to do (the verb)\". " +
      "The resulting form behaves like an い-adjective (negative: たくない; past: たかった). " +
      "Direct object can take either を or が; が is slightly more emphatic about the thing wanted. " +
      "Used for FIRST-person desire only — for someone else's desire use ～たがる or 欲しい.",
    examples: [
      {
        jp: "寿司を食べたいです。",
        romaji: "Sushi o tabetai desu.",
        english: "I want to eat sushi.",
      },
      {
        jp: "京都へ行きたいです。",
        romaji: "Kyouto e ikitai desu.",
        english: "I want to go to Kyoto.",
      },
      {
        jp: "コーヒーは飲みたくないです。",
        romaji: "Koohii wa nomitakunai desu.",
        english: "I don't want to drink coffee.",
        note: "たい → たくない (negative). は marks contrast.",
      },
    ],
    practice: [
      {
        id: "tai-q1",
        type: "fill",
        prompt: "I want to drink tea. → お茶を飲＿＿です。",
        correctAnswer: "みたい",
        explanation: "飲む → 飲み (stem) → 飲みたい.",
      },
      {
        id: "tai-q2",
        type: "mcq",
        prompt: "Negative of 食べたい (\"want to eat\"):",
        correctAnswer: "食べたくない",
        options: ["食べたくない", "食べたじゃない", "食べないたい", "食べなかった"],
        explanation: "たい acts like an い-adj — drop い, add くない.",
      },
      {
        id: "tai-q3",
        type: "fill",
        prompt: "I wanted to go. → 行＿＿＿＿です。",
        correctAnswer: "きたかった",
        explanation: "行きたい → 行きたかった (past).",
      },
      {
        id: "tai-q4",
        type: "mcq",
        prompt: "Whose desire can たい directly express?",
        correctAnswer: "Speaker (first person)",
        options: [
          "Speaker (first person)",
          "Anyone",
          "Third person only",
          "The listener (second person)",
        ],
        explanation: "Plain たい is for first-person desire (or in questions, the listener's). Use たがる for others.",
      },
      {
        id: "tai-q5",
        type: "mcq",
        prompt: "Which is correct: \"I don't want to study today.\"",
        correctAnswer: "今日は勉強したくないです",
        options: [
          "今日は勉強したくないです",
          "今日は勉強したいないです",
          "今日は勉強しないたいです",
          "今日は勉強しなかったです",
        ],
        explanation: "する → し (stem) → したい → したくない.",
      },
    ],
    tags: ["verb", "desire", "core"],
  },
  {
    id: "kara-made",
    title: "から / まで — from / until",
    pattern: "X から Y まで",
    summary: "Express a range: \"from X to Y\" for places, times, or sequences.",
    explanation:
      "から = \"from\" (start). まで = \"to / until\" (end). Often used together to describe a range. " +
      "から also means \"because\" when it follows a complete clause (different usage but same word).",
    examples: [
      {
        jp: "9時から5時まで働きます。",
        romaji: "Kuji kara goji made hatarakimasu.",
        english: "I work from 9 to 5.",
        note: "Range of times.",
      },
      {
        jp: "東京から大阪まで新幹線で行きます。",
        romaji: "Toukyou kara Oosaka made shinkansen de ikimasu.",
        english: "I'll go from Tokyo to Osaka by Shinkansen.",
        note: "Range of places.",
      },
      {
        jp: "暑いから、窓を開けてください。",
        romaji: "Atsui kara, mado o akete kudasai.",
        english: "It's hot, so please open the window.",
        note: "から after a clause means \"because\".",
      },
    ],
    practice: [
      {
        id: "kara-q1",
        type: "fill",
        prompt: "Class is from 1 to 3. 授業は1時＿＿3時＿＿です。",
        correctAnswer: "から / まで",
        explanation: "から for start, まで for end.",
      },
      {
        id: "kara-q2",
        type: "mcq",
        prompt: "Choose for \"because it's expensive, I won't buy it\":",
        correctAnswer: "高いから、買いません",
        options: [
          "高いから、買いません",
          "高いまで、買いません",
          "高いから、買います",
          "高いに、買いません",
        ],
        explanation: "から after a full clause = \"because\".",
      },
      {
        id: "kara-q3",
        type: "fill",
        prompt: "I'll walk to the station. 駅＿＿歩きます。",
        correctAnswer: "まで",
        explanation: "Until/to (endpoint) → まで.",
      },
      {
        id: "kara-q4",
        type: "mcq",
        prompt: "Which sentence is grammatical?",
        correctAnswer: "月曜日から金曜日まで学校があります。",
        options: [
          "月曜日から金曜日まで学校があります。",
          "月曜日まで金曜日から学校があります。",
          "月曜日に金曜日に学校があります。",
          "月曜日を金曜日を学校があります。",
        ],
        explanation: "Range: start から end まで.",
      },
      {
        id: "kara-q5",
        type: "fill",
        prompt: "It's raining, so let's go home. 雨が降っています＿＿、帰りましょう。",
        correctAnswer: "から",
        explanation: "Clause + から = \"so / because\".",
      },
    ],
    tags: ["particle", "range", "core"],
  },
  {
    id: "counters",
    title: "Counters - つ / 人 / 枚 / 本 / 杯",
    pattern: "number + counter",
    summary: "The most useful N5 counters for people, objects, long things, and cups/glasses.",
    explanation:
      "Japanese counts nouns with different counter words. At N5, memorize the high-frequency sets first:\n" +
      "  • General items with つ: ひとつ / ふたつ / みっつ / よっつ / いつつ / むっつ / ななつ / やっつ / ここのつ / とお\n" +
      "  • People: ひとり / ふたり / さんにん / よにん ...\n" +
      "  • Flat objects such as tickets or sheets: いちまい / にまい ...\n" +
      "  • Long cylindrical things such as bottles or umbrellas: いっぽん / にほん / さんぼん ...\n" +
      "  • Cups / glasses: いっぱい / にはい / さんばい ...\n" +
      "Counters are extremely common in restaurants, shops, and transport.",
    examples: [
      {
        jp: "りんごを ひとつ ください。",
        romaji: "Ringo o hitotsu kudasai.",
        english: "One apple, please.",
        note: "つ works as a general counter for many everyday objects.",
      },
      {
        jp: "ふたりです。",
        romaji: "Futari desu.",
        english: "Two people.",
        note: "Very common when entering a restaurant or hotel.",
      },
      {
        jp: "きっぷを いちまい おねがいします。",
        romaji: "Kippu o ichimai onegai shimasu.",
        english: "One ticket, please.",
        note: "まい counts flat objects like tickets and paper.",
      },
      {
        jp: "みずを にはい ください。",
        romaji: "Mizu o nihai kudasai.",
        english: "Two glasses of water, please.",
        note: "はい counts cups, bowls, and glasses.",
      },
    ],
    practice: [
      {
        id: "counters-q1",
        type: "mcq",
        prompt: "Choose the correct counter for two people at a restaurant.",
        correctAnswer: "ふたり",
        options: ["ふたり", "にほん", "にまい", "ふたつ"],
        explanation: "People use 人. 1 person = ひとり, 2 people = ふたり.",
      },
      {
        id: "counters-q2",
        type: "fill",
        prompt: "One ticket, please. -> きっぷを ___ おねがいします。",
        correctAnswer: "いちまい",
        explanation: "Tickets are flat, so use 枚.",
      },
      {
        id: "counters-q3",
        type: "mcq",
        prompt: "Which counter fits bottles or umbrellas?",
        correctAnswer: "本",
        options: ["人", "本", "杯", "枚"],
        explanation: "本 counts long cylindrical objects.",
      },
      {
        id: "counters-q4",
        type: "fill",
        prompt: "Three cups of coffee. -> コーヒーを ___ ください。",
        correctAnswer: "さんばい",
        explanation: "杯 counts cups/glasses; three is さんばい.",
      },
      {
        id: "counters-q5",
        type: "mcq",
        prompt: "Which set is the general つ-series?",
        correctAnswer: "ひとつ / ふたつ / みっつ",
        options: [
          "ひとつ / ふたつ / みっつ",
          "ひとり / ふたり / さんにん",
          "いちまい / にまい / さんまい",
          "いっぱい / にはい / さんばい",
        ],
        explanation: "The つ-series is the flexible general-purpose counter set.",
      },
    ],
    tags: ["counter", "travel", "core"],
  },
];

export const GRAMMAR_BY_ID = new Map(GRAMMAR_N5.map((g) => [g.id, g]));
