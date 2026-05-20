import { QuizTabs } from "@/components/quiz/tabs";

export const metadata = { title: "Quiz · Nihongo N5" };

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Quiz</h1>
        <p className="text-sm text-muted-foreground">
          Grammar lessons, practice drills, and a timed N5 mock test. All attempts logged locally.
        </p>
      </header>
      <QuizTabs />
      {children}
    </div>
  );
}
