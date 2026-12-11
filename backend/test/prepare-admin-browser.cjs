// Local-only Playwright fixture. Never provisions the user's real administrator.
const {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} = require("node:fs");
const { randomBytes } = require("node:crypto");
const { createPool } = require("../dist/database/pool.js");
const origin = process.env.WEB_ORIGIN ?? "http://127.0.0.1:57100";
if (
  process.env.NODE_ENV === "production" ||
  !["localhost", "127.0.0.1"].includes(new URL(origin).hostname)
)
  throw new Error(
    "Use a local API and a development database for browser fixtures.",
  );
const pool = createPool(process.env.DATABASE_URL, 1),
  indexFile = ".playwright-cli/admin-fixtures.json";
async function run() {
  try {
    mkdirSync(".playwright-cli", { recursive: true });
    const fixtures = existsSync(indexFile)
      ? JSON.parse(readFileSync(indexFile, "utf8"))
      : [];
    if (process.argv.includes("--cleanup")) {
      const ids = fixtures.map((fixture) => fixture.userId);
      if (!ids.length) {
        console.log("No recorded browser fixtures.");
        return;
      }
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const contents = await client.query(
          "SELECT id FROM mam_han.admin_content WHERE author_id=ANY($1::uuid[]) AND published_version IS NULL AND (slug LIKE 'qa-browser-%' OR slug LIKE 'qa-import-%')",
          [ids],
        );
        const contentIds = contents.rows.map((row) => row.id);
        await client.query(
          "DELETE FROM mam_han.admin_content WHERE id=ANY($1::uuid[])",
          [contentIds],
        );
        await client.query(
          "DELETE FROM mam_han.admin_cases WHERE created_by=ANY($1::uuid[]) AND title LIKE 'QA %'",
          [ids],
        );
        await client.query(
          "DELETE FROM mam_han.admin_media m WHERE created_by=ANY($1::uuid[]) AND source LIKE 'QA %' AND NOT EXISTS(SELECT 1 FROM mam_han.admin_content c WHERE c.body->'mediaIds' ? m.id::text) AND NOT EXISTS(SELECT 1 FROM mam_han.admin_content_versions v WHERE v.body->'mediaIds' ? m.id::text)",
          [ids],
        );
        const managed = await client.query(
          "SELECT u.id FROM mam_han.users u JOIN mam_han.admin_audit a ON a.entity_id=u.id::text AND a.entity_type='user' AND a.action='user.created' WHERE a.actor_id=ANY($1::uuid[]) AND u.email LIKE 'qa-admin-managed-%@example.com'",
          [ids],
        );
        await client.query(
          "DELETE FROM mam_han.admin_audit WHERE actor_id=ANY($1::uuid[]) OR entity_id=ANY($2::text[])",
          [ids, contentIds],
        );
        await client.query(
          "DELETE FROM mam_han.users WHERE (id=ANY($1::uuid[]) AND email LIKE 'qa-admin-browser-%@example.com') OR (id=ANY($2::uuid[]) AND email LIKE 'qa-admin-managed-%@example.com')",
          [ids, managed.rows.map((row) => row.id)],
        );
        await client.query("COMMIT");
        writeFileSync(indexFile, "[]");
        console.log("Recorded QA users and unpublished fixtures removed.");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
      return;
    }
    const email = `qa-admin-browser-${Date.now()}@example.com`,
      password = randomBytes(24).toString("base64url");
    async function call(path, body, cookie) {
      const response = await fetch(origin + "/api/v1" + path, {
        method: body ? "POST" : "GET",
        headers: {
          Origin: origin,
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json();
      if (!response.ok) throw new Error("Browser fixture setup failed.");
      return {
        data,
        cookie: response.headers.get("set-cookie")?.split(";")[0],
      };
    }
    const registered = await call("/auth/register", {
      email,
      password,
      displayName: "Quản trị QA",
      acceptPolicy: true,
    });
    const me = await call("/me", null, registered.cookie);
    fixtures.push({ email, userId: me.data.id });
    writeFileSync(indexFile, JSON.stringify(fixtures));
    await pool.query(
      "INSERT INTO mam_han.user_roles(user_id,role_key) VALUES($1,'SystemAdmin') ON CONFLICT DO NOTHING",
      [me.data.id],
    );
    let recovery = null;
    if (process.env.ADMIN_MFA_REQUIRED === "true") {
      const OTPAuth = require("otpauth");
      const enrollment = await call(
        "/me/security/mfa/enroll",
        { password },
        registered.cookie,
      );
      const otp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(enrollment.data.secret),
        digits: 6,
        period: 30,
      });
      const confirmation = await call(
        "/me/security/mfa/confirm",
        { code: otp.generate() },
        registered.cookie,
      );
      recovery = confirmation.data.recoveryCodes[0];
    }
    const fixture = { email, password, recovery, userId: me.data.id };
    writeFileSync(
      ".playwright-cli/admin-fixture.json",
      JSON.stringify(fixture),
    );
    writeFileSync(
      ".playwright-cli/admin-prepare.js",
      `async (page)=>{await page.context().clearCookies();await page.goto(${JSON.stringify(origin + "/login")});await page.evaluate(fixture=>sessionStorage.setItem('mam-han-admin-qa',JSON.stringify(fixture)),${JSON.stringify(fixture)});return{ready:true};}`,
    );
    console.log(
      "QA administrator prepared. Credential files are local and Git-ignored.",
    );
  } finally {
    await pool.end();
  }
}
run().catch(() => {
  console.error("Browser fixture operation failed. No credentials logged.");
  process.exitCode = 1;
});
