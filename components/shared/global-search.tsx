"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useLiveQuery } from "dexie-react-hooks";
import { Command, Layers, ListChecks, Plane, Search, Type } from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { getDb } from "@/lib/db/schema";
import { buildSearchEntries, searchEntries, type SearchEntry } from "@/lib/search/index";
import { cn } from "@/lib/utils";

const KIND_ICON = {
  kana: Type,
  vocab: Layers,
  grammar: ListChecks,
  phrase: Plane,
} as const;

export function GlobalSearchTrigger({ mobile = false }: { mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        {mobile ? (
          <button
            type="button"
            aria-label="Open search"
            className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-card/80 text-muted-foreground hover:text-foreground"
          >
            <Search className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card/90 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 text-left">Search kana, vocab, grammar, phrases</span>
            <span className="hidden items-center gap-1 rounded-lg border border-border/70 bg-background/80 px-2 py-1 text-[11px] md:inline-flex">
              <Command className="h-3 w-3" />
              K
            </span>
          </button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[14vh] z-50 w-[min(92vw,42rem)] -translate-x-1/2 rounded-3xl border border-border/70 bg-background p-4 shadow-2xl outline-none">
          <Dialog.Title className="sr-only">Global search</Dialog.Title>
          <GlobalSearchBody close={() => setOpen(false)} inputRef={inputRef} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function GlobalSearchBody({
  close,
  inputRef,
}: {
  close: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const router = useRouter();
  const vocabCards = useLiveQuery(() => {
    if (typeof window === "undefined") return [];
    return getDb().vocabCards.toArray();
  }, []);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const entries = useMemo(() => buildSearchEntries(vocabCards ?? []), [vocabCards]);
  const results = useMemo(() => searchEntries(entries, deferredQuery, 18), [entries, deferredQuery]);

  function go(entry: SearchEntry) {
    close();
    router.push(entry.href);
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(event) => startTransition(() => setQuery(event.target.value))}
          placeholder="Type romaji, English, kana, or a grammar name"
          className="h-12 rounded-2xl border-border/70 bg-card pl-11 pr-24 text-base"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-border/70 bg-background/80 px-2 py-1 text-[11px] text-muted-foreground">
          esc
        </span>
      </div>

      <div className="max-h-[60vh] overflow-y-auto">
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
            Nothing matched yet. Try romaji, English, or the exact Japanese text.
          </div>
        ) : (
          <div className="space-y-2">
            {results.map((entry) => {
              const Icon = KIND_ICON[entry.kind];
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => go(entry)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border border-border/60 bg-card/80 px-4 py-3 text-left transition-colors hover:border-primary/30 hover:bg-accent/40",
                  )}
                >
                  <span className="mt-0.5 grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{entry.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {entry.subtitle}
                    </span>
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-secondary-foreground">
                    {entry.kind}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
