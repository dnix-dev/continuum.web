import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import { QrCard } from "@/components/info/QrCard";
import { InfoPage, Section } from "@/components/info/InfoPage";

export const metadata: Metadata = pageMeta({
  title: "Support Continuum",
  description:
    "Continuum is free to use. If it keeps your place well, you can help keep it going. Any amount helps, and nothing is locked behind it.",
  path: "/donate",
});

// Drawn when the app is built, when the pictures in public/ are at hand.
export const dynamic = "force-static";

/** The GCash code's picture, if it has been added. */
const picture = () =>
  ["png", "jpg"]
    .map((kind) => `/donate/gcash.${kind}`)
    .find((path) => existsSync(join(process.cwd(), "public", path)));

export default function Donate() {
  return (
    <InfoPage
      title="Support Continuum"
      intro="Continuum is free to use. If it keeps your place well, you can help keep it going. Any amount helps, and nothing is locked behind it."
    >
      <div className="w-full max-w-md self-center">
        <QrCard
          id="gcash"
          name="GCash (QR Ph)"
          hint="Scan with GCash, Maya or your bank’s app."
          src={picture()}
        />
      </div>
      <Section heading="Paying from this phone?">
        <p>
          Save the code, then choose it from your photos in your payment app’s
          QR scanner.
        </p>
      </Section>
    </InfoPage>
  );
}
