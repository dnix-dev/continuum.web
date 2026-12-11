// Acting on reports of shared groups.
//
//   npm run moderate                      list reported and hidden groups
//   npm run moderate hide <token>         take a group out of search and presets
//   npm run moderate restore <token>      list it again and clear its reports
//   npm run moderate block <email>        stop an account sharing; ends its links
//   npm run moderate unblock <email>
//   npm run moderate ban <email>          no sign-in; or no sign-up if unknown
//   npm run moderate unban <email>
//   npm run moderate admin <email>        let an account open /admin
//   npm run moderate unadmin <email>
import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

async function main() {
  const { db } = await import("@/server/db");
  const { banUser, blockEmail, setSharingBlocked, unbanUser, unblockEmail } =
    await import("@/server/admin/users");
  const [command, target] = process.argv.slice(2);

  if (!command) {
    const groups = await db.group.findMany({
      where: { OR: [{ reports: { some: {} } }, { hiddenByModerator: true }] },
      include: {
        user: { select: { name: true, email: true } },
        reports: { select: { reason: true } },
      },
    });
    for (const group of groups) {
      console.log(
        `${group.name} by ${group.user.name} <${group.user.email}>\n` +
          `  token: ${group.shareToken ?? "(not shared)"}\n` +
          `  reports: ${group.reports.map((r) => r.reason).join(", ") || "none"}` +
          `${group.hiddenByModerator ? "\n  hidden by you" : ""}`,
      );
    }
    if (!groups.length) console.log("Nothing reported.");
  } else if ((command === "hide" || command === "restore") && target) {
    const group = await db.group.findUniqueOrThrow({
      where: { shareToken: target },
      select: { id: true },
    });
    const hide = command === "hide";
    await db.group.update({
      where: { id: group.id },
      data: { hiddenByModerator: hide },
    });
    if (!hide) {
      await db.groupReport.deleteMany({ where: { groupId: group.id } });
    }
    console.log(hide ? "Hidden." : "Restored.");
  } else if ((command === "block" || command === "unblock") && target) {
    const { id } = await db.user.findUniqueOrThrow({
      where: { email: target },
      select: { id: true },
    });
    await setSharingBlocked(id, command === "block");
    console.log(command === "block" ? "Blocked; links ended." : "Unblocked.");
  } else if (command === "ban" && target) {
    const user = await db.user.findUnique({
      where: { email: target },
      select: { id: true },
    });
    if (user) {
      console.log(
        (await banUser(user.id))
          ? "Banned."
          : "An admin can't be banned; run unadmin first.",
      );
    } else {
      const added = (await blockEmail(target)) === "added";
      console.log(added ? "No account yet; sign-up blocked." : "Not an email.");
    }
  } else if (command === "unban" && target) {
    const user = await db.user.findUnique({
      where: { email: target },
      select: { id: true },
    });
    if (user) await unbanUser(user.id);
    await unblockEmail(target);
    console.log("Unbanned.");
  } else if ((command === "admin" || command === "unadmin") && target) {
    const isAdmin = command === "admin";
    await db.user.update({ where: { email: target }, data: { isAdmin } });
    console.log(isAdmin ? "Can open /admin." : "No longer an admin.");
  } else {
    console.log(
      "Use: hide|restore <token>, block|unblock|ban|unban|admin|unadmin <email>.",
    );
  }
  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
