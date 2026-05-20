import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata = { title: "Phrases · Nihongo N5" };

export default function PhrasesPage() {
  return (
    <ComingSoon
      title="Phrases"
      phase="Phase 5"
      bullets={[
        "Travel phrases by scenario (konbini, JR, ryokan, izakaya, taxi…)",
        "Search across every phrase",
        "Favourites pinned for quick access",
        "Cultural notes per scenario",
        "Full offline precache, airplane-mode tested",
      ]}
    />
  );
}
