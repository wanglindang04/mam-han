const assert = require("node:assert/strict");
const { test } = require("node:test");
const { grade, normalizePinyin, scoreAttempt, shuffleOptions } = require("../dist/learning/grading.js");
const { hashPassword, verifyPassword } = require("../dist/identity/credentials.js");

test("AC16 — Pinyin respects tone and accepts marks, numbers and Unicode variants", () => {
  const exercise = { type: "pinyin", schemaVersion: 1, expected: "xuéxí" };
  for (const value of ["xue2 xi2", "XUÉ XÍ", "xue2xi2", "xuéxí".normalize("NFD")]) {
    assert.equal(grade(exercise, value), true, value);
  }
  for (const value of ["xue1 xi2", "xue xi", "xue2 xi3", "xue2 xi20"]) {
    assert.equal(grade(exercise, value), false, value);
  }
  assert.equal(normalizePinyin("lu:4"), "lǜ");
  assert.equal(normalizePinyin("ma5"), "ma");
});

test("AC10–11 — passing threshold and perfect-score bonus use server policy", () => {
  assert.deepEqual(scoreAttempt(80, 100, 80), { score: 80, passed: true, firstPassXp: 30 });
  assert.deepEqual(scoreAttempt(79, 100, 80), { score: 79, passed: false, firstPassXp: 30 });
  assert.deepEqual(scoreAttempt(19, 20, 80), { score: 95, passed: true, firstPassXp: 40 });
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
