import { PhrasesView } from "@/components/phrases/phrases-view";

export const metadata = { title: "Phrases · Nihongo N5" };

export default function PhrasesPage() {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Phrases</h1>
        <p className="text-sm text-muted-foreground">
          Travel & survival phrases for Tokyo and Kyoto. Tap a star to pin to your Favorites.
        </p>
      </header>
      <PhrasesView />
    </div>
  );
}
