import { AccentPicker } from "@/components/settings/AccentPicker";
import { AccountCard } from "@/components/settings/AccountCard";
import { BackupCard } from "@/components/settings/BackupCard";
import { ThemePicker } from "@/components/settings/ThemePicker";
import { CARD } from "@/components/settings/card";
import { InstallCard } from "@/components/settings/InstallCard";
import { SharedGroupsCard } from "@/components/settings/SharedGroupsCard";
import { DonateButton, DONATE_URL } from "@/components/ui/DonateButton";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";

export function SettingsView() {
  return (
    <div className="flex w-full flex-col gap-5 max-lg:gap-3 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      <header className="max-lg:sr-only">
        <h1 className="text-[22px] leading-tight font-bold tracking-tight max-lg:sr-only min-[720px]:text-[26px]">
          Settings
        </h1>
        <p className="mt-1.5 mb-4 text-[0.90625rem] text-secondary max-lg:hidden">
          Appearance and account for Continuum
        </p>
      </header>
      <section aria-labelledby="appearance" className={CARD}>
        <h2 id="appearance" className="text-body font-bold">
          Appearance
        </h2>
        <p className="mt-[3px] text-[0.84375rem] text-secondary">
          Choose how Continuum looks on this device.
        </p>
        <div className="mt-5 max-lg:mt-3.5">
          <ThemePicker />
        </div>
        <div className="mt-6 max-lg:mt-4">
          <AccentPicker />
        </div>
        {/* Only to show the chosen accent; nothing here can be pressed. */}
        <div
          aria-hidden="true"
          className="mt-[18px] flex flex-wrap items-center gap-3 rounded-md bg-bg px-4 py-3.5 text-[0.8125rem] text-secondary max-lg:mt-3.5 max-lg:gap-2 max-lg:px-3 max-lg:py-2.5 max-lg:text-[12px] max-lg:[&>span]:h-7 max-lg:[&>span]:px-3"
        >
          Preview
          <span className="flex h-8 items-center rounded-[10px] bg-accent px-3.5 font-semibold text-on-accent">
            Primary
          </span>
          <span className="flex h-8 items-center rounded-[10px] bg-accent-soft px-3.5 font-semibold text-accent-hover">
            Selected
          </span>
          Applies instantly and is saved on this device.
        </div>
      </section>
      <div className="flex flex-col gap-4">
        <SharedGroupsCard />
        <BackupCard />
        <InstallCard />
      </div>
      <AccountCard />
      {DONATE_URL && (
        <div className="flex flex-col items-center gap-2 text-[0.8125rem] text-secondary">
          <span>Free to use. Enjoying it?</span>
          <DonateButton />
        </div>
      )}
      {/* The address is shown, for a device with no mail app to open. */}
      <p className="text-center text-[0.8125rem] text-secondary">
        Need help? Write to{" "}
        <a
          href={SUPPORT_LINK}
          className="rounded-sm font-semibold break-all text-accent underline underline-offset-2"
        >
          {SUPPORT_EMAIL}
        </a>
      </p>
    </div>
  );
}
