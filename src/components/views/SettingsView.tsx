import { AccentPicker } from "@/components/settings/AccentPicker";
import { AccountCard } from "@/components/settings/AccountCard";
import { ThemePicker } from "@/components/settings/ThemePicker";

export function SettingsView() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-large-title font-semibold">Settings</h1>
      <ThemePicker />
      <AccentPicker />
      <AccountCard />
    </div>
  );
}
