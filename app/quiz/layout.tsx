import { QuizTabs } from "@/components/quiz/tabs";

export const metadata = { title: "Quiz · Nihongo N5" };

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Quiz</h1>
        <p className="text-sm text-muted-foreground">
          Grammar lessons, listening, reading, and exam-style drills. All attempts stay local.
        </p>
      </header>
      <QuizTabs />
      {children}
    </div>
  );
}
