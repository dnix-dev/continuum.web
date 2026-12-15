import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import {
  Contact,
  External,
  InfoPage,
  List,
  Section,
} from "@/components/info/InfoPage";

export const metadata: Metadata = pageMeta({
  title: "Privacy · Continuum",
  description: "What Continuum keeps about you, why, and who else is involved.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <InfoPage
      title="Privacy"
      intro="What Continuum keeps about you, why, and who else is involved."
      draft
    >
      <Section heading="What we keep">
        <List
          items={[
            "Your account: name, email and, if you add one, a profile picture (a Google account brings its own).",
            "Your password, only as a scrambled form (a hash) that can't be turned back into the password.",
            "If you sign in with Google: the name, email and picture Google shares, and the keys it issues for that sign-in.",
            "If you turn on Google Drive backup: a copy of your library in a hidden folder of your own Google Drive, which only Continuum can open, and the key Google issues for that (kept scrambled).",
            "Your library: titles, what you ticked and when, where you stopped, notes, tags, groups and your own entries.",
            "Pictures you upload as posters. They are shrunk on your device first, which drops details such as where a photo was taken, and only you can see them.",
            "For each sign-in: its expiry and, where available, the IP address and browser it came from.",
            "To stop abuse, how often an IP address has signed up, signed in or searched. This is held briefly in the server's memory, not in the database.",
          ]}
        />
        <p>
          We use this only to sign you in, protect accounts and show you your
          library. There is no advertising, and we don&apos;t sell your
          information.
        </p>
        <p>
          We count visits with Vercel Web Analytics: the page opened, the site
          you came from, your country, and your kind of device and browser.
          Vercel Speed Insights also measures how quickly pages load and
          respond. Neither sets a cookie or follows you to other sites.
        </p>
        <p>
          To deal with abuse, an administrator can see your name, email, profile
          picture, join date, how many titles you track and the groups you
          share, and can hide a shared group, stop an account sharing or block
          it. The admin pages don&apos;t show your titles, progress or notes
          unless you put titles in a group you share.
        </p>
      </Section>
      <Section heading="The demo">
        <p>
          &quot;Try the demo&quot; makes a temporary account without your name
          or email, filled with sample titles. What you do in it is removed
          after half a day, usually within the day that follows. Pictures
          can&apos;t be uploaded to it.
        </p>
      </Section>
      <Section heading="Where it runs">
        <p>
          The live site runs on{" "}
          <External href="https://vercel.com/legal/privacy-policy">
            Vercel
          </External>{" "}
          and keeps its database with{" "}
          <External href="https://neon.com/privacy-policy">Neon</External>. They
          process what is described here on our behalf, and may keep ordinary
          server logs, including IP addresses.
        </p>
      </Section>
      <Section heading="Cookies and browser storage">
        <p>
          A cookie keeps you signed in. Your browser also remembers your theme,
          accent colour and what you last searched in (All, Watch or Read), how
          often you have opened the app and when you declined to install it, and
          a short-lived note used to recover from an out-of-date page. None of
          these are used to track you.
        </p>
      </Section>
      <Section heading="Other services">
        <List
          items={[
            <>
              <External href="https://www.themoviedb.org/privacy-policy">
                TMDB
              </External>{" "}
              and{" "}
              <External href="https://www.tvmaze.com/site/privacy">
                TVmaze
              </External>{" "}
              and{" "}
              <External href="https://www.mangaupdates.com/">
                MangaUpdates
              </External>
              : when you search to add a title, our server sends them the words
              you typed, not who you are.
            </>,
            <>
              <External href="https://resend.com/legal/privacy-policy">
                Resend
              </External>
              : when you sign up with an email and password, our server sends
              them your name and email address, so they can deliver the link
              that confirms it.
            </>,
            "If you search for a poster, our server sends the words you typed to TMDB or Open Library.",
            "If you open More info, or a movie's page on a wide screen, our server asks TMDB, TVmaze or MangaUpdates about that title.",
            "Posters load straight from TMDB, TVmaze, MangaUpdates or Open Library (with the Internet Archive, which hosts its covers), so they can see your IP address and browser, as with any image on the web.",
            <>
              <External href="https://policies.google.com/privacy">
                Google
              </External>
              : only if you choose to sign in with it or to back up to its
              Drive. Continuum asks for one permission, a hidden folder it makes
              itself, and can&apos;t see anything else in your Drive.
            </>,
          ]}
        />
      </Section>
      <Section heading="Keeping and deleting">
        <p>
          Your information is kept while your account exists. You can delete
          titles, notes and entries yourself, or your whole account in Settings.
          Deleting the account removes your profile, sign-in details, library
          and uploaded pictures at once, and can&apos;t be undone. Titles and
          episode lists from the sources stay, as they hold nothing about you.
        </p>
        <p>
          Disconnecting Google Drive in Settings, or deleting your account,
          deletes the copy in your Drive and the key. If Google can&apos;t be
          reached at that moment, remove it yourself in your Google account:
          Manage apps, Continuum, Delete hidden app data.
        </p>
        <p>
          If you used Google, it may keep listing Continuum among your connected
          apps until you remove it in your Google account. Copies in the
          database&apos;s restore history go after a short while. <Contact />
        </p>
      </Section>
      <Section heading="Changes">
        <p>This page will be updated when what the app does changes.</p>
      </Section>
    </InfoPage>
  );
}
