import { Suspense } from "react";
import { FlashcardsHeader } from "@/components/flashcards/header";
import { FlashcardBrowse } from "@/components/flashcards/browse-view";

export const metadata = { title: "Flashcards Browse · Nihongo N5" };

export default function FlashcardsBrowsePage() {
  return (
    <div className="space-y-5">
      <FlashcardsHeader />
      <Suspense fallback={null}>
        <FlashcardBrowse />
      </Suspense>
    </div>
  );
}
