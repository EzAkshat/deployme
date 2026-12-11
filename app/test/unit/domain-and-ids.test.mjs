import test from "node:test";
import assert from "node:assert/strict";
import { DEPLOY_DOMAIN, projectHost, projectUrl } from "../../src/lib/domain.ts";
import { ID_PATTERN } from "../../src/lib/ids.ts";
import { suggestedSubdomain } from "../../src/features/import/subdomain.ts";
import { canManageTeam, isLastOwner } from "../../src/features/teams/permissions.ts";
import { inspectClientFiles } from "../../src/features/upload/lib/client-inspection.ts";

test("domain helpers format project hosts and URLs cleanly", () => {
  assert.equal(DEPLOY_DOMAIN, "deployme.in");
  assert.equal(projectHost("demo-site"), "demo-site.deployme.in");
  assert.equal(projectUrl("demo-site"), "https://demo-site.deployme.in");
});

test("id pattern and subdomain suggestion from real TS source work as expected", () => {
  assert.equal(ID_PATTERN.test("proj_abc-123"), true);
  assert.equal(ID_PATTERN.test("../etc/passwd"), false);
  assert.equal(suggestedSubdomain("My App 2026!"), "my-app-2026");
});

test("team permissions helper enforces OWNER/MANAGER management boundary", () => {
  assert.equal(canManageTeam("OWNER"), true);
  assert.equal(canManageTeam("MANAGER"), true);
  assert.equal(canManageTeam("MEMBER"), false);
  assert.equal(
    isLastOwner(
      { userId: 1, name: "A", username: "a", email: "a@example.com", role: "OWNER" },
      1,
    ),
    true,
  );
});

test("real inspectClientFiles validates static sites and rejects secrets/executables", () => {
  const valid = inspectClientFiles([
    { file: new File(["<h1>Hi</h1>"], "index.html"), rawRelativePath: "dist/index.html", size: 9 },
    { file: new File(["body{}"], "app.css"), rawRelativePath: "dist/app.css", size: 6 },
  ]);
  assert.equal(valid.ok, true);
  assert.equal(valid.rootPrefix, "dist");
  assert.equal(valid.fileCount, 2);

  const blocked = inspectClientFiles([
    { file: new File(["<h1>Hi</h1>"], "index.html"), rawRelativePath: "index.html", size: 9 },
    { file: new File(["SECRET=1"], ".env"), rawRelativePath: ".env", size: 8 },
  ]);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error ?? "", /Sensitive credentials/);
});
