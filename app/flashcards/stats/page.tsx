import { FlashcardsHeader } from "@/components/flashcards/header";
import { FlashcardStats } from "@/components/flashcards/stats-view";

export const metadata = { title: "Flashcards Stats · Nihongo N5" };

export default function FlashcardsStatsPage() {
  return (
    <div className="space-y-5">
      <FlashcardsHeader />
      <FlashcardStats />
    </div>
  );
}
