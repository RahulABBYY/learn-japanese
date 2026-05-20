import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata = { title: "Kana · Nihongo N5" };

export default function KanaPage() {
  return (
    <ComingSoon
      title="Kana"
      phase="Phase 2"
      bullets={[
        "Hiragana + Katakana recognition drills (4-option MCQ)",
        "Stroke-order writing practice with KanjiVG SVGs",
        "Speed drill mode with timed scoring",
        "Per-character mastery heatmap",
        "TTS pronunciation for every kana",
      ]}
    />
  );
}
