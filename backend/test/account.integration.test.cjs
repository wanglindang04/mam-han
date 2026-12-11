const assert = require("node:assert/strict");
const { randomUUID, randomBytes } = require("node:crypto");
const { test } = require("node:test");
const OTPAuth = require("otpauth");
process.env.NODE_ENV = "test";
process.env.ADMIN_MFA_REQUIRED = "true";
process.env.SMTP_URL = "smtp://127.0.0.1:2525";
process.env.MAIL_FROM = "Mầm Hán <test@example.com>";
process.env.AUTH_ENCRYPTION_KEY ||= randomBytes(32).toString("base64");
process.env.CONSENT_REQUIRED = "true";
const { createApp } = require("../dist/create-app.js");
const {
  AccountMailService,
} = require("../dist/identity/account-mail.service.js");
const { createPool } = require("../dist/database/pool.js");
const { placementBank } = require("../dist/placement/placement-bank.js");
const { newSession, sessionHash } = require("../dist/identity/session.js");

test(
  "Account lifecycle and adaptive placement on PostgreSQL",
  { timeout: 120_000 },
  async (t) => {
    const db = createPool(process.env.DATABASE_URL, 3),
      app = await createApp();
    const mailbox = [];
    app.get(AccountMailService).send = async (message) => {
      mailbox.push(message);
      return true;
    };
    const email = `account-${randomUUID()}@example.com`,
      otherEmail = `owner-${randomUUID()}@example.com`;
    const password = "account lifecycle passphrase 123",
      newPassword = "new lifecycle passphrase 456";
    let cookie, otherCookie, userId, recoveryCodes;
    t.after(async () => {
      try {
        await db.query(
          "DELETE FROM mam_han.users WHERE email=ANY($1::text[])",
          [[email, otherEmail]],
        );
      } finally {
        await Promise.all([app.close(), db.end()]);
      }
    });
    await app.listen(0, "127.0.0.1");
    const base = await app.getUrl();
    const call = async (
      path,
      { method = "GET", body, cookie: session = cookie } = {},
    ) => {
      const response = await fetch(base + "/api/v1" + path, {
        method,
        headers: {
          Origin: process.env.WEB_ORIGIN ?? "http://127.0.0.1:57100",
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...(session ? { Cookie: session } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      return {
        status: response.status,
        body: response.status === 204 ? null : await response.json(),
        cookie: response.headers.get("set-cookie")?.split(";")[0],
      };
    };
    const post = (body) => ({ method: "POST", body });
    const tokenFor = (purpose) =>
      new URLSearchParams(
        new URL(
          mailbox.findLast((message) => message.purpose === purpose).link,
        ).hash.slice(1),
      ).get("token");

    await t.test(
      "Consent is explicit; session metadata contains no credentials",
      async () => {
        const rejected = await call(
          "/auth/register",
          post({ email, password, displayName: "Account QA" }),
        );
        assert.equal(rejected.status, 400);
        assert.equal(rejected.body.code, "CONSENT_REQUIRED");
        const registration = await call(
          "/auth/register",
          post({
            email,
            password,
            displayName: "Account QA",
            acceptPolicy: true,
          }),
        );
        assert.equal(registration.status, 201);
        cookie = registration.cookie;
        userId = (await call("/me")).body.id;
        const security = (await call("/me/security")).body;
        assert.equal(security.consentVersion, "learning-data-v1");
        assert.equal(security.sessions.length, 1);
        assert.equal(security.sessions[0].current, true);
        assert.equal(security.emailVerifiedAt, null);
        assert.ok(!JSON.stringify(security).includes("password_hash"));
        const rejectedConsent = await call(
          "/me/security/consent",
          post({ accepted: false }),
        );
        assert.equal(rejectedConsent.status, 400);
      },
    );
    await t.test(
      "Verification expires, is one-use, and is enforced when configured",
      async () => {
        process.env.AUTH_REQUIRE_VERIFIED_EMAIL = "true";
        try {
          const blocked = await call("/learning/home");
          assert.equal(blocked.status, 403);
          assert.equal(blocked.body.code, "EMAIL_VERIFICATION_REQUIRED");
          assert.equal(
            (await call("/me/security/verification", post())).status,
            202,
          );
          assert.equal(
            (await call("/me/security/verification", post())).status,
            202,
          );
          assert.equal(
            mailbox.filter((message) => message.purpose === "verify-email")
              .length,
            1,
          );
          const token = tokenFor("verify-email");
          await db.query(
            "UPDATE mam_han.account_challenges SET expires_at=now()-interval '1 second' WHERE user_id=$1",
            [userId],
          );
          assert.equal(
            (await call("/auth/verify-email", post({ token }))).status,
            400,
          );
          await db.query(
            "UPDATE mam_han.account_challenges SET expires_at=now()+interval '30 minutes' WHERE user_id=$1",
            [userId],
          );
          const race = await Promise.all(
            [1, 2].map(() => call("/auth/verify-email", post({ token }))),
          );
          assert.deepEqual(
            race.map((result) => result.status).sort(),
            [200, 400],
          );
          assert.equal((await call("/learning/home")).status, 200);
          assert.ok((await call("/me/security")).body.emailVerifiedAt);
        } finally {
          process.env.AUTH_REQUIRE_VERIFIED_EMAIL = "false";
        }
      },
    );
    await t.test(
      "Recovery response does not enumerate users; reset revokes sessions atomically",
      async () => {
        const known = await call("/auth/forgot-password", post({ email }));
        const unknown = await call(
          "/auth/forgot-password",
          post({ email: `missing-${randomUUID()}@example.com` }),
        );
        assert.equal(known.status, 202);
        assert.deepEqual(known.body, unknown.body);
        assert.equal(
          mailbox.filter((message) => message.purpose === "reset-password")
            .length,
          1,
        );
        const token = tokenFor("reset-password");
        const race = await Promise.all(
          [1, 2].map(() =>
            call(
              "/auth/reset-password",
              post({ token, password: newPassword }),
            ),
          ),
        );
        assert.deepEqual(
          race.map((result) => result.status).sort(),
          [200, 400],
        );
        assert.equal((await call("/me")).status, 401);
        assert.equal(
          (await call("/auth/login", post({ email, password }))).status,
          401,
        );
        const signedIn = await call(
          "/auth/login",
          post({ email, password: newPassword }),
        );
        assert.equal(signedIn.status, 200);
        cookie = signedIn.cookie;
        assert.equal(
          (await call("/auth/reset-password", post({ token, password })))
            .status,
          400,
        );
        const another = await call(
          "/auth/login",
          post({ email, password: newPassword }),
        );
        assert.equal(
          (await call("/me/security/sessions/revoke-others", post())).status,
          204,
        );
        assert.equal(
          (await call("/me", { cookie: another.cookie })).status,
          401,
        );
        assert.equal((await call("/me")).status, 200);
      },
    );
    await t.test(
      "MFA encrypts secrets, requires a fresh code, and supports one-use recovery",
      async () => {
        assert.equal(
          (await call("/me/security/mfa/enroll", post({ password: "wrong" })))
            .status,
          401,
        );
        const enrollment = await call(
          "/me/security/mfa/enroll",
          post({ password: newPassword }),
        );
        assert.equal(enrollment.status, 200);
        assert.match(enrollment.body.otpauthUrl, /^otpauth:\/\/totp\//);
        const {
          rows: [record],
        } = await db.query(
          "SELECT encrypted_secret FROM mam_han.user_mfa WHERE user_id=$1",
          [userId],
        );
        assert.ok(!record.encrypted_secret.includes(enrollment.body.secret));
        const otp = new OTPAuth.TOTP({
          secret: OTPAuth.Secret.fromBase32(enrollment.body.secret),
          digits: 6,
          period: 30,
        });
        const code = otp.generate();
        const { MfaService } = require("../dist/identity/mfa.service.js");
        await assert.rejects(
          () =>
            app.get(MfaService).verify(userId, code, {
              confirm: true,
              currentTokenHash: randomBytes(32),
            }),
          (error) => error.getStatus() === 401,
        );
        const confirmed = await call(
          "/me/security/mfa/confirm",
          post({ code }),
        );
        assert.equal(confirmed.status, 200);
        recoveryCodes = confirmed.body.recoveryCodes;
        assert.equal(new Set(recoveryCodes).size, 8);
        const required = await call(
          "/auth/login",
          post({ email, password: newPassword }),
        );
        assert.equal(required.body.code, "MFA_REQUIRED");
        const replay = await call(
          "/auth/login",
          post({ email, password: newPassword, otp: code }),
        );
        assert.equal(replay.status, 401);
        const backup = await call(
          "/auth/login",
          post({ email, password: newPassword, otp: recoveryCodes[0] }),
        );
        assert.equal(backup.status, 200);
        cookie = backup.cookie;
        assert.equal(
          (
            await call(
              "/auth/login",
              post({ email, password: newPassword, otp: recoveryCodes[0] }),
            )
          ).status,
          401,
        );
        assert.equal(
          (await call("/me/security")).body.recoveryCodesRemaining,
          7,
        );
      },
    );
    await t.test(
      "Administrator actions require MFA-authenticated sessions; disable is protected",
      async () => {
        await db.query(
          "INSERT INTO mam_han.user_roles(user_id,role_key) VALUES($1,'SystemAdmin')",
          [userId],
        );
        const unverified = newSession();
        await db.query(
          "INSERT INTO mam_han.sessions(user_id,token_hash,expires_at) VALUES($1,$2,$3)",
          [userId, sessionHash(unverified.token), unverified.expiresAt],
        );
        const denied = await call("/learning/home", {
          cookie: `mam_han_session=${unverified.token}`,
        });
        assert.equal(denied.body.code, "MFA_SETUP_REQUIRED");
        assert.equal((await call("/learning/home")).status, 200);
        assert.equal(
          (
            await call(
              "/me/security/mfa/disable",
              post({ password: newPassword, code: recoveryCodes[1] }),
            )
          ).status,
          403,
        );
        await db.query(
          "DELETE FROM mam_han.user_roles WHERE user_id=$1 AND role_key='SystemAdmin'",
          [userId],
        );
        assert.equal(
          (
            await call(
              "/me/security/mfa/disable",
              post({ password: newPassword, code: recoveryCodes[1] }),
            )
          ).status,
          204,
        );
        assert.equal((await call("/me")).status, 401);
        const signedIn = await call(
          "/auth/login",
          post({ email, password: newPassword }),
        );
        assert.equal(signedIn.status, 200);
        cookie = signedIn.cookie;
      },
    );
    await t.test(
      "Placement is private, resumable and adaptive; retries do not credit lessons or XP",
      async () => {
        const other = await call(
          "/auth/register",
          post({
            email: otherEmail,
            password,
            displayName: "Other Owner",
            acceptPolicy: true,
          }),
        );
        otherCookie = other.cookie;
        const starts = await Promise.all(
          [1, 2].map(() => call("/placement/attempts", post())),
        );
        assert.equal(starts[0].status, 200);
        assert.equal(starts[0].body.id, starts[1].body.id);
        let snapshot = starts[0].body;
        assert.ok(!JSON.stringify(snapshot).includes("expected"));
        assert.ok(!JSON.stringify(snapshot).includes('"bank"'));
        const answer = async (question) => {
          const source = placementBank.find((item) => item.id === question.id);
          return call(`/placement/attempts/${snapshot.id}/answer`, {
            method: "PUT",
            body: { questionId: question.id, value: source.expected },
          });
        };
        const firstQuestion = snapshot.question;
        const race = await Promise.all([
          answer(firstQuestion),
          answer(firstQuestion),
        ]);
        assert.deepEqual(
          race.map((result) => result.status),
          [200, 200],
        );
        assert.equal(race[0].body.answered, 1);
        snapshot = race[0].body;
        const path = `/placement/attempts/${snapshot.id}/answer`;
        assert.equal(
          (
            await call(path, {
              method: "PUT",
              body: { questionId: firstQuestion.id, value: "changed" },
            })
          ).status,
          409,
        );
        assert.equal(
          (
            await call(path, {
              method: "PUT",
              cookie: otherCookie,
              body: { questionId: snapshot.question.id, value: "a" },
            })
          ).status,
          404,
        );
        assert.equal((await call("/placement")).body.attempt.answered, 1);
        while (!snapshot.completed) {
          const response = await answer(snapshot.question);
          assert.equal(response.status, 200);
          snapshot = response.body;
        }
        assert.equal(snapshot.result.total, 12);
        assert.equal(snapshot.result.correct, 12);
        assert.equal(snapshot.result.confidence, "limited");
        assert.ok(snapshot.result.unavailableSkills.includes("listening"));
        assert.equal((await call("/learning/home")).body.xp, 0);
        const progress = await db.query(
          "SELECT count(*)::int AS count FROM mam_han.lesson_progress WHERE user_id=$1",
          [userId],
        );
        assert.equal(progress.rows[0].count, 0);
        assert.equal((await call("/placement")).body.attempt.completed, true);
      },
    );
    await t.test(
      "Unconfigured email never claims delivery or emits challenge tokens",
      async () => {
        delete process.env.SMTP_URL;
        assert.equal(
          (await call("/auth/capabilities")).body.emailDelivery,
          false,
        );
        const unavailable = await call(
          "/auth/forgot-password",
          post({ email }),
        );
        assert.equal(unavailable.status, 503);
        assert.ok(!JSON.stringify(unavailable.body).includes("token="));
      },
    );
  },
);
