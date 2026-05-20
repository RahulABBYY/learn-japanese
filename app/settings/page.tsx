import { SettingsForm } from "@/components/settings/settings-form";

export const metadata = { title: "Settings · Nihongo N5" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Everything is stored locally on this device. Use Export to back up.
        </p>
      </header>
      <SettingsForm />
    </div>
  );
}
