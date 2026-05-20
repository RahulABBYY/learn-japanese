import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata = { title: "Flashcards · Nihongo N5" };

export default function FlashcardsPage() {
  return (
    <ComingSoon
      title="Flashcards"
      phase="Phase 3"
      bullets={[
        "~800-word N5 vocab deck (from Tanos N5 list)",
        "FSRS scheduling via ts-fsrs",
        "Flip card · TTS · 4 grade buttons",
        "Daily review queue + configurable new-card cap",
        "Deck stats, retention rate, review heatmap",
      ]}
    />
  );
}
