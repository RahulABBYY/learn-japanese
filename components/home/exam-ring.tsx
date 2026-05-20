import { Flame } from "lucide-react";

export function ExamRing({
  day,
  totalDays,
  streak,
  examDays,
}: {
  day: number;
  totalDays: number;
  streak: number;
  examDays: number;
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, day / totalDays));
  const dashOffset = circumference - circumference * progress;

  return (
    <div className="relative mx-auto grid h-52 w-52 place-items-center">
      <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="80" cy="80" r={radius} className="fill-none stroke-primary/10" strokeWidth="12" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          className="fill-none stroke-primary"
          strokeLinecap="round"
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="relative z-10 text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Day</p>
        <p className="text-5xl font-semibold tabular-nums">{day}</p>
        <p className="text-sm text-muted-foreground">of {totalDays}</p>
        <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Flame className="h-3.5 w-3.5" />
          {streak} day streak
        </div>
        {examDays >= 0 && <p className="mt-3 text-xs text-muted-foreground">{examDays} days to JLPT N5</p>}
      </div>
    </div>
  );
}
