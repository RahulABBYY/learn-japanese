import { getDb, type QuizAttempt, type QuizType } from "@/lib/db/schema";
import type { AnsweredQuestion, Question } from "./types";

function summaryType(qs: Question[]): QuizType {
  const sections = new Set(qs.map((q) => q.section));
  if (sections.size > 1) return "mock";
  if (sections.has("vocab")) return "vocab-mcq";
  if (sections.has("grammar")) return "grammar-fill";
  if (sections.has("kana")) return "kana-read";
  return "mock";
}

export async function logQuizAttempt(
  answered: AnsweredQuestion[],
  startedAt: number,
): Promise<number> {
  return saveQuizAttempt({
    type: summaryType(answered.map((a) => a.question)),
    startedAt,
    results: answered.map((a) => ({
      q: a.question.prompt,
      userAnswer: a.userAnswer,
      correctAnswer: a.question.correctAnswer,
      correct: a.correct,
    })),
  });
}

export async function saveQuizAttempt(input: {
  type: QuizType;
  startedAt: number;
  results: QuizAttempt["questionResults"];
}): Promise<number> {
  const db = getDb();
  const row: QuizAttempt = {
    type: input.type,
    startedAt: input.startedAt,
    finishedAt: Date.now(),
    totalQuestions: input.results.length,
    correctCount: input.results.filter((r) => r.correct).length,
    questionResults: input.results,
  };
  return (await db.quizAttempts.add(row)) as number;
}

export async function recentWrongAnswers(limit = 50): Promise<
  Array<{ prompt: string; correctAnswer: string; userAnswer: string; finishedAt: number }>
> {
  const db = getDb();
  const all = await db.quizAttempts.orderBy("finishedAt").reverse().limit(20).toArray();
  const out: Array<{ prompt: string; correctAnswer: string; userAnswer: string; finishedAt: number }> = [];
  const seen = new Set<string>();
  for (const a of all) {
    for (const r of a.questionResults) {
      if (r.correct) continue;
      if (seen.has(r.q)) continue;
      seen.add(r.q);
      out.push({
        prompt: r.q,
        correctAnswer: r.correctAnswer,
        userAnswer: r.userAnswer,
        finishedAt: a.finishedAt,
      });
      if (out.length >= limit) return out;
    }
  }
  return out;
}

export async function clearAllAttempts(): Promise<void> {
  await getDb().quizAttempts.clear();
}

export function checkAnswer(q: Question, userAnswer: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");
  return norm(userAnswer) === norm(q.correctAnswer);
}
