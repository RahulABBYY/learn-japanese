import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GRAMMAR_BY_ID, GRAMMAR_N5 } from "@/lib/data/grammar-n5";
import { LessonPractice } from "@/components/quiz/lesson-practice";

export function generateStaticParams() {
  return GRAMMAR_N5.map((g) => ({ id: g.id }));
}

interface Params {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  const g = GRAMMAR_BY_ID.get(id);
  return { title: g ? `${g.title} · Nihongo N5` : "Lesson · Nihongo N5" };
}

export default async function GrammarLessonPage({ params }: Params) {
  const { id } = await params;
  const lesson = GRAMMAR_BY_ID.get(id);
  if (!lesson) notFound();

  return (
    <div className="space-y-5">
      <Link
        href="/quiz"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All lessons
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">{lesson.title}</h2>
          <Badge variant="muted">{lesson.pattern}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{lesson.summary}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Explanation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-line text-sm leading-relaxed">{lesson.explanation}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Examples</CardTitle>
          <CardDescription>Japanese · Romaji · English · Grammar note</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {lesson.examples.map((ex, i) => (
            <div key={i} className="space-y-1 border-l-2 border-border pl-3">
              <p className="jp text-lg leading-snug">{ex.jp}</p>
              <p className="text-sm text-muted-foreground">{ex.romaji}</p>
              <p className="text-sm">{ex.english}</p>
              {ex.note && <p className="text-xs text-muted-foreground">{ex.note}</p>}
            </div>
          ))}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Practice ({lesson.practice.length})
        </h3>
        <LessonPractice lessonId={lesson.id} />
      </section>
    </div>
  );
}
