// Google Drive backup: the calls to Drive (with a stand-in for the network)
// and the plain rules around them.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { DRIVE_SCOPE } from "@/lib/drive";
import { fingerprint, hasDriveAccess } from "@/server/driveRules";
import {
  BACKUP_FILE,
  DriveFailed,
  DriveRefused,
  findBackups,
  saveBackup,
} from "@/server/driveFiles";

type Call = { url: string; method: string; body?: string };

/** Answers each call in turn, and keeps what was asked. */
function fake(answers: (Response | Error)[]) {
  const calls: Call[] = [];
  const request = (async (url: string, init?: RequestInit) => {
    calls.push({
      url,
      method: init?.method ?? "GET",
      body: typeof init?.body === "string" ? init.body : undefined,
    });
    const next = answers.shift() ?? new Response("{}");
    if (next instanceof Error) throw next;
    return next;
  }) as unknown as typeof fetch;
  return { request, calls };
}
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status });

describe("Drive access", () => {
  test("needs the folder permission and a refresh token", () => {
    const scope = `email profile ${DRIVE_SCOPE}`;
    assert.equal(hasDriveAccess({ scope, refreshToken: "r" }), true);
    assert.equal(hasDriveAccess({ scope, refreshToken: null }), false);
    assert.equal(
      hasDriveAccess({ scope: "email,profile", refreshToken: "r" }),
      false,
    );
    assert.equal(
      hasDriveAccess({ scope: `email,${DRIVE_SCOPE}`, refreshToken: "r" }),
      true,
    );
    assert.equal(hasDriveAccess(null), false);
  });

  test("the fingerprint ignores when the backup was made", () => {
    const one = fingerprint({ titles: [1], exportedAt: "a" });
    assert.equal(one, fingerprint({ titles: [1], exportedAt: "b" }));
    assert.notEqual(one, fingerprint({ titles: [2], exportedAt: "a" }));
  });
});

describe("saving to Drive", () => {
  test("a first backup is created in the app folder", async () => {
    const { request, calls } = fake([json({ files: [] }), json({ id: "new" })]);
    await saveBackup("tok", '{"a":1}', request);
    assert.equal(calls.length, 2);
    assert.match(calls[0].url, /spaces=appDataFolder/);
    assert.equal(calls[1].method, "POST");
    assert.match(calls[1].url, /uploadType=multipart/);
    assert.match(calls[1].body!, /"parents":\["appDataFolder"\]/);
    assert.match(calls[1].body!, new RegExp(BACKUP_FILE));
    assert.match(calls[1].body!, /\{"a":1\}/);
  });

  test("a later backup replaces the file; strays are removed", async () => {
    const { request, calls } = fake([
      json({ files: [{ id: "one" }, { id: "two" }] }),
      json({ id: "one" }),
      new Response(null, { status: 204 }),
    ]);
    await saveBackup("tok", "{}", request);
    assert.equal(calls[1].method, "PATCH");
    assert.match(calls[1].url, /files\/one\?uploadType=media/);
    assert.equal(calls[2].method, "DELETE");
    assert.match(calls[2].url, /files\/two$/);
  });

  test("it only ever asks with the person's own token", async () => {
    const seen: string[] = [];
    const request = (async (_url: string, init?: RequestInit) => {
      seen.push(
        String((init?.headers as Record<string, string>).authorization),
      );
      return json({ files: [] });
    }) as unknown as typeof fetch;
    await findBackups("abc", request);
    assert.deepEqual(seen, ["Bearer abc"]);
  });

  test("access taken away is told apart from a passing failure", async () => {
    await assert.rejects(
      saveBackup("t", "{}", fake([json({}, 401)]).request),
      DriveRefused,
    );
    await assert.rejects(
      saveBackup(
        "t",
        "{}",
        fake([
          json(
            { error: { errors: [{ reason: "insufficientPermissions" }] } },
            403,
          ),
        ]).request,
      ),
      DriveRefused,
    );
    // Too many requests, or a Google error: try again later.
    await assert.rejects(
      saveBackup(
        "t",
        "{}",
        fake([
          json({ error: { errors: [{ reason: "rateLimitExceeded" }] } }, 403),
        ]).request,
      ),
      DriveFailed,
    );
    await assert.rejects(
      saveBackup("t", "{}", fake([json({}, 500)]).request),
      DriveFailed,
    );
  });
});
