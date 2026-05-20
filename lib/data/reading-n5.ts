export interface ReadingExercise {
  id: string;
  title: string;
  category: string;
  passage: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const READING_N5: ReadingExercise[] = [
  {
    id: "menu-lunch",
    title: "Lunch board",
    category: "Menu",
    passage: "きょうの ランチ\nAセット 750円\nBセット 820円\nみそしるは 100円です。",
    prompt: "How much is set B?",
    options: ["100 yen", "750 yen", "820 yen", "920 yen"],
    answer: "820 yen",
    explanation: "The board lists Bセット as 820円.",
  },
  {
    id: "station-sign",
    title: "Station sign",
    category: "Transit",
    passage: "一ばんホーム\n9:10 東京ゆき\n9:18 上野ゆき",
    prompt: "Which train leaves first?",
    options: ["The Ueno train", "The Tokyo train", "Both together", "No train leaves before 9:20"],
    answer: "The Tokyo train",
    explanation: "9:10 to Tokyo is earlier than 9:18 to Ueno.",
  },
  {
    id: "short-email",
    title: "Friend's email",
    category: "Email",
    passage:
      "Rahulさん\nあした 7時に えきで あいましょう。\n8時から えいがを みます。\nおそいときは れんらくして ください。\nYui",
    prompt: "What starts at 8?",
    options: ["Dinner", "A train", "The movie", "Work"],
    answer: "The movie",
    explanation: "Yui writes 8時から えいがを みます.",
  },
  {
    id: "weather-card",
    title: "Weather card",
    category: "Weather",
    passage: "大阪\n午前: はれ\n午後: あめ\n気温: 21ど",
    prompt: "What is the afternoon weather?",
    options: ["Sunny", "Windy", "Rainy", "Snowy"],
    answer: "Rainy",
    explanation: "午後 is listed as あめ.",
  },
  {
    id: "clinic-note",
    title: "Clinic notice",
    category: "Notice",
    passage: "びょういんの おしらせ\n土ようびは 3時までです。\n日ようびは やすみです。",
    prompt: "When is the clinic closed?",
    options: ["Saturday morning", "Saturday afternoon", "Sunday", "Every day at 3"],
    answer: "Sunday",
    explanation: "The notice says 日ようびは やすみです.",
  },
  {
    id: "store-hours",
    title: "Shop hours",
    category: "Shopping",
    passage: "みせ\n月-金 10:00-20:00\n土 10:00-18:00\n日 11:00-18:00",
    prompt: "What time does the shop open on Sunday?",
    options: ["10:00", "11:00", "18:00", "20:00"],
    answer: "11:00",
    explanation: "Sunday hours are 11:00-18:00.",
  },
  {
    id: "hotel-breakfast",
    title: "Breakfast note",
    category: "Hotel",
    passage: "あさごはんは 一かいの レストランです。\nじかんは 6:30から 9:00までです。",
    prompt: "Where is breakfast?",
    options: ["On the second floor", "In the room", "On the first floor restaurant", "Outside the hotel"],
    answer: "On the first floor restaurant",
    explanation: "The note says 一かいの レストラン.",
  },
  {
    id: "class-schedule",
    title: "Lesson schedule",
    category: "School",
    passage: "月曜日\n1じかんめ 日本語\n2じかんめ 数学\n3じかんめ 英語",
    prompt: "What is the second class?",
    options: ["Japanese", "Math", "English", "Science"],
    answer: "Math",
    explanation: "2じかんめ is 数学.",
  },
  {
    id: "meeting-text",
    title: "Text message",
    category: "Message",
    passage: "いま でんしゃです。\n10分 おくれます。\nカフェで まっていて ください。",
    prompt: "What should the reader do?",
    options: ["Take a taxi", "Wait at the cafe", "Call the station", "Leave in 10 minutes"],
    answer: "Wait at the cafe",
    explanation: "The final line says カフェで まっていて ください.",
  },
  {
    id: "receipt",
    title: "Receipt",
    category: "Receipt",
    passage: "パン 180円\nおちゃ 120円\nぜんぶで 300円",
    prompt: "How much is the tea?",
    options: ["120 yen", "180 yen", "300 yen", "420 yen"],
    answer: "120 yen",
    explanation: "The receipt lists おちゃ at 120円.",
  },
];
