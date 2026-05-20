"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface StrokeSvgProps {
  codepoint: string;
  className?: string;
  showNumbers?: boolean;
  ariaLabel?: string;
}

function transformSvg(raw: string, showNumbers: boolean): string {
  let html = raw;
  html = html.replace(/<\?xml[^?]*\?>/g, "");
  html = html.replace(/<!DOCTYPE[\s\S]*?\]>/g, "");
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  if (!showNumbers) {
    html = html.replace(/id="kvg:StrokeNumbers_[^"]*"/, '$& style="display:none"');
  } else {
    html = html.replace(
      /id="kvg:StrokeNumbers_[^"]*"/,
      '$& style="font-size:8px;fill:#9ca3af;font-family:sans-serif"',
    );
  }
  return html;
}

export function StrokeSvg(props: StrokeSvgProps) {
  // Remount the loader whenever the source SVG changes so its initial state is fresh
  // (lets us avoid synchronous setState inside an effect — see react-hooks/set-state-in-effect).
  return <StrokeSvgLoader key={`${props.codepoint}-${props.showNumbers}`} {...props} />;
}

function StrokeSvgLoader({
  codepoint,
  className,
  showNumbers = true,
  ariaLabel,
}: StrokeSvgProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/stroke-svgs/kana/${codepoint}.svg`)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.text();
      })
      .then((text) => {
        if (!cancelled) setSvg(transformSvg(text, showNumbers));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [codepoint, showNumbers]);

  if (error) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className={cn(
          "grid place-items-center rounded-md border border-dashed border-border text-xs text-muted-foreground",
          className,
        )}
      >
        no stroke order
      </div>
    );
  }

  if (!svg) {
    return (
      <div
        className={cn(
          "grid animate-pulse place-items-center rounded-md bg-secondary text-xs text-muted-foreground",
          className,
        )}
        aria-busy="true"
      >
        …
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={cn("stroke-svg-wrap [&_svg]:w-full [&_svg]:h-full [&_path]:dark:!stroke-zinc-100", className)}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
