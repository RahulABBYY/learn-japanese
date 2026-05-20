import { Construction } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ComingSoonProps {
  title: string;
  phase: string;
  bullets: string[];
}

export function ComingSoon({ title, phase, bullets }: ComingSoonProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
          <Badge variant="muted">{phase}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          This section ships in {phase}. Phase 1 wires up navigation, storage, and PWA scaffolding only.
        </p>
      </header>
      <Card>
        <CardHeader className="flex-row items-center gap-3 space-y-0">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-secondary text-secondary-foreground">
            <Construction className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <CardTitle>What to expect</CardTitle>
            <CardDescription>Planned features for {title.toLowerCase()}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5 text-sm">
            {bullets.map((b) => (
              <li key={b} className="flex gap-2 text-foreground/80">
                <span className="text-muted-foreground">·</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
