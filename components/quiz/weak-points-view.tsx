"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { recentWrongAnswers } from "@/lib/quiz/attempts";

export function WeakPointsView() {
  const wrong = useLiveQuery(() => recentWrongAnswers(50), []);

  if (!wrong) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Loading…</CardContent>
      </Card>
    );
  }

  if (wrong.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No misses yet</CardTitle>
          <CardDescription>
            Run a Practice or Mock session — wrong answers will show up here for follow-up.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        {wrong.length} unique misses across your recent quiz sessions.
      </p>
      {wrong.map((w, i) => (
        <Card key={i}>
          <CardContent className="space-y-1 p-4 text-sm">
            <p className="font-medium leading-snug">{w.prompt}</p>
            <div className="text-xs">
              <Badge variant="muted" className="mr-1.5">
                you: {w.userAnswer || "—"}
              </Badge>
              <Badge variant="muted">correct: {w.correctAnswer}</Badge>
            </div>
            <p className="text-[10px] text-muted-foreground">
              last seen {new Date(w.finishedAt).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
