"use client";

import { useMemo } from "react";
import { GRAMMAR_BY_ID } from "@/lib/data/grammar-n5";
import { grammarQuestions } from "@/lib/quiz/generators";
import { QuizRunner } from "./quiz-runner";
import { Card, CardContent } from "@/components/ui/card";

export function LessonPractice({ lessonId }: { lessonId: string }) {
  const questions = useMemo(() => {
    const lesson = GRAMMAR_BY_ID.get(lessonId);
    if (!lesson) return [];
    return grammarQuestions().filter((q) => q.sourceId === lessonId);
  }, [lessonId]);

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          No practice questions for this lesson yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <QuizRunner
      questions={questions}
      sessionKey={`lesson-${lessonId}`}
      title={`Lesson: ${lessonId}`}
    />
  );
}
