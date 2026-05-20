// Travel phrases for the post-N5 Tokyo + Kyoto trip.
// Hand-authored. Add more by appending to PHRASES array.

export interface Phrase {
  id: string;
  jp: string;
  reading?: string;
  romaji: string;
  english: string;
  note?: string;
  scenarioId: string;
}

export interface Scenario {
  id: string;
  title: string;
  blurb: string;
  cultural: string;
  tripPriority: number;
  watchouts?: Array<{ title: string; body: string }>;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "konbini",
    tripPriority: 5,
    title: "Konbini (Convenience store)",
    blurb: "7-Eleven, Lawson, FamilyMart — daily survival tool.",
    cultural:
      "Konbini staff are quick and polite. Goods are always handed over with two hands. " +
      "Hot food is heated on request (\"温めますか?\"). Plastic bags are charged ¥3–¥5; say \"袋いりません\" to decline. " +
      "Most accept IC cards (Suica/Pasmo), QR pay, and contactless credit.",
  },
  {
    id: "jr-shinkansen",
    tripPriority: 2,
    title: "JR & Shinkansen",
    blurb: "Trains, IC cards, JR Pass, reserved seats.",
    cultural:
      "Most travelers buy a Japan Rail Pass online before flying. Activate at any JR ticket office on arrival. " +
      "Reserved seats are recommended for the Shinkansen, especially around holidays. " +
      "Eating on local trains is frowned upon; on the Shinkansen, ekiben (boxed meals) are part of the ritual. " +
      "Queue silently on platform markings — Japanese trains are eerily on time.",
  },
  {
    id: "ryokan",
    tripPriority: 3,
    title: "Ryokan check-in",
    blurb: "Tatami, yukata, futon, kaiseki.",
    cultural:
      "Shoes come off in the entryway (genkan); you'll be given slippers. Step out of slippers onto tatami. " +
      "Yukata is the lounge wear — left side folded OVER right (right-over-left is reserved for the dead). " +
      "Public baths (onsen) require washing thoroughly BEFORE entering the soaking tub. Tattoos may be restricted at some places. " +
      "Tipping is not done and can be considered rude.",
  },
  {
    id: "izakaya",
    tripPriority: 4,
    title: "Izakaya & bars",
    blurb: "Ordering small plates, drinks, settling the tab.",
    cultural:
      "An otoshi (small appetizer) is usually a default cover charge, ¥300–¥500/person. " +
      "Pour drinks for your companions, not yourself, and let them top up your glass. " +
      "Don't tip. To call staff: \"すみません!\" works; some izakaya have a button on the table.",
  },
  {
    id: "sushi",
    tripPriority: 6,
    title: "Sushi counter",
    blurb: "Omakase, conveyor belt, ordering politely.",
    cultural:
      "At a sit-down sushi-ya, you can order omakase (chef's choice). " +
      "Eat nigiri in one bite; dip the fish side, not the rice, into soy sauce — and lightly. " +
      "Don't pass food chopstick-to-chopstick (funeral custom). " +
      "Wasabi is often already on the nigiri — taste before adding more.",
  },
  {
    id: "taxi",
    tripPriority: 7,
    title: "Taxi",
    blurb: "Calling, paying, address-by-card.",
    cultural:
      "Taxi doors open automatically — don't yank them. Show drivers the destination address on your phone (a screenshot helps if you mispronounce). " +
      "Most accept IC card / credit. Tipping is not expected. " +
      "Late-night fares add 20-30% surcharge after 22:00.",
  },
  {
    id: "kyoto-directions",
    tripPriority: 8,
    title: "Asking directions (Kyoto)",
    blurb: "Finding temples, gardens, side streets.",
    cultural:
      "Kyoto's grid is mostly numbered streets (Shijou = 4th, Sanjou = 3rd...). " +
      "Bus and subway dominate; many famous temples are far from train stations. " +
      "Bow slightly when thanking someone who helped — it's expected, not performative.",
  },
  {
    id: "temple",
    tripPriority: 9,
    title: "Temple & shrine etiquette",
    blurb: "Bowing, washing hands, omikuji.",
    cultural:
      "At a Shinto shrine, bow once before passing under the torii. " +
      "Use the temizuya (purification basin): right hand → left hand → rinse mouth from cupped left hand → tilt ladle to rinse handle. " +
      "Pray: 2 bows, 2 claps, hold hands, 1 bow. " +
      "Buddhist temples: just one bow, no claps. " +
      "Photos: check signs. The main hall (honden) often forbids photography.",
  },
  {
    id: "emergencies",
    tripPriority: 10,
    title: "Emergencies & help",
    blurb: "Lost wallet, illness, police.",
    cultural:
      "Police: 110. Ambulance/Fire: 119. Both have English support at major stations. " +
      "Koban (small police boxes) are every few blocks — they help with lost items and directions. " +
      "Japan's lost-and-found system is famously effective — items often come back.",
  },
];

export const WATCHOUTS_BY_SCENARIO: Record<string, Array<{ title: string; body: string }>> = {
  konbini: [
    {
      title: "Bag fees are normal",
      body: "If you do not need one, say Fukuro wa irimasen to skip the extra charge.",
    },
    {
      title: "IC card beats coins",
      body: "Reload Suica or Pasmo early so checkout stays quick when the line is moving.",
    },
  ],
  "jr-shinkansen": [
    {
      title: "Queue on the floor markings",
      body: "People line up exactly where the platform arrows tell them to stand.",
    },
    {
      title: "Local trains stay quiet",
      body: "Phone calls and loud conversation stand out quickly on commuter lines.",
    },
  ],
  ryokan: [
    {
      title: "Slippers stop before tatami",
      body: "Walk in slippers through halls, then step out of them before you touch the room mats.",
    },
    {
      title: "No tipping",
      body: "Warm thanks matters more than cash in Japanese hospitality settings.",
    },
  ],
  izakaya: [
    {
      title: "Otoshi is not a mistake",
      body: "That first small dish is usually a cover charge, not a freebie.",
    },
    {
      title: "One bill is common",
      body: "Be ready to settle together and split after if the restaurant prefers one payment.",
    },
  ],
  sushi: [
    {
      title: "Soy sauce goes on the fish",
      body: "If you soak the rice side, the nigiri can fall apart fast.",
    },
    {
      title: "Taste before adding wasabi",
      body: "Many sushi counters already season the piece the way the chef wants it eaten.",
    },
  ],
  taxi: [
    {
      title: "The door opens itself",
      body: "Let the driver control the rear door instead of pulling it open by hand.",
    },
    {
      title: "Screenshots beat pronunciation",
      body: "A saved address or map pin is often faster than saying the whole destination from memory.",
    },
  ],
  "kyoto-directions": [
    {
      title: "Temple names may be bus-first trips",
      body: "The station is often not the last leg, especially in Kyoto.",
    },
    {
      title: "A little bow is normal",
      body: "A small thank-you bow feels natural after someone helps you.",
    },
  ],
  temple: [
    {
      title: "Shrine and temple manners differ",
      body: "Shinto shrines use the clap ritual; Buddhist temples generally do not.",
    },
    {
      title: "Photo signs matter",
      body: "Grounds may be fine while the main hall can be off-limits.",
    },
  ],
  emergencies: [
    {
      title: "Koban are useful",
      body: "Those tiny neighborhood police boxes are the right first stop for lost items or urgent directions.",
    },
    {
      title: "Lost-and-found is worth trying",
      body: "Japan is one of the best places in the world to ask whether something turned up.",
    },
  ],
};

export const PHRASES: Phrase[] = [
  // ---------- konbini ----------
  {
    id: "k-1",
    jp: "袋はいりません。",
    reading: "ふくろはいりません。",
    romaji: "Fukuro wa irimasen.",
    english: "I don't need a bag.",
    note: "Polite refusal of a plastic bag.",
    scenarioId: "konbini",
  },
  {
    id: "k-2",
    jp: "温めてください。",
    reading: "あたためてください。",
    romaji: "Atatamete kudasai.",
    english: "Please heat it up.",
    note: "Used for bentos and other microwaveable items.",
    scenarioId: "konbini",
  },
  {
    id: "k-3",
    jp: "お箸をください。",
    reading: "おはしをください。",
    romaji: "Ohashi o kudasai.",
    english: "Could I have chopsticks?",
    scenarioId: "konbini",
  },
  {
    id: "k-4",
    jp: "支払いはカードで。",
    reading: "しはらいはカードで。",
    romaji: "Shiharai wa kaado de.",
    english: "I'll pay by card.",
    note: "Substitute 現金 (genkin, cash) or Suica as needed.",
    scenarioId: "konbini",
  },
  {
    id: "k-5",
    jp: "Suicaにチャージしてください。",
    reading: "Suicaにチャージしてください。",
    romaji: "Suica ni chaaji shite kudasai.",
    english: "Please charge my Suica.",
    note: "You'll then specify the amount, e.g. 千円 (sen-en) = ¥1000.",
    scenarioId: "konbini",
  },
  {
    id: "k-6",
    jp: "レシートをください。",
    reading: "レシートをください。",
    romaji: "Reshiito o kudasai.",
    english: "May I have a receipt?",
    scenarioId: "konbini",
  },
  {
    id: "k-7",
    jp: "これはいくらですか。",
    reading: "これはいくらですか。",
    romaji: "Kore wa ikura desu ka.",
    english: "How much is this?",
    scenarioId: "konbini",
  },
  {
    id: "k-8",
    jp: "ATMはどこですか。",
    reading: "ATMはどこですか。",
    romaji: "ATM wa doko desu ka.",
    english: "Where is the ATM?",
    note: "7-Eleven ATMs accept foreign cards 24/7.",
    scenarioId: "konbini",
  },

  // ---------- JR / Shinkansen ----------
  {
    id: "j-1",
    jp: "東京駅まで一枚お願いします。",
    reading: "とうきょうえきまでいちまいおねがいします。",
    romaji: "Toukyou eki made ichimai onegai shimasu.",
    english: "One ticket to Tokyo Station, please.",
    note: "一枚 = one ticket. Change the destination as needed.",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-2",
    jp: "指定席をお願いします。",
    reading: "していせきをおねがいします。",
    romaji: "Shitei-seki o onegai shimasu.",
    english: "A reserved seat, please.",
    note: "Opposite is 自由席 (jiyuu-seki, non-reserved).",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-3",
    jp: "次の新幹線は何時ですか。",
    reading: "つぎのしんかんせんはなんじですか。",
    romaji: "Tsugi no shinkansen wa nan-ji desu ka.",
    english: "What time is the next Shinkansen?",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-4",
    jp: "このホームでいいですか。",
    reading: "このホームでいいですか。",
    romaji: "Kono hoomu de ii desu ka.",
    english: "Is this the right platform?",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-5",
    jp: "JRパスを交換したいです。",
    reading: "JRパスをこうかんしたいです。",
    romaji: "JR pasu o koukan shitai desu.",
    english: "I'd like to exchange my JR Pass.",
    note: "Show the exchange voucher + passport at a JR ticket office.",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-6",
    jp: "新幹線の駅弁はどこで買えますか。",
    reading: "しんかんせんのえきべんはどこでかえますか。",
    romaji: "Shinkansen no ekiben wa doko de kaemasu ka.",
    english: "Where can I buy a Shinkansen ekiben?",
    note: "Ekiben kiosks are typically inside the Shinkansen gates.",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-7",
    jp: "電車を間違えました。",
    reading: "でんしゃをまちがえました。",
    romaji: "Densha o machigaemashita.",
    english: "I took the wrong train.",
    scenarioId: "jr-shinkansen",
  },
  {
    id: "j-8",
    jp: "終電は何時ですか。",
    reading: "しゅうでんはなんじですか。",
    romaji: "Shuuden wa nan-ji desu ka.",
    english: "What time is the last train?",
    scenarioId: "jr-shinkansen",
  },

  // ---------- ryokan ----------
  {
    id: "r-1",
    jp: "チェックインをお願いします。",
    reading: "チェックインをおねがいします。",
    romaji: "Chekkuin o onegai shimasu.",
    english: "I'd like to check in.",
    scenarioId: "ryokan",
  },
  {
    id: "r-2",
    jp: "予約してあります。山田です。",
    reading: "よやくしてあります。やまだです。",
    romaji: "Yoyaku shite arimasu. Yamada desu.",
    english: "I have a reservation. (My name is) Yamada.",
    note: "Substitute your surname.",
    scenarioId: "ryokan",
  },
  {
    id: "r-3",
    jp: "夕食は何時ですか。",
    reading: "ゆうしょくはなんじですか。",
    romaji: "Yuushoku wa nan-ji desu ka.",
    english: "What time is dinner?",
    note: "Kaiseki is often served 18:00-19:30.",
    scenarioId: "ryokan",
  },
  {
    id: "r-4",
    jp: "お風呂はいつ入れますか。",
    reading: "おふろはいつはいれますか。",
    romaji: "Ofuro wa itsu hairemasu ka.",
    english: "When can I use the bath?",
    note: "Some ryokan reserve specific time slots by gender.",
    scenarioId: "ryokan",
  },
  {
    id: "r-5",
    jp: "Wi-Fiのパスワードを教えてください。",
    reading: "Wi-Fiのパスワードをおしえてください。",
    romaji: "Wai-fai no pasuwaado o oshiete kudasai.",
    english: "Please tell me the Wi-Fi password.",
    scenarioId: "ryokan",
  },
  {
    id: "r-6",
    jp: "アレルギーがあります。",
    reading: "アレルギーがあります。",
    romaji: "Arerugii ga arimasu.",
    english: "I have an allergy.",
    note: "Follow up with the specific allergy: 卵 (tamago, eggs), そば (soba), 海老 (ebi, shrimp).",
    scenarioId: "ryokan",
  },
  {
    id: "r-7",
    jp: "明日の朝、出発します。",
    reading: "あしたのあさ、しゅっぱつします。",
    romaji: "Ashita no asa, shuppatsu shimasu.",
    english: "I'll check out tomorrow morning.",
    scenarioId: "ryokan",
  },

  // ---------- izakaya ----------
  {
    id: "i-1",
    jp: "二人です。",
    reading: "ふたりです。",
    romaji: "Futari desu.",
    english: "Two people, please.",
    note: "Change the number — 一人 (hitori), 三人 (san-nin), 四人 (yo-nin).",
    scenarioId: "izakaya",
  },
  {
    id: "i-2",
    jp: "メニューをください。",
    reading: "メニューをください。",
    romaji: "Menyuu o kudasai.",
    english: "Could I have a menu?",
    scenarioId: "izakaya",
  },
  {
    id: "i-3",
    jp: "生ビールをください。",
    reading: "なまビールをください。",
    romaji: "Nama biiru o kudasai.",
    english: "A draft beer, please.",
    scenarioId: "izakaya",
  },
  {
    id: "i-4",
    jp: "おすすめは何ですか。",
    reading: "おすすめはなんですか。",
    romaji: "Osusume wa nan desu ka.",
    english: "What do you recommend?",
    scenarioId: "izakaya",
  },
  {
    id: "i-5",
    jp: "乾杯!",
    reading: "かんぱい!",
    romaji: "Kanpai!",
    english: "Cheers!",
    note: "Said before the first sip. Eye contact + slight bow.",
    scenarioId: "izakaya",
  },
  {
    id: "i-6",
    jp: "お会計をお願いします。",
    reading: "おかいけいをおねがいします。",
    romaji: "Okaikei o onegai shimasu.",
    english: "Bill, please.",
    note: "At many izakaya you pay at the register, not the table.",
    scenarioId: "izakaya",
  },
  {
    id: "i-7",
    jp: "別々でお願いします。",
    reading: "べつべつでおねがいします。",
    romaji: "Betsu-betsu de onegai shimasu.",
    english: "Separate checks, please.",
    note: "Not always offered — sometimes just split at the table.",
    scenarioId: "izakaya",
  },
  {
    id: "i-8",
    jp: "もう一杯ください。",
    reading: "もういっぱいください。",
    romaji: "Mou ippai kudasai.",
    english: "One more drink, please.",
    scenarioId: "izakaya",
  },

  // ---------- sushi ----------
  {
    id: "s-1",
    jp: "おまかせでお願いします。",
    reading: "おまかせでおねがいします。",
    romaji: "Omakase de onegai shimasu.",
    english: "Chef's choice, please.",
    scenarioId: "sushi",
  },
  {
    id: "s-2",
    jp: "わさび抜きでお願いします。",
    reading: "わさびぬきでおねがいします。",
    romaji: "Wasabi nuki de onegai shimasu.",
    english: "Without wasabi, please.",
    scenarioId: "sushi",
  },
  {
    id: "s-3",
    jp: "これは何の魚ですか。",
    reading: "これはなんのさかなですか。",
    romaji: "Kore wa nan no sakana desu ka.",
    english: "What fish is this?",
    scenarioId: "sushi",
  },
  {
    id: "s-4",
    jp: "ご飯を少なくしてください。",
    reading: "ごはんをすくなくしてください。",
    romaji: "Gohan o sukunaku shite kudasai.",
    english: "Less rice, please.",
    note: "Useful if you want to taste more fish without filling up.",
    scenarioId: "sushi",
  },
  {
    id: "s-5",
    jp: "お茶をもう一杯ください。",
    reading: "おちゃをもういっぱいください。",
    romaji: "Ocha o mou ippai kudasai.",
    english: "Another tea, please.",
    note: "Ocha here is the strong green tea served at sushi counters.",
    scenarioId: "sushi",
  },
  {
    id: "s-6",
    jp: "ごちそうさまでした。",
    reading: "ごちそうさまでした。",
    romaji: "Gochisousama deshita.",
    english: "Thank you for the meal.",
    note: "Said after finishing — to the chef or anyone who fed you.",
    scenarioId: "sushi",
  },

  // ---------- taxi ----------
  {
    id: "t-1",
    jp: "ここまでお願いします。",
    reading: "ここまでおねがいします。",
    romaji: "Koko made onegai shimasu.",
    english: "Please take me here.",
    note: "While showing the address on your phone.",
    scenarioId: "taxi",
  },
  {
    id: "t-2",
    jp: "急いでいます。",
    reading: "いそいでいます。",
    romaji: "Isoide imasu.",
    english: "I'm in a hurry.",
    scenarioId: "taxi",
  },
  {
    id: "t-3",
    jp: "ここで止めてください。",
    reading: "ここでとめてください。",
    romaji: "Koko de tomete kudasai.",
    english: "Please stop here.",
    scenarioId: "taxi",
  },
  {
    id: "t-4",
    jp: "クレジットカードは使えますか。",
    reading: "クレジットカードはつかえますか。",
    romaji: "Kurejitto kaado wa tsukaemasu ka.",
    english: "Can I pay by credit card?",
    scenarioId: "taxi",
  },
  {
    id: "t-5",
    jp: "領収書をください。",
    reading: "りょうしゅうしょをください。",
    romaji: "Ryoushuusho o kudasai.",
    english: "May I have a receipt?",
    scenarioId: "taxi",
  },
  {
    id: "t-6",
    jp: "ホテルまでいくらぐらいですか。",
    reading: "ホテルまでいくらぐらいですか。",
    romaji: "Hoteru made ikura gurai desu ka.",
    english: "Roughly how much to the hotel?",
    scenarioId: "taxi",
  },

  // ---------- kyoto directions ----------
  {
    id: "d-1",
    jp: "清水寺はどこですか。",
    reading: "きよみずでらはどこですか。",
    romaji: "Kiyomizu-dera wa doko desu ka.",
    english: "Where is Kiyomizu-dera?",
    note: "Replace the temple name as needed.",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-2",
    jp: "ここから歩いてどのくらいですか。",
    reading: "ここからあるいてどのくらいですか。",
    romaji: "Koko kara aruite dono kurai desu ka.",
    english: "How far is it on foot from here?",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-3",
    jp: "バス停はどちらですか。",
    reading: "バスていはどちらですか。",
    romaji: "Basu-tei wa dochira desu ka.",
    english: "Which way is the bus stop?",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-4",
    jp: "地下鉄の駅はどこですか。",
    reading: "ちかてつのえきはどこですか。",
    romaji: "Chikatetsu no eki wa doko desu ka.",
    english: "Where is the subway station?",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-5",
    jp: "ありがとうございました。",
    reading: "ありがとうございました。",
    romaji: "Arigatou gozaimashita.",
    english: "Thank you (very much).",
    note: "Past form — used after they help you.",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-6",
    jp: "もう一度言ってください。",
    reading: "もういちどいってください。",
    romaji: "Mou ichido itte kudasai.",
    english: "Please say it again.",
    scenarioId: "kyoto-directions",
  },
  {
    id: "d-7",
    jp: "もっとゆっくり話してください。",
    reading: "もっとゆっくりはなしてください。",
    romaji: "Motto yukkuri hanashite kudasai.",
    english: "Please speak more slowly.",
    scenarioId: "kyoto-directions",
  },

  // ---------- temple ----------
  {
    id: "te-1",
    jp: "写真を撮ってもいいですか。",
    reading: "しゃしんをとってもいいですか。",
    romaji: "Shashin o totte mo ii desu ka.",
    english: "May I take photos?",
    note: "Often forbidden in main halls; usually fine in grounds.",
    scenarioId: "temple",
  },
  {
    id: "te-2",
    jp: "御朱印をいただけますか。",
    reading: "ごしゅいんをいただけますか。",
    romaji: "Goshuin o itadakemasu ka.",
    english: "May I receive a goshuin (temple stamp)?",
    note: "Bring a goshuin-cho (stamp book); usually ¥300-¥500.",
    scenarioId: "temple",
  },
  {
    id: "te-3",
    jp: "おみくじはどこで引きますか。",
    reading: "おみくじはどこでひきますか。",
    romaji: "Omikuji wa doko de hikimasu ka.",
    english: "Where do I draw a fortune slip?",
    scenarioId: "temple",
  },
  {
    id: "te-4",
    jp: "拝観料はいくらですか。",
    reading: "はいかんりょうはいくらですか。",
    romaji: "Haikan-ryou wa ikura desu ka.",
    english: "How much is admission?",
    scenarioId: "temple",
  },
  {
    id: "te-5",
    jp: "靴を脱ぎますか。",
    reading: "くつをぬぎますか。",
    romaji: "Kutsu o nugimasu ka.",
    english: "Do I take my shoes off?",
    scenarioId: "temple",
  },

  // ---------- emergencies ----------
  {
    id: "e-1",
    jp: "助けてください。",
    reading: "たすけてください。",
    romaji: "Tasukete kudasai.",
    english: "Please help me.",
    scenarioId: "emergencies",
  },
  {
    id: "e-2",
    jp: "財布をなくしました。",
    reading: "さいふをなくしました。",
    romaji: "Saifu o nakushimashita.",
    english: "I've lost my wallet.",
    scenarioId: "emergencies",
  },
  {
    id: "e-3",
    jp: "パスポートをなくしました。",
    reading: "パスポートをなくしました。",
    romaji: "Pasupooto o nakushimashita.",
    english: "I've lost my passport.",
    note: "Go to the nearest koban; they may direct you to your embassy.",
    scenarioId: "emergencies",
  },
  {
    id: "e-4",
    jp: "気分が悪いです。",
    reading: "きぶんがわるいです。",
    romaji: "Kibun ga warui desu.",
    english: "I feel sick.",
    scenarioId: "emergencies",
  },
  {
    id: "e-5",
    jp: "病院はどこですか。",
    reading: "びょういんはどこですか。",
    romaji: "Byouin wa doko desu ka.",
    english: "Where is the hospital?",
    scenarioId: "emergencies",
  },
  {
    id: "e-6",
    jp: "救急車を呼んでください。",
    reading: "きゅうきゅうしゃをよんでください。",
    romaji: "Kyuukyuusha o yonde kudasai.",
    english: "Please call an ambulance.",
    note: "Or just dial 119 directly.",
    scenarioId: "emergencies",
  },
  {
    id: "e-7",
    jp: "警察を呼んでください。",
    reading: "けいさつをよんでください。",
    romaji: "Keisatsu o yonde kudasai.",
    english: "Please call the police.",
    note: "Or dial 110.",
    scenarioId: "emergencies",
  },
  {
    id: "e-8",
    jp: "英語が話せる人はいますか。",
    reading: "えいごがはなせるひとはいますか。",
    romaji: "Eigo ga hanaseru hito wa imasu ka.",
    english: "Is there anyone who speaks English?",
    scenarioId: "emergencies",
  },
];

export const SCENARIO_BY_ID = new Map(SCENARIOS.map((s) => [s.id, s]));
export const PHRASES_BY_SCENARIO = SCENARIOS.reduce<Record<string, Phrase[]>>((acc, s) => {
  acc[s.id] = PHRASES.filter((p) => p.scenarioId === s.id);
  return acc;
}, {});
