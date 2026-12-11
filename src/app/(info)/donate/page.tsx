import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { QrCard } from "@/components/info/QrCard";
import { InfoPage, Section } from "@/components/info/InfoPage";

export const metadata: Metadata = { title: "Support Continuum" };

// Drawn when the app is built, when the pictures in public/ are at hand.
export const dynamic = "force-static";

const CODES = [
  {
    id: "qrph",
    name: "QR Ph",
    hint: "Scan with GCash, Maya or your bank’s app.",
  },
  {
    id: "paypal",
    name: "PayPal",
    hint: "Scan with the PayPal app.",
    // Left empty, there is no button.
    link: process.env.NEXT_PUBLIC_PAYPAL_ME_URL,
  },
];

/** The picture saved for a way to pay, if it has been added. */
const picture = (id: string) =>
  ["png", "jpg"]
    .map((kind) => `/donate/${id}.${kind}`)
    .find((path) => existsSync(join(process.cwd(), "public", path)));

export default function Donate() {
  return (
    <InfoPage
      title="Support Continuum"
      intro="Continuum is free to use. If it keeps your place well, you can help keep it going. Any amount helps, and nothing is locked behind it."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {CODES.map(({ id, name, hint, link }) => (
          <QrCard
            key={id}
            id={id}
            name={name}
            hint={hint}
            src={picture(id)}
            link={link}
          />
        ))}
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
