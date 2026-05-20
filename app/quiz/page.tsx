import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GRAMMAR_N5 } from "@/lib/data/grammar-n5";

export default function QuizLessonsPage() {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Grammar lessons ({GRAMMAR_N5.length})
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {GRAMMAR_N5.map((g) => (
          <Link key={g.id} href={`/quiz/grammar/${g.id}`} className="group">
            <Card className="h-full transition-colors group-hover:border-foreground/20 group-hover:bg-accent/40">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{g.title}</CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <CardDescription>{g.pattern}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-foreground/80">{g.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.tags.map((t) => (
                    <Badge key={t} variant="muted">
                      {t}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {g.examples.length} examples · {g.practice.length} practice questions
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
