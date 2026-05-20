import { Suspense } from "react";
import { PhrasesView } from "@/components/phrases/phrases-view";

export const metadata = { title: "Phrases · Nihongo N5" };

export default function PhrasesPage() {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Phrases</h1>
        <p className="text-sm text-muted-foreground">
          Travel phrases, trip-mode ordering, cultural watch-outs, and built-in shadowing drills.
        </p>
      </header>
      <Suspense fallback={null}>
        <PhrasesView />
      </Suspense>
    </div>
  );
}
