import type { Metadata } from "next";
import { Contact, InfoPage, List, Section } from "@/components/info/InfoPage";

export const metadata: Metadata = { title: "Terms · Continuum" };

export default function Terms() {
  return (
    <InfoPage
      title="Terms of use"
      intro="The basic rules for using Continuum. By creating an account you agree to them."
      draft
    >
      <Section heading="The service">
        <p>
          Continuum is a free, non-commercial portfolio project for tracking
          your progress through things you watch and read. It doesn&apos;t host,
          stream or link to any of them.
        </p>
      </Section>
      <Section heading="Your account">
        <List
          items={[
            "Give an email address that is yours.",
            "Keep your password to yourself. There is no password reset yet, so keep it somewhere safe.",
            "You are responsible for what is done with your account.",
          ]}
        />
      </Section>
      <Section heading="The demo">
        <p>
          A demo account is temporary and removed after a day. Don&apos;t put
          anything in it that you want to keep, or anything personal.
        </p>
      </Section>
      <Section heading="What you add">
        <p>
          Your notes, tags and entries remain yours. We store them only to show
          them to you. Don&apos;t add anything unlawful.
        </p>
      </Section>
      <Section heading="Fair use">
        <List
          items={[
            "Don't try to reach other people's accounts or data.",
            "Don't overload the service or collect its data automatically.",
            "Don't use information from it commercially; its sources don't allow that.",
          ]}
        />
      </Section>
      <Section heading="No guarantees">
        <p>
          Continuum is provided as it is. It may change, stop or lose data, and
          information from its sources may be wrong or incomplete. Keep your own
          record of anything you can&apos;t afford to lose. As far as the law
          allows, we aren&apos;t liable for loss caused by using it.
        </p>
      </Section>
      <Section heading="Ending">
        <p>
          You can stop using Continuum at any time. Accounts that break these
          rules may be closed.
        </p>
      </Section>
      <Section heading="Changes">
        <p>
          These terms may change. Continuing to use Continuum means you accept
          the current version. <Contact />
        </p>
      </Section>
    </InfoPage>
  );
}
