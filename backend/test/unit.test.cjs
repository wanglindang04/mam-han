const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  grade,
  normalizePinyin,
  scoreAttempt,
  shuffleOptions,
} = require("../dist/learning/grading.js");
const {
  hashPassword,
  verifyPassword,
} = require("../dist/identity/credentials.js");
const {
  encryptSecret,
  decryptSecret,
} = require("../dist/identity/security-crypto.js");
const {
  placementBank,
  nextPlacementQuestion,
  placementResult,
} = require("../dist/placement/placement-bank.js");

test("MFA encryption authenticates ciphertext and uses a fresh IV", () => {
  process.env.AUTH_ENCRYPTION_KEY = Buffer.alloc(32, 17).toString("base64");
  const encrypted = encryptSecret("a private MFA seed");
  assert.equal(decryptSecret(encrypted), "a private MFA seed");
  assert.notEqual(encrypted, encryptSecret("a private MFA seed"));
  const parts = encrypted.split(".");
  parts[2] = Buffer.alloc(18, 9).toString("base64url");
  assert.throws(() => decryptSecret(parts.join(".")));
});

test("Placement branches within each skill and never repeats an answered question", () => {
  const answers = [
    {
      questionId: "p1",
      skill: "pinyin",
      difficulty: 1,
      correct: true,
      value: "ni3",
    },
    {
      questionId: "r1",
      skill: "recognition",
      difficulty: 1,
      correct: false,
      value: "b",
    },
    {
      questionId: "m1",
      skill: "meaning",
      difficulty: 1,
      correct: true,
      value: "a",
    },
    {
      questionId: "g1",
      skill: "grammar",
      difficulty: 1,
      correct: true,
      value: "a",
    },
  ];
  const next = nextPlacementQuestion(placementBank, answers);
  assert.equal(next.skill, "pinyin");
  assert.equal(next.difficulty, 2);
  assert.notEqual(next.id, "p1");
  const result = placementResult(answers);
  assert.equal(result.confidence, "limited");
  assert.equal(result.skills.recognition.correct, 0);
});

test("AC16 — Pinyin respects tone and accepts marks, numbers and Unicode variants", () => {
  const exercise = { type: "pinyin", schemaVersion: 1, expected: "xuéxí" };
  for (const value of [
    "xue2 xi2",
    "XUÉ XÍ",
    "xue2xi2",
    "xuéxí".normalize("NFD"),
  ]) {
    assert.equal(grade(exercise, value), true, value);
  }
  for (const value of ["xue1 xi2", "xue xi", "xue2 xi3", "xue2 xi20"]) {
    assert.equal(grade(exercise, value), false, value);
  }
  assert.equal(normalizePinyin("lu:4"), "lǜ");
  assert.equal(normalizePinyin("ma5"), "ma");
});

test("Hanzi grading ignores whitespace and edge punctuation but not wrong characters", () => {
  const exercise = { type: "hanzi", schemaVersion: 1, expected: "你好" };
  for (const value of ["你好", " 你 好 ", "你好。", "你好!", "你好！", "「你好」", "你好".normalize("NFD")]) {
    assert.equal(grade(exercise, value), true, value);
  }
  for (const value of ["您好", "你", "你好吗", "ni hao", ""]) {
    assert.equal(grade(exercise, value), false, value);
  }
  assert.equal(grade({ ...exercise, expected: "谢谢。" }, "谢谢"), true);
  assert.throws(() => grade({ type: "hanzi", schemaVersion: 2, expected: "你好" }, "你好"), /UNSUPPORTED|unavailable/i);
});

test("Match grading accepts every correct pairing in any order and rejects incomplete answers", () => {
  const options = ["La", "Lb", "Lc", "Rx", "Ry", "Rz"].map((id) => ({ id, text: id }));
  const exercise = { type: "match", schemaVersion: 1, options, expected: "La=Rx,Lb=Ry,Lc=Rz" };
  assert.equal(grade(exercise, "Lc=Rz,La=Rx,Lb=Ry"), true);
  assert.equal(grade(exercise, "La=Ry,Lb=Rx,Lc=Rz"), false);
  for (const value of ["La=Rx,Lb=Ry", "La=Rx,Lb=Rx,Lc=Rz", "La=Rx,La=Ry,Lc=Rz", "La=Rq,Lb=Ry,Lc=Rz", "Rx=La,Lb=Ry,Lc=Rz", "La=Rx=Ry,Lb=Ry,Lc=Rz", ""]) {
    assert.throws(() => grade(exercise, value), /INVALID_MATCH|exactly once/i, value);
  }
});

test("AC10–11 — passing threshold and perfect-score bonus use server policy", () => {
  assert.deepEqual(scoreAttempt(80, 100, 80), {
    score: 80,
    passed: true,
    firstPassXp: 30,
  });
  assert.deepEqual(scoreAttempt(79, 100, 80), {
    score: 79,
    passed: false,
    firstPassXp: 30,
  });
  assert.deepEqual(scoreAttempt(19, 20, 80), {
    score: 95,
    passed: true,
    firstPassXp: 40,
  });
});

test("AC13 — option shuffle is reproducible and preserves option IDs", () => {
  const options = ["x", "y", "z"].map((id) => ({ id, text: id }));
  const shuffled = shuffleOptions(options, "unique seed", "example");
  assert.deepEqual(shuffled, shuffleOptions(options, "unique seed", "example"));
  assert.deepEqual(shuffled.map(({ id }) => id).sort(), ["x", "y", "z"]);
});

test("SEC-01 — password hashes are salted and reject wrong credentials", async () => {
  const password = "a test password with spaces";
  const left = await hashPassword(password);
  const right = await hashPassword(password);
  assert.notEqual(left, right);
  assert.equal(await verifyPassword(password, left), true);
  assert.equal(await verifyPassword("wrong candidate", left), false);
  assert.equal(await verifyPassword(password, undefined), false);
});
