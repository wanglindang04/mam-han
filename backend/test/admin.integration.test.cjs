const assert = require("node:assert/strict");
const { test } = require("node:test");
const { randomUUID, randomBytes } = require("node:crypto");
const OTPAuth = require("otpauth");
const sharp = require("sharp");
process.env.NODE_ENV = "test";
process.env.CONSENT_REQUIRED = "true";
process.env.AUTH_REQUIRE_VERIFIED_EMAIL = "false";
process.env.ADMIN_MFA_REQUIRED = "true";
process.env.AUTH_ENCRYPTION_KEY ||= randomBytes(32).toString("base64");
const { createApp } = require("../dist/create-app.js");
const { createPool } = require("../dist/database/pool.js");
const { hashPassword } = require("../dist/identity/credentials.js");

test(
  "Admin console authorization, content publication and operations on PostgreSQL",
  { timeout: 180_000 },
  async (t) => {
    const app = await createApp(),
      db = createPool(process.env.DATABASE_URL, 3),
      prefix = `qa-${randomUUID().slice(0, 8)}`,
      password = "admin integration secure passphrase 123";
    const emails = [],
      contentIds = [],
      lessonIds = [],
      mediaIds = [],
      caseIds = [],
      users = [];
    await app.listen(0, "127.0.0.1");
    const base = await app.getUrl(),
      origin = process.env.WEB_ORIGIN ?? "http://127.0.0.1:57100";
    t.after(async () => {
      const cleanup = await db.connect();
      try {
        await cleanup.query("BEGIN");
        await cleanup.query(
          "DELETE FROM mam_han.admin_audit WHERE actor_id=ANY($1::uuid[]) OR entity_id=ANY($2::text[])",
          [users, contentIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.admin_cases WHERE id=ANY($1::uuid[])",
          [caseIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.admin_content_versions WHERE content_id=ANY($1::uuid[])",
          [contentIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.admin_content WHERE id=ANY($1::uuid[])",
          [contentIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.users WHERE email=ANY($1::text[])",
          [emails],
        );
        await cleanup.query(
          "DELETE FROM mam_han.exercises WHERE lesson_id=ANY($1::text[])",
          [lessonIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.lesson_versions WHERE lesson_id=ANY($1::text[])",
          [lessonIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.lessons WHERE id=ANY($1::text[])",
          [lessonIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.review_targets WHERE split_part(id,chr(58)||chr(118),1)=ANY($1::text[])",
          [contentIds],
        );
        await cleanup.query(
          "DELETE FROM mam_han.admin_media WHERE id=ANY($1::uuid[])",
          [mediaIds],
        );
        await cleanup.query("COMMIT");
      } catch (error) {
        await cleanup.query("ROLLBACK");
        throw error;
      } finally {
        cleanup.release();
        await Promise.all([app.close(), db.end()]);
      }
    });
    const request = async (cookie, path, { method = "GET", body } = {}) => {
      const response = await fetch(`${base}/api/v1${path}`, {
        method,
        headers: {
          Origin: origin,
          ...(cookie ? { Cookie: cookie } : {}),
          ...(body ? { "Content-Type": "application/json" } : {}),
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
    async function makeUser(name, roles = ["Learner"]) {
      const email = `${prefix}-${name}@example.com`;
      emails.push(email);
      const created = await request(
        null,
        "/auth/register",
        post({
          email,
          password,
          displayName: `QA ${name}`,
          acceptPolicy: true,
        }),
      );
      assert.equal(created.status, 201, JSON.stringify(created.body));
      const me = await request(created.cookie, "/me");
      users.push(me.body.id);
      if (roles.length)
        await db.query(
          "INSERT INTO mam_han.user_roles(user_id,role_key) SELECT $1,unnest($2::text[]) ON CONFLICT DO NOTHING",
          [me.body.id, roles],
        );
      return { id: me.body.id, email, cookie: created.cookie };
    }
    async function enableMfa(user, pass = password) {
      const enrollment = await request(
        user.cookie,
        "/me/security/mfa/enroll",
        post({ password: pass }),
      );
      assert.equal(enrollment.status, 200);
      const otp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(enrollment.body.secret),
        digits: 6,
        period: 30,
      });
      assert.equal(
        (
          await request(
            user.cookie,
            "/me/security/mfa/confirm",
            post({ code: otp.generate() }),
          )
        ).status,
        200,
      );
    }
    const learner = await makeUser("learner");
    const admin = await makeUser("admin", ["SystemAdmin"]);
    const reviewer = await makeUser("reviewer", ["ContentReviewer"]);
    const author = await makeUser("author", [
      "ContentAuthor",
      "ContentReviewer",
    ]);
    const asAdmin = (path, options) => request(admin.cookie, path, options),
      asReviewer = (path, options) => request(reviewer.cookie, path, options),
      asAuthor = (path, options) => request(author.cookie, path, options);
    async function content(actor, input) {
      const result = await actor("/admin/content", post(input));
      assert.equal(result.status, 201, JSON.stringify(result.body));
      contentIds.push(result.body.id);
      return result.body.id;
    }
    async function detail(id) {
      return (await asAdmin(`/admin/content/${id}`)).body;
    }
    async function action(actor, id, operation) {
      const record = await detail(id);
      const result = await actor(
        `/admin/content/${id}/actions`,
        post({
          action: operation,
          revision: record.revision,
          reason: "QA xác minh quy trình quản trị.",
        }),
      );
      return result;
    }
    async function publish(id, owner = asAdmin) {
      assert.equal((await action(owner, id, "submit")).status, 200);
      assert.equal((await action(asReviewer, id, "approve")).status, 200);
      const result = await action(asAdmin, id, "publish");
      assert.equal(result.status, 200, JSON.stringify(result.body));
      return result;
    }
    const vocabulary = {
      kind: "vocabulary",
      slug: `${prefix}-word`,
      title: "Từ vựng QA",
      summary: "",
      body: {
        glyph: "测试",
        traditional: "測試",
        pinyin: "cèshì",
        meaningVi: "kiểm tra",
        meaningEn: "test",
        source: "original QA material",
        license: "project-original-demo",
        mediaIds: [],
      },
    };

    await t.test(
      "Admin APIs deny guests and learners; bootstrap password and MFA gates are enforced",
      async () => {
        assert.equal((await request(null, "/admin/dashboard")).status, 401);
        assert.equal(
          (await request(learner.cookie, "/admin/dashboard")).status,
          403,
        );
        await db.query(
          "UPDATE mam_han.users SET password_hash=$2,password_change_required=true,bootstrap_expires_at=now()+interval '24 hours' WHERE id=$1",
          [admin.id, await hashPassword("tmp-42")],
        );
        assert.equal(
          (await asAdmin("/admin/dashboard")).body.code,
          "PASSWORD_CHANGE_REQUIRED",
        );
        assert.equal(
          (
            await asAdmin(
              "/me/security/password",
              post({ password: "tmp-42", newPassword: "short" }),
            )
          ).status,
          400,
        );
        assert.equal(
          (
            await asAdmin(
              "/me/security/password",
              post({ password: "tmp-42", newPassword: password }),
            )
          ).status,
          200,
        );
        assert.equal(
          (await asAdmin("/admin/dashboard")).body.code,
          "MFA_SETUP_REQUIRED",
        );
        await enableMfa(admin);
        await enableMfa(reviewer);
        await enableMfa(author);
        const dashboard = await asAdmin("/admin/dashboard");
        assert.equal(dashboard.status, 200);
        assert.ok(dashboard.body.stats.users >= 4);
        assert.equal(dashboard.body.activity.length, 14);
        assert.equal((await asReviewer("/admin/users")).status, 403);
      },
    );
    let wordId;
    await t.test(
      "Content validation, optimistic locking, independent approval and immutable publication",
      async () => {
        const invalid = await asAuthor(
          "/admin/content",
          post({ ...vocabulary, body: { ...vocabulary.body, license: "" } }),
        );
        assert.equal(invalid.status, 400);
        wordId = await content(asAuthor, vocabulary);
        assert.equal((await action(asAdmin, wordId, "publish")).status, 409);
        const current = await detail(wordId);
        const updates = await Promise.all(
          ["A", "B"].map((title) =>
            asAuthor(`/admin/content/${wordId}`, {
              method: "PATCH",
              body: {
                revision: current.revision,
                reason: "QA thay đổi tiêu đề đồng thời.",
                content: { ...vocabulary, title: `Từ QA ${title}` },
              },
            }),
          ),
        );
        assert.deepEqual(
          updates.map((update) => update.status).sort(),
          [200, 409],
        );
        assert.equal((await action(asAuthor, wordId, "submit")).status, 200);
        const self = await action(asAuthor, wordId, "approve");
        assert.equal(self.status, 403);
        assert.equal(self.body.code, "SELF_REVIEW_DENIED");
        assert.equal((await action(asReviewer, wordId, "approve")).status, 200);
        assert.equal((await action(asAdmin, wordId, "publish")).status, 200);
        const published = await detail(wordId);
        assert.equal(published.status, "published");
        assert.equal(published.versions.length, 1);
        assert.equal(
          (
            await asAuthor(`/admin/content/${wordId}`, {
              method: "PATCH",
              body: {
                revision: published.revision,
                reason: "QA không được sửa bản đã phát hành.",
                content: vocabulary,
              },
            })
          ).status,
          409,
        );
        assert.equal((await action(asAuthor, wordId, "fork")).status, 200);
        assert.equal(
          (await detail(wordId)).versions[0].body.meaningVi,
          "kiểm tra",
        );
      },
    );
    await t.test(
      "Lesson publishing connects to learner engine and preserves pinned attempts across versions",
      async () => {
        const lessonId = `${prefix}-lesson`;
        lessonIds.push(lessonId);
        const position = (
          await db.query(
            "SELECT p FROM generate_series(30000,32000) p WHERE NOT EXISTS(SELECT 1 FROM mam_han.lessons WHERE position=p) LIMIT 1",
          )
        ).rows[0].p;
        const body = {
          position,
          prerequisiteId: null,
          passPercent: 80,
          source: "original QA lesson",
          license: "project-original-demo",
          mediaIds: [],
          exercises: [
            {
              type: "singleChoice",
              prompt: "Chọn chữ tôi.",
              cue: "tôi",
              options: [
                { id: "a", text: "我" },
                { id: "b", text: "你" },
              ],
              expected: "a",
              feedback: "我 là tôi.",
              reviewTargetId: "wo",
              skill: "recognition",
            },
          ],
        };
        const payload = {
          kind: "lesson",
          slug: lessonId,
          title: "QA bài phiên bản 1",
          summary: "Kiểm tra ghim phiên bản",
          body,
        };
        const id = await content(asAdmin, payload);
        await publish(id);
        const start = await request(
          learner.cookie,
          `/lessons/${lessonId}/attempts`,
          post(),
        );
        assert.equal(start.status, 200);
        const attemptId = start.body.attemptId;
        const old = (await request(learner.cookie, `/attempts/${attemptId}`))
          .body;
        assert.equal(old.title, payload.title);
        await action(asAdmin, id, "fork");
        const draft = await detail(id);
        const revised = {
          ...payload,
          title: "QA bài phiên bản 2",
          body: {
            ...body,
            exercises: [
              { ...body.exercises[0], expected: "b", prompt: "Chọn chữ bạn." },
            ],
          },
        };
        assert.equal(
          (
            await asAdmin(`/admin/content/${id}`, {
              method: "PATCH",
              body: {
                revision: draft.revision,
                reason: "QA tạo bản phát hành mới.",
                content: revised,
              },
            })
          ).status,
          200,
        );
        await publish(id);
        const pinned = (await request(learner.cookie, `/attempts/${attemptId}`))
          .body;
        assert.equal(pinned.title, payload.title);
        assert.equal(pinned.exercises[0].prompt, body.exercises[0].prompt);
        assert.equal(
          (
            await request(
              learner.cookie,
              `/attempts/${attemptId}/answers/${old.exercises[0].id}`,
              { method: "PUT", body: { value: "a" } },
            )
          ).body.correct,
          true,
        );
        assert.equal(
          (
            await request(
              learner.cookie,
              `/attempts/${attemptId}/submit`,
              post(),
            )
          ).body.passed,
          true,
        );
        const next = await request(
          learner.cookie,
          `/lessons/${lessonId}/attempts`,
          post(),
        );
        assert.equal(
          (await request(learner.cookie, `/attempts/${next.body.attemptId}`))
            .body.title,
          revised.title,
        );
        await action(asAdmin, id, "retire");
        assert.equal(
          (
            await request(
              reviewer.cookie,
              `/lessons/${lessonId}/attempts`,
              post(),
            )
          ).status,
          404,
        );
        assert.equal(
          (
            await request(
              learner.cookie,
              `/lessons/${lessonId}/attempts`,
              post(),
            )
          ).status,
          200,
        );
      },
    );
    await t.test(
      "Scheduled publication creates one immutable version even when jobs overlap",
      async () => {
        const id = await content(asAdmin, {
          ...vocabulary,
          slug: `${prefix}-scheduled`,
        });
        assert.equal((await action(asAdmin, id, "submit")).status, 200);
        assert.equal((await action(asReviewer, id, "approve")).status, 200);
        const record = await detail(id);
        const scheduled = await asAdmin(
          `/admin/content/${id}/actions`,
          post({
            action: "schedule",
            revision: record.revision,
            reason: "QA đặt lịch xuất bản đã duyệt.",
            scheduledAt: new Date(Date.now() + 120_000).toISOString(),
          }),
        );
        assert.equal(scheduled.status, 200);
        await db.query(
          "UPDATE mam_han.admin_content SET scheduled_at=now()-interval '1 second' WHERE id=$1",
          [id],
        );
        const {
          AdminContentService,
        } = require("../dist/admin/admin-content.service.js");
        await Promise.all([
          app.get(AdminContentService).publishDue(),
          app.get(AdminContentService).publishDue(),
        ]);
        const published = await detail(id);
        assert.equal(published.status, "published");
        assert.equal(published.versions.length, 1);
      },
    );
    await t.test(
      "Import dry-run and retry are safe and audit data does not expose credentials",
      async () => {
        const key = randomUUID(),
          row = { ...vocabulary, slug: `${prefix}-import` };
        const dry = await asAdmin(
          "/admin/content/import",
          post({ dryRun: true, idempotencyKey: key, rows: [row] }),
        );
        assert.equal(dry.body.valid, true);
        const first = await asAdmin(
          "/admin/content/import",
          post({ dryRun: false, idempotencyKey: key, rows: [row] }),
        );
        assert.equal(first.status, 200);
        contentIds.push(...first.body.ids);
        const second = await asAdmin(
          "/admin/content/import",
          post({ dryRun: false, idempotencyKey: key, rows: [row] }),
        );
        assert.deepEqual(second.body, first.body);
        assert.equal(
          (
            await asAdmin(
              "/admin/content/import",
              post({
                dryRun: false,
                idempotencyKey: key,
                rows: [{ ...row, title: "Other" }],
              }),
            )
          ).status,
          409,
        );
        const duplicate = await asAdmin(
          "/admin/content/import",
          post({
            dryRun: true,
            idempotencyKey: randomUUID(),
            rows: [row, row],
          }),
        );
        assert.equal(duplicate.body.valid, false);
        const audit = await asAdmin(`/admin/audit?q=${wordId}`);
        assert.ok(audit.body.total > 0);
        assert.ok(!JSON.stringify(audit.body).includes(password));
      },
    );
    await t.test(
      "User administration revokes sessions and prevents self role/suspension mistakes",
      async () => {
        const email = `${prefix}-managed@example.com`;
        emails.push(email);
        const created = await asAdmin(
          "/admin/users",
          post({
            email,
            displayName: "QA managed",
            temporaryPassword: password,
            reason: "QA tạo tài khoản quản lý.",
          }),
        );
        assert.equal(created.status, 201);
        users.push(created.body.id);
        const signed = await request(
          null,
          "/auth/login",
          post({ email, password }),
        );
        assert.equal(signed.status, 200);
        assert.equal(
          (
            await asAdmin(`/admin/users/${created.body.id}/roles`, {
              method: "PUT",
              body: {
                roles: ["Learner", "Support"],
                reason: "QA phân quyền hỗ trợ.",
              },
            })
          ).status,
          200,
        );
        assert.equal((await request(signed.cookie, "/me")).status, 401);
        assert.equal(
          (
            await asAdmin(`/admin/users/${admin.id}/roles`, {
              method: "PUT",
              body: {
                roles: ["Learner"],
                reason: "QA không được tự đổi vai trò.",
              },
            })
          ).status,
          403,
        );
        assert.equal(
          (
            await asAdmin(`/admin/users/${admin.id}`, {
              method: "PATCH",
              body: {
                displayName: "QA Admin",
                status: "suspended",
                reason: "QA không được tự khóa.",
              },
            })
          ).status,
          409,
        );
        assert.equal(
          (
            await asAdmin(`/admin/users/${created.body.id}`, {
              method: "PATCH",
              body: {
                displayName: "QA managed",
                status: "suspended",
                reason: "QA kiểm tra khóa tài khoản.",
              },
            })
          ).status,
          200,
        );
        assert.equal(
          (await request(null, "/auth/login", post({ email, password })))
            .status,
          401,
        );
        const rows = await asAdmin(
          "/admin/users?q=" + encodeURIComponent(email),
        );
        assert.equal(rows.body.items[0].disabledAt !== null, true);
        assert.ok(!JSON.stringify(rows.body).includes("password_hash"));
      },
    );
    await t.test(
      "Media verifies and re-encodes raster files; referenced media cannot be deleted",
      async () => {
        const bytes = await sharp({
          create: { width: 16, height: 16, channels: 3, background: "#dd9944" },
        })
          .png()
          .toBuffer();
        async function upload(file, mime) {
          const form = new FormData();
          form.set("source", "Original QA image");
          form.set("license", "project-original-demo");
          form.set("file", new Blob([file], { type: mime }), "qa.png");
          const response = await fetch(base + "/api/v1/admin/media", {
            method: "POST",
            headers: { Origin: origin, Cookie: admin.cookie },
            body: form,
          });
          return { status: response.status, body: await response.json() };
        }
        assert.equal(
          (
            await upload(
              Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
              "image/png",
            )
          ).status,
          400,
        );
        const image = await upload(bytes, "image/png");
        assert.equal(image.status, 201);
        mediaIds.push(image.body.id);
        const file = await fetch(
          base + `/api/v1/admin/media/${image.body.id}/file`,
          { headers: { Cookie: admin.cookie } },
        );
        assert.equal(file.headers.get("content-type"), "image/webp");
        assert.ok((await file.arrayBuffer()).byteLength > 0);
        assert.equal(
          (await request(learner.cookie, `/admin/media/${image.body.id}/file`))
            .status,
          403,
        );
        const attached = await content(asAdmin, {
          ...vocabulary,
          slug: `${prefix}-attached`,
          body: { ...vocabulary.body, mediaIds: [image.body.id] },
        });
        assert.equal(
          (
            await asAdmin(`/admin/media/${image.body.id}`, {
              method: "DELETE",
              body: { reason: "QA không xóa ảnh còn dùng." },
            })
          ).status,
          409,
        );
        assert.equal((await action(asAdmin, attached, "delete")).status, 200);
        assert.equal(
          (
            await asAdmin(`/admin/media/${image.body.id}`, {
              method: "DELETE",
              body: { reason: "QA xóa ảnh không còn dùng." },
            })
          ).status,
          200,
        );
      },
    );
    await t.test(
      "Cases, map and system settings use revisions and valid references",
      async () => {
        const item = await asAdmin(
          "/admin/cases",
          post({
            kind: "content_issue",
            title: "QA kiểm tra học liệu",
            description: "Nội dung cần kiểm tra trong kiểm thử.",
            userId: learner.id,
          }),
        );
        assert.equal(item.status, 201);
        caseIds.push(item.body.id);
        const update = {
          revision: 1,
          status: "resolved",
          assignedTo: admin.id,
          resolution: "Đã kiểm tra và xác nhận dữ liệu.",
          reason: "QA chốt xử lý yêu cầu.",
        };
        assert.equal(
          (
            await asAdmin(`/admin/cases/${item.body.id}`, {
              method: "PATCH",
              body: update,
            })
          ).status,
          200,
        );
        assert.equal(
          (
            await asAdmin(`/admin/cases/${item.body.id}`, {
              method: "PATCH",
              body: update,
            })
          ).status,
          409,
        );
        const journey = (await asAdmin("/admin/journey-config")).body;
        assert.ok(journey.catalog.chunks["chunk-start"]);
        const journeySave = await asAdmin("/admin/journey-config", {
          method: "PUT",
          body: {
            revision: journey.revision,
            config: journey.config,
            reason: "QA lưu cấu hình khúc tranh nguyên bản.",
          },
        });
        assert.equal(journeySave.status, 200);
        assert.deepEqual(
          (await request(learner.cookie, "/learning/journey-config")).body
            .config,
          journey.config,
        );
        const invalidJourney = await asAdmin("/admin/journey-config", {
          method: "PUT",
          body: {
            revision: journeySave.body.revision,
            config: {
              ...journey.config,
              stopIndexes: { "chunk-start": [99999, 1, 2] },
            },
            reason: "QA từ chối bãi dừng không hợp lệ.",
          },
        });
        assert.equal(invalidJourney.status, 400);
        const map = (await asAdmin("/admin/map")).body;
        const saved = await asAdmin("/admin/map", {
          method: "PUT",
          body: {
            revision: map.revision,
            layout: map.layout,
            reason: "QA kiểm tra lưu nguyên bố cục.",
          },
        });
        assert.equal(saved.status, 200);
        assert.equal(
          (await request(learner.cookie, "/learning/world-layout")).body
            .revision,
          saved.body.revision,
        );
        assert.equal(
          (
            await asAdmin("/admin/map", {
              method: "PUT",
              body: {
                revision: map.revision,
                layout: map.layout,
                reason: "QA kiểm tra revision cũ.",
              },
            })
          ).status,
          409,
        );
        const system = (await asAdmin("/admin/system")).body;
        const setting = system.settings.find(
          (item) => item.key === "trialEnabled",
        );
        assert.equal(
          (
            await asAdmin("/admin/system/trialEnabled", {
              method: "PUT",
              body: {
                revision: setting.revision,
                value: setting.value,
                reason: "QA kiểm tra giữ nguyên cấu hình.",
              },
            })
          ).status,
          200,
        );
        assert.equal(
          (
            await asAdmin("/admin/system/trialEnabled", {
              method: "PUT",
              body: {
                revision: setting.revision,
                value: setting.value,
                reason: "QA không ghi đè revision cũ.",
              },
            })
          ).status,
          409,
        );
      },
    );
  },
);
