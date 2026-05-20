import { FlashcardSession } from "@/components/flashcards/session";
import { FlashcardsHeader } from "@/components/flashcards/header";

export const metadata = { title: "Flashcards · Nihongo N5" };

export default function FlashcardsPage() {
  return (
    <div className="space-y-5">
      <FlashcardsHeader />
      <FlashcardSession />
    </div>
  );
}
