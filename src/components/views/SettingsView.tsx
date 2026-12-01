import { AccentPicker } from "@/components/settings/AccentPicker";
import { AccountCard } from "@/components/settings/AccountCard";
import { ThemePicker } from "@/components/settings/ThemePicker";

export function SettingsView() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-large-title font-semibold">Settings</h1>
      {/* How the app looks, together; your account has its own card. */}
      <section
        aria-label="Appearance"
        className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm"
      >
        <ThemePicker />
        <div className="border-t border-border pt-3">
          <AccentPicker />
        </div>
      </section>
      <AccountCard />
    </div>
  );
}
