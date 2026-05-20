"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Sparkles } from "lucide-react";
import { seedN5Deck } from "@/lib/srs/seed";
import { VOCAB_N5_COUNT } from "@/lib/data/vocab-n5";

interface SeedBannerProps {
  onSeeded?: () => void;
  variant?: "empty" | "partial";
  current?: number;
}

export function SeedBanner({ onSeeded, variant = "empty", current = 0 }: SeedBannerProps) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSeed() {
    setBusy(true);
    try {
      const summary = await seedN5Deck();
      setMsg(`Inserted ${summary.inserted}, skipped ${summary.skipped}. Total ${summary.total}.`);
      onSeeded?.();
    } catch (e) {
      setMsg(`Seed failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <span className="grid h-10 w-10 place-items-center rounded-md bg-secondary text-secondary-foreground">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <CardTitle>
            {variant === "empty" ? "Seed the N5 deck" : "Top up the N5 deck"}
          </CardTitle>
          <CardDescription>
            {variant === "empty"
              ? `Loads ${VOCAB_N5_COUNT} N5 vocabulary cards from the open-anki-jlpt-decks dataset (MIT).`
              : `Deck has ${current} / ${VOCAB_N5_COUNT} cards. Re-running adds any missing.`}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button type="button" onClick={handleSeed} disabled={busy}>
          <Download className="h-4 w-4" />
          {busy ? "Seeding…" : variant === "empty" ? "Seed deck" : "Top up"}
        </Button>
        {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
      </CardContent>
    </Card>
  );
}
