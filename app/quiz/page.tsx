import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata = { title: "Quiz · Nihongo N5" };

export default function QuizPage() {
  return (
    <ComingSoon
      title="Quiz"
      phase="Phase 4"
      bullets={[
        "Grammar lessons (MDX) covering all N5 points",
        "MCQ, fill-in, sentence reordering question types",
        "30-min timed N5 mock test with section breakdown",
        "Wrong-answer review feeds a 'weak points' deck",
      ]}
    />
  );
}
