const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { test } = require("node:test");

process.env.NODE_ENV = "test";
const { createApp } = require("../dist/create-app.js");
const { createPool } = require("../dist/database/pool.js");

test("Identity and first lesson run against PostgreSQL", { timeout: 120_000 }, async (t) => {
  const origin = process.env.WEB_ORIGIN ?? "http://127.0.0.1:57100";
  const app = await createApp();
  const db = createPool(process.env.DATABASE_URL, 2);
  const suffix = randomUUID();
  const credentials = {
    email: `demo-${suffix}@example.com`,
    password: "temporary passphrase 123",
  };
  const otherEmail = `other-${suffix}@example.com`;
  const trialEmail = `trial-${suffix}@example.com`;
  const guestIds = [];
  t.after(async () => {
    try {
      await db.query("DELETE FROM mam_han.guest_attempts WHERE id = ANY($1::uuid[])", [guestIds]);
      await db.query("DELETE FROM mam_han.users WHERE email = ANY($1::text[])", [[credentials.email, otherEmail, trialEmail]]);
    } finally {
      await Promise.all([app.close(), db.end()]);
    }
  });
  await app.listen(0, "127.0.0.1");
  const base = await app.getUrl();

  async function request(path, { method = "GET", payload, cookie, requestOrigin = origin } = {}) {
    const headers = { Origin: requestOrigin };
    if (payload !== undefined) headers["Content-Type"] = "application/json";
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(`${base}${path}`, { method, headers, body: JSON.stringify(payload) });
    return {
      status: response.status,
      headers: response.headers,
      body: response.status === 204 ? null : await response.json(),
      cookie: response.headers.get("Set-Cookie")?.split(";")[0],
    };
  }
  const api = (path, options) => request(`/api/v1${path}`, options);
  const withSession = (cookie) => (path, options = {}) => api(path, { ...options, cookie });
  const post = (payload) => ({ method: "POST", payload });

  let session;
  let other;
  let otherCookie;
  let me;
  await t.test("health, OpenAPI, cookie auth, CSRF and permission denial", async () => {
    assert.equal((await request("/health/live")).status, 200);
    assert.equal((await request("/health/ready")).status, 200);
    assert.ok((await request("/docs/openapi.json")).body.paths["/api/v1/auth/register"]);
    const denied = await api("/learning/home");
    assert.equal(denied.status, 401);
    assert.equal(denied.body.traceId, denied.headers.get("X-Request-Id"));
    const csrf = await api("/auth/register", { ...post(credentials), requestOrigin: "https://elsewhere.example" });
    assert.equal(csrf.status, 403);
    assert.equal(csrf.body.code, "ORIGIN_DENIED");
    const invalid = await api("/auth/register", post({ ...credentials, password: "short", displayName: "Test Learner" }));
    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.fieldErrors.password);

    const registration = await api("/auth/register", post({ ...credentials, displayName: "Test Learner" }));
    assert.equal(registration.status, 201, JSON.stringify(registration.body));
    assert.match(registration.headers.get("Set-Cookie"), /HttpOnly.*SameSite=Lax/i);
    session = withSession(registration.cookie);
    me = (await session("/me")).body;
    assert.deepEqual(me.permissions, ["Learning.Use"]);
    assert.equal(me.learningProfile, null);
    assert.equal(me.preferences.uiLocale, "vi-VN");
    const duplicate = await api("/auth/register", post({ ...credentials, displayName: "Other Name" }));
    assert.equal(duplicate.status, 409);

    const second = await api("/auth/register", post({ ...credentials, email: otherEmail, displayName: "Other Learner" }));
    assert.equal(second.status, 201);
    otherCookie = second.cookie;
    other = withSession(second.cookie);
    const otherUser = (await other("/me")).body;
    await db.query("DELETE FROM mam_han.user_roles WHERE user_id = $1", [otherUser.id]);
    assert.equal((await other("/learning/home")).status, 403);
    await db.query("INSERT INTO mam_han.user_roles VALUES ($1, 'Learner')", [otherUser.id]);
    assert.equal((await api("/auth/login", post({ ...credentials, password: "wrong" }))).status, 401);
    const login = await api("/auth/login", post({ ...credentials, email: credentials.email.toUpperCase() }));
    assert.equal(login.status, 200);
    const loggedIn = withSession(login.cookie);
    assert.equal((await loggedIn("/me")).body.id, me.id);
    assert.equal((await loggedIn("/auth/logout", post())).status, 204);
    assert.equal((await loggedIn("/me")).status, 401);
  });

  await t.test("ONB-01 — learning goals are validated, scoped and safe to retry", async () => {
    const payload = { goal: "conversation", level: "beginner", dailyMinutes: 15 };
    const put = (profile) => ({ method: "PUT", payload: profile });
    assert.equal((await api("/me/learning-profile", put(payload))).status, 401);
    assert.equal((await session("/me/learning-profile", put({ ...payload, dailyMinutes: 13 }))).status, 400);
    assert.equal((await session("/me/learning-profile", put({ ...payload, goal: "custom" }))).status, 400);
    const updates = await Promise.all([1, 2].map(() => session("/me/learning-profile", put(payload))));
    for (const update of updates) {
      assert.equal(update.status, 200);
      assert.deepEqual(update.body, payload);
    }
    assert.deepEqual((await session("/me")).body.learningProfile, payload);
    assert.equal((await other("/me")).body.learningProfile, null);
  });

  let attemptId;
  let exercisePath;
  // Bài đầu tiên của hành trình HSK 1 (seed/hsk1-v1.sql): đáp án đúng và một đáp án sai cho từng câu, đọc từ DB.
  const firstLesson = "hsk1-j01-v1";
  const secondLesson = "hsk1-j01-v2";
  const { rows: rubric } = await db.query(`
    SELECT type, public_config->'options' AS options, private_rubric->>'answer' AS answer, private_rubric->>'feedback' AS feedback
    FROM mam_han.exercises WHERE lesson_id = $1 AND lesson_version = 2 ORDER BY position
  `, [firstLesson]);
  const { rows: [{ reviewCards }] } = await db.query(`
    SELECT count(DISTINCT (review_target_id, skill))::int AS "reviewCards"
    FROM mam_han.exercises WHERE lesson_id = $1 AND lesson_version = 2
  `, [firstLesson]);
  /** Ghép sai: mỗi mục trái nhận mục phải của cặp kế tiếp. */
  const wrongMatch = (answer) => {
    const pairs = answer.split(",").map((pair) => pair.split("="));
    return pairs.map(([left], index) => `${left}=${pairs[(index + 1) % pairs.length][1]}`).join(",");
  };
  const validAnswers = rubric.map((exercise) => exercise.answer);
  const wrongAnswers = rubric.map((exercise) => (exercise.type === "singleChoice"
    ? exercise.options.find((option) => option.id !== exercise.answer).id
    : exercise.type === "match" ? wrongMatch(exercise.answer)
    : exercise.type === "pinyin" ? "a1" : "错"));
  await t.test("AC09, AC13, AC15, AC45 — locking, resume, private fields and ownership", async () => {
    assert.equal((await session(`/lessons/${secondLesson}/attempts`, post())).status, 403);
    const starts = await Promise.all([1, 2].map(() => session(`/lessons/${firstLesson}/attempts`, post())));
    assert.equal(starts[0].status, 200);
    assert.deepEqual(starts[0].body, starts[1].body);
    attemptId = starts[0].body.attemptId;
    const path = `/attempts/${attemptId}`;
    assert.equal((await other(path)).status, 404);
    assert.equal((await other(`${path}/submit`, post())).status, 404);
    assert.equal((await session(`${path}/submit`, post())).body.code, "LESSON_INCOMPLETE");
    const initial = await session(path);
    assert.equal(initial.body.lessonVersion, 2, "Vocabulary lessons use the multi-stage version");
    assert.equal(initial.body.exercises.length, rubric.length);
    assert.equal(initial.body.kind, "vocab");
    assert.equal(initial.body.intro.length, 7);
    assert.equal(initial.body.exercises[0].type, "match");
    assert.equal(initial.body.exercises[0].stage, "Ghép nghĩa");
    assert.equal(initial.body.exercises.at(-1).stage, "Gõ pinyin và chữ Hán");
    assert.doesNotMatch(JSON.stringify(initial.body), /expected|privateRubric|correctOption/);
    assert.ok(!JSON.stringify(initial.body.exercises).includes(rubric[0].feedback), "Feedback stays private before answering");
    const [first] = initial.body.exercises;
    exercisePath = `${path}/answers/${first.id}`;
    const answer = (value) => ({ method: "PUT", payload: { value } });
    assert.equal((await other(exercisePath, answer(validAnswers[0]))).status, 404);
    assert.equal((await session(exercisePath, answer("fake-option"))).status, 422);
    const saves = await Promise.all([1, 2].map(() => session(exercisePath, answer(validAnswers[0]))));
    assert.equal(saves[0].status, 200);
    assert.deepEqual(saves[0].body, saves[1].body);
    assert.equal((await session(exercisePath, answer(wrongAnswers[0]))).status, 409);
    const resumed = (await session(path)).body.exercises;
    assert.deepEqual(resumed[0].options, first.options);
    assert.equal(resumed[0].answer.value, validAnswers[0]);
    await Promise.all(resumed.slice(1).map(async (exercise, index) => {
      const saved = await session(`${path}/answers/${exercise.id}`, answer(validAnswers[index + 1]));
      assert.equal(saved.status, 200, JSON.stringify(saved.body));
      assert.equal(saved.body.correct, true);
    }));
  });

  await t.test("AC10–11, AC14 — concurrent submit, replay, unlock and scoped due queue", async () => {
    const path = `/attempts/${attemptId}`;
    const replies = await Promise.all([1, 2].map(() => session(`${path}/submit`, post())));
    assert.equal(replies[0].status, 200, JSON.stringify(replies[0].body));
    assert.deepEqual(replies[0].body, replies[1].body);
    assert.equal(replies[0].body.score, 100);
    assert.equal(replies[0].body.passed, true);
    assert.equal(replies[0].body.xpAwarded, 40);
    assert.equal((await other(`${path}/result`)).status, 404);
    assert.equal((await session(exercisePath, { method: "PUT", payload: { value: wrongAnswers[0] } })).status, 409);
    const home = (await session("/learning/home")).body;
    assert.equal(home.xp, 40);
    assert.equal(home.lessons[0].id, firstLesson);
    assert.equal(home.lessons[1].state, "available");
    assert.deepEqual(home.journeys[0], { ...home.journeys[0], id: "hsk1-j01", completed: 1, total: 10 });
    assert.equal((await session(`/lessons/${secondLesson}/attempts`, post())).status, 200);
    const queue = (await session("/review/queue?page=1&pageSize=2")).body;
    assert.equal(queue.items.length, 2);
    assert.equal(queue.hasMore, true);
    assert.equal((await other("/review/queue")).body.items.length, 0);
    assert.equal((await session("/review/queue?pageSize=101")).status, 400);
    const updated = await session("/me/preferences", { method: "PATCH", payload: { supportLocale: "en" } });
    assert.equal(updated.body.supportLocale, "en");
    assert.equal(updated.body.uiLocale, "vi-VN");
    assert.equal((await session("/review/queue")).body.items.find((card) => card.glyph === "你").meaning, "you");
    const settings = (payload) => session("/me/preferences", { method: "PATCH", payload });
    assert.equal((await settings({ uiLocale: null })).status, 400);
    assert.equal((await settings({ timezone: "+07:00" })).body.code, "INVALID_TIMEZONE");
    const reviewPreferences = await settings({ uiLocale: "en-US", scriptPreference: "traditional", pinyinMode: "onTap" });
    assert.equal(reviewPreferences.body.supportLocale, "en");
    const cards = (await session("/review/queue")).body.items;
    const traditionalCard = cards.find((card) => card.glyph === "謝謝");
    assert.equal(traditionalCard.glyphScript, "zh-Hant");
    assert.equal(traditionalCard.meaning, "thank you");
    assert.equal(cards.find((card) => card.glyph === "你").glyphScript, "zh-Hans");
    assert.equal((await settings({ scriptPreference: "both" })).status, 200);
    const paired = (await session("/review/queue")).body.items.find((card) => card.glyph === "谢谢");
    assert.equal(paired.id, traditionalCard.id);
    assert.equal(paired.alternateGlyph, "謝謝");
    const avatar = (avatarId) => session("/me/avatar", { method: "PUT", payload: { avatarId } });
    assert.equal((await session("/me")).body.avatarId, null, "New accounts start without an avatar");
    assert.deepEqual((await avatar("panda")).body, { avatarId: "panda" });
    assert.equal((await session("/me")).body.avatarId, "panda", "Chosen avatar is part of the profile");
    assert.equal((await avatar("unicorn")).status, 400, "Only system avatars can be chosen");
    assert.equal((await session("/me/avatar", { method: "PUT", payload: {} })).status, 400);
    assert.equal((await other("/me")).body.avatarId, null, "Avatar choice belongs to one account");
    assert.deepEqual((await avatar(null)).body, { avatarId: null }, "Avatar can be cleared");
    const localizedMe = (await session("/me")).body;
    assert.equal(localizedMe.preferences.uiLocale, "en-US");
    assert.equal(localizedMe.preferences.pinyinMode, "onTap");
    assert.equal((await other("/me")).body.preferences.uiLocale, "vi-VN");
    const englishHome = (await session("/learning/home")).body;
    assert.deepEqual(englishHome.lessons, home.lessons.map((lesson, index) => (
      index === 1 ? { ...lesson, state: "inProgress" } : lesson
    )));
    assert.equal(englishHome.journeys[0].title, "Hello", "Journey titles follow the support language");

    async function replay(answers) {
      const start = await session(`/lessons/${firstLesson}/attempts`, post());
      const replayPath = `/attempts/${start.body.attemptId}`;
      const snapshot = (await session(replayPath)).body;
      for (const [index, option] of answers.entries()) {
        const saved = await session(`${replayPath}/answers/${snapshot.exercises[index].id}`, {
          method: "PUT", payload: { value: option },
        });
        assert.equal(saved.status, 200);
      }
      return (await session(`${replayPath}/submit`, post())).body;
    }
    const failed = await replay(wrongAnswers);
    assert.equal(failed.score, 0);
    assert.equal(failed.passed, false);
    assert.equal(failed.xpAwarded, 0);
    assert.equal((await replay(validAnswers)).xpAwarded, 0);
    const final = (await session("/learning/home")).body;
    assert.equal(final.xp, 40);
    assert.equal(final.dueCount, reviewCards, "One review card per word and skill of the first lesson");
    assert.equal(final.lessons[0].bestScore, 100);
    assert.equal(final.lessons[1].state, "inProgress");
  });

  await t.test("AC01–02 — guest grading, automatic account merge and concurrent claims", async () => {
    const answer = (value) => ({ method: "PUT", payload: { value } });
    const values = ["r4", "w5", "ni3"];

    async function startTrial() {
      const started = await api("/trial", post());
      assert.equal(started.status, 201, JSON.stringify(started.body));
      const { attempt } = started.body;
      guestIds.push(attempt.id);
      assert.match(started.headers.get("Set-Cookie"), /HttpOnly.*SameSite=Lax/i);
      assert.equal(attempt.exercises.length, 3);
      assert.equal(attempt.result, null);
      assert.doesNotMatch(JSON.stringify(attempt), /expected|privateRubric|thanh ba/);
      return { attempt, cookie: started.cookie, guest: withSession(started.cookie) };
    }

    async function complete({ attempt, guest }) {
      for (const [index, exercise] of attempt.exercises.entries()) {
        const saved = await guest(`/trial/answers/${exercise.id}`, answer(values[index]));
        assert.equal(saved.status, 200, JSON.stringify(saved.body));
        assert.equal(saved.body.correct, true);
      }
      const snapshot = (await guest("/trial")).body.attempt;
      assert.deepEqual(snapshot.result, { correct: 3, total: 3, score: 100, passed: true });
      assert.equal(snapshot.exercises[0].answer.value, "r4");
    }

    assert.equal((await api("/trial")).body.attempt, null);
    assert.equal((await other("/lessons/hoc-thu-chao-ban/attempts", post())).status, 404);
    const trial = await startTrial();
    assert.equal((await trial.guest("/me")).status, 401);
    assert.equal((await trial.guest("/trial/claim", post())).status, 401);
    assert.equal((await trial.guest("/trial", post())).body.attempt.id, trial.attempt.id);
    const firstPath = `/trial/answers/${trial.attempt.exercises[0].id}`;
    assert.equal((await api(firstPath, answer("r4"))).status, 404);
    assert.equal((await trial.guest(firstPath, answer("unknown"))).status, 422);
    assert.equal((await withSession(`${otherCookie}; ${trial.cookie}`)("/trial/claim", post())).body.attempt, null);
    await complete(trial);
    assert.equal((await trial.guest(firstPath, answer("k8"))).status, 409);

    const registered = await trial.guest("/auth/register", post({
      email: trialEmail, password: credentials.password, displayName: "Guest Learner",
    }));
    assert.equal(registered.status, 201, JSON.stringify(registered.body));
    const signedIn = withSession(`${registered.cookie}; ${trial.cookie}`);
    const imported = (await signedIn(`/attempts/${trial.attempt.id}/result`)).body;
    assert.equal(imported.xpAwarded, 40);
    assert.equal((await signedIn("/trial/claim", post())).body.attempt.id, trial.attempt.id);
    assert.equal((await other(`/attempts/${trial.attempt.id}/result`)).status, 404);
    assert.equal((await withSession(`${otherCookie}; ${trial.cookie}`)("/trial/claim", post())).body.attempt, null);

    const second = await startTrial();
    await complete(second);
    const claims = await Promise.all([1, 2].map(() =>
      withSession(`${otherCookie}; ${second.cookie}`)("/trial/claim", post()),
    ));
    assert.equal(claims[0].status, 200, JSON.stringify(claims[0].body));
    assert.deepEqual(claims[0].body, claims[1].body);
    assert.equal(claims[0].body.attempt.xpAwarded, 40);
    assert.equal((await other("/learning/home")).body.xp, 40);
    const { rows: [{ attempts, rewards }] } = await db.query(`
      SELECT (SELECT count(*)::int FROM mam_han.attempts WHERE id = $1) AS attempts,
             (SELECT count(*)::int FROM mam_han.xp_ledger WHERE attempt_id = $1) AS rewards
    `, [second.attempt.id]);
    assert.deepEqual({ attempts, rewards }, { attempts: 1, rewards: 1 });

    const replay = await startTrial();
    await complete(replay);
    const login = await replay.guest("/auth/login", post({ ...credentials, email: otherEmail }));
    assert.equal(login.status, 200);
    assert.equal((await other(`/attempts/${replay.attempt.id}/result`)).body.xpAwarded, 0);
    assert.equal((await other("/learning/home")).body.xp, 40);

    await db.query("UPDATE mam_han.guest_attempts SET expires_at = now() WHERE id = $1", [second.attempt.id]);
    assert.equal((await second.guest("/trial")).body.attempt, null);
    assert.equal((await other(`/attempts/${second.attempt.id}/result`)).body.xpAwarded, 40);
  });
});
