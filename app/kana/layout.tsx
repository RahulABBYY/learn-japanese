import { KanaTabs } from "@/components/kana/tabs";

export const metadata = { title: "Kana · Nihongo N5" };

export default function KanaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Kana</h1>
        <p className="text-sm text-muted-foreground">
          Hiragana &amp; Katakana — recognition, writing, and speed.
        </p>
      </header>
      <KanaTabs />
      {children}
    </div>
  );
}
