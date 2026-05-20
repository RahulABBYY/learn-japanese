export interface ListeningLine {
  speaker: string;
  text: string;
}

export interface ListeningExercise {
  id: string;
  title: string;
  scenario: string;
  lines: ListeningLine[];
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const LISTENING_N5: ListeningExercise[] = [
  {
    id: "station-platform",
    title: "Platform check",
    scenario: "JR station",
    lines: [
      { speaker: "A", text: "すみません。しんかんせんは なんばんホームですか。" },
      { speaker: "B", text: "三ばんホームです。あと 五分で きます。" },
      { speaker: "A", text: "ありがとうございます。" },
    ],
    prompt: "Where should A go?",
    options: ["Platform 2", "Platform 3", "Platform 5", "The ticket office"],
    answer: "Platform 3",
    explanation: "B says 三ばんホーム and that the train arrives in five minutes.",
  },
  {
    id: "konbini-bag",
    title: "Bag or no bag",
    scenario: "Convenience store",
    lines: [
      { speaker: "Clerk", text: "ふくろは いりますか。" },
      { speaker: "Customer", text: "いいえ、だいじょうぶです。おはしを ください。" },
      { speaker: "Clerk", text: "はい、どうぞ。" },
    ],
    prompt: "What does the customer want?",
    options: ["A bag", "Chopsticks", "A spoon", "A receipt"],
    answer: "Chopsticks",
    explanation: "The customer declines the bag and asks for おはし.",
  },
  {
    id: "ryokan-dinner",
    title: "Ryokan timing",
    scenario: "Hotel / ryokan",
    lines: [
      { speaker: "Guest", text: "ゆうしょくは なんじですか。" },
      { speaker: "Staff", text: "七時です。おふろは 六時からです。" },
      { speaker: "Guest", text: "わかりました。" },
    ],
    prompt: "What starts at six?",
    options: ["Dinner", "Breakfast", "The bath", "Check-out"],
    answer: "The bath",
    explanation: "The staff says おふろは 六時からです.",
  },
  {
    id: "izakaya-order",
    title: "First order",
    scenario: "Restaurant",
    lines: [
      { speaker: "Staff", text: "おのみものは いかがですか。" },
      { speaker: "Customer", text: "みずを おねがいします。あと、えだまめを ひとつ。" },
      { speaker: "Staff", text: "かしこまりました。" },
    ],
    prompt: "What drink does the customer order?",
    options: ["Beer", "Tea", "Water", "Sake"],
    answer: "Water",
    explanation: "The customer asks for みず and one edamame.",
  },
  {
    id: "weather-umbrella",
    title: "Morning forecast",
    scenario: "Weather",
    lines: [
      { speaker: "Announcer", text: "きょうの とうきょうは くもりです。" },
      { speaker: "Announcer", text: "午後、あめが ふります。" },
      { speaker: "Announcer", text: "かさを もって でかけましょう。" },
    ],
    prompt: "What should you bring?",
    options: ["A coat", "An umbrella", "A train pass", "Lunch"],
    answer: "An umbrella",
    explanation: "The forecast says it will rain in the afternoon, so bring a かさ.",
  },
  {
    id: "koban-wallet",
    title: "Lost wallet",
    scenario: "Police box",
    lines: [
      { speaker: "Traveler", text: "さいふを なくしました。" },
      { speaker: "Officer", text: "どこで なくしましたか。" },
      { speaker: "Traveler", text: "きょうとえきで なくしました。" },
    ],
    prompt: "Where did the traveler lose the wallet?",
    options: ["At the hotel", "At Kyoto Station", "In a taxi", "At a restaurant"],
    answer: "At Kyoto Station",
    explanation: "The traveler says きょうとえきで なくしました.",
  },
];
