"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Upload, RotateCcw, Volume2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectNative } from "@/components/ui/select-native";
import { useSettingsStore } from "@/stores/settings-store";
import { exportBackup, importBackup, resetAllData } from "@/lib/db/operations";
import { getTtsSnapshot, loadVoices, speak, isTtsAvailable } from "@/lib/tts/speech";
import { dayNumber, daysUntilExam, TOTAL_PREP_DAYS } from "@/lib/date";

const SAMPLE_JP = "こんにちは。日本語を勉強しています。";

export function SettingsForm() {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);
  const load = useSettingsStore((s) => s.load);
  const update = useSettingsStore((s) => s.update);
  const reload = useSettingsStore((s) => s.reload);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const importInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!isTtsAvailable()) return;
    void loadVoices().then(() => {
      const snap = getTtsSnapshot();
      setVoices(snap.jaVoices.length > 0 ? snap.jaVoices : snap.voices);
    });
  }, []);

  const ttsAvail = loaded ? isTtsAvailable() : true;

  const day = useMemo(() => dayNumber(settings.startDate), [settings.startDate]);
  const examDays = useMemo(() => daysUntilExam(settings.examDate), [settings.examDate]);

  async function handleExport() {
    setBusy("export");
    try {
      const payload = await exportBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `nihongo-n5-backup-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg("Backup downloaded.");
    } catch (e) {
      setMsg(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleImport(file: File) {
    setBusy("import");
    try {
      const text = await file.text();
      const json: unknown = JSON.parse(text);
      const result = await importBackup(json);
      await reload();
      window.setTimeout(() => window.location.reload(), 500);
      setMsg(`Imported ${result.replaced} records. Reloading state…`);
    } catch (e) {
      setMsg(`Import failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleReset() {
    if (!window.confirm("This will erase ALL local progress. Type-check by clicking Cancel to abort. Continue?")) return;
    setBusy("reset");
    try {
      await resetAllData();
      await load();
      window.setTimeout(() => window.location.reload(), 400);
      setMsg("All local data cleared.");
    } catch (e) {
      setMsg(`Reset failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  if (!loaded) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Loading settings…</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Course timeline</CardTitle>
          <CardDescription>Day {day} of {TOTAL_PREP_DAYS} · {examDays} days to exam</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="startDate">Start date</Label>
            <Input
              id="startDate"
              type="date"
              value={settings.startDate}
              onChange={(e) => void update({ startDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="examDate">Exam date</Label>
            <Input
              id="examDate"
              type="date"
              value={settings.examDate}
              onChange={(e) => void update({ examDate: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily goals</CardTitle>
          <CardDescription>Used by the SRS engine to cap new-card intake.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="dailyNewCards">New cards per day</Label>
            <Input
              id="dailyNewCards"
              type="number"
              min={0}
              max={200}
              value={settings.dailyNewCards}
              onChange={(e) => void update({ dailyNewCards: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dailyReviewCap">Max reviews per day</Label>
            <Input
              id="dailyReviewCap"
              type="number"
              min={0}
              max={1000}
              value={settings.dailyReviewCap}
              onChange={(e) => void update({ dailyReviewCap: Number(e.target.value) })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Speech (TTS)</CardTitle>
          <CardDescription>
            {ttsAvail
              ? "Picks the first ja-JP voice unless you choose one."
              : "TTS unavailable on this device."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ttsVoice">Voice</Label>
            <SelectNative
              id="ttsVoice"
              value={settings.ttsVoiceURI ?? ""}
              disabled={!ttsAvail || voices.length === 0}
              onChange={(e) => void update({ ttsVoiceURI: e.target.value || null })}
            >
              <option value="">Auto (first ja-JP)</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} — {v.lang}
                </option>
              ))}
            </SelectNative>
            {ttsAvail && voices.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No voices detected yet. iOS Safari loads voices after the first TTS call — tap Test once.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="ttsRate">Rate ({settings.ttsRate.toFixed(2)}×)</Label>
            <Input
              id="ttsRate"
              type="range"
              min={0.5}
              max={1.5}
              step={0.05}
              value={settings.ttsRate}
              onChange={(e) => void update({ ttsRate: Number(e.target.value) })}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!ttsAvail}
            onClick={() => speak(SAMPLE_JP, { voiceURI: settings.ttsVoiceURI, rate: settings.ttsRate })}
          >
            <Volume2 className="h-4 w-4" />
            Test
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Theme preference for this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="theme">Theme</Label>
            <SelectNative
              id="theme"
              value={settings.theme}
              onChange={(e) => void update({ theme: e.target.value as "system" | "light" | "dark" })}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </SelectNative>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backup & restore</CardTitle>
          <CardDescription>JSON file with every record on this device.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={handleExport} disabled={busy !== null}>
              <Download className="h-4 w-4" />
              Export JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => importInput.current?.click()}
              disabled={busy !== null}
            >
              <Upload className="h-4 w-4" />
              Import JSON
            </Button>
            <input
              ref={importInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImport(f);
                e.target.value = "";
              }}
            />
          </div>
          {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />
            <CardTitle>Danger zone</CardTitle>
          </div>
          <CardDescription>Permanently clears every record in this browser&apos;s IndexedDB.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="destructive" onClick={handleReset} disabled={busy !== null}>
            <RotateCcw className="h-4 w-4" />
            Reset all data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
