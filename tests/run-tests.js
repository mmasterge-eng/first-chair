/* Run: node tests/run-tests.js */
const assert = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const E = require(path.join(root, "js/engine.js"));
let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1; } };

const box = { window: {} };
["addCards", "addQuestions", "addScenarios"].forEach((k) => { box[k] = (...a) => box.window[k](...a); });
vm.createContext(box);
["levels", "level2", "other-levels", "extras"].forEach((f) => vm.runInContext(read(`content/${f}.js`), box));
const C = box.window.CONTENT;
const levels = Object.keys(C.levels);
const units = levels.flatMap((l) => E.buildUnits(C, l));
const items = units.flatMap((u) => u.items);

test("item ids are unique", () => assert.strictEqual(new Set(items.map((x) => x.id)).size, items.length));
test("no exercise is orphaned", () => assert.strictEqual(items.length, C.questions.length + C.scenarios.length + C.extras.length));
test("lessons cover every exercise once", () => units.forEach((u) => assert.deepStrictEqual(u.lessons.flatMap((l) => l.items.map((x) => x.id)), u.items.map((x) => x.id))));
test("lessons are 3 to 9 exercises with tips", () => units.forEach((u) => u.lessons.forEach((l) => assert.ok(l.items.length >= 3 && l.items.length <= 9 && l.tips.length >= 1, `${l.id}: ${l.items.length}/${l.tips.length}`))));
test("sources are valid", () => items.forEach((x) => { const s = E.parseSource(x.src); if (s.type === "guide") assert.ok(s.first >= 1 && s.last <= 125 && s.first <= s.last, x.id); }));
test("extras are well formed", () => C.extras.forEach((x) => {
  assert.ok(x.prompt && x.why, x.id);
  let words = [];
  if (x.type === "blank") { assert.strictEqual(x.prompt.split("___").length - 1, x.answers.length, x.id); words = [...x.answers, ...x.wrong]; }
  if (x.type === "order") { assert.ok(x.items.length >= 3, x.id); words = x.items; }
  if (x.type === "multi") { assert.ok(x.right.length >= 2 && x.wrong.length >= 2, x.id); words = [...x.right, ...x.wrong]; }
  if (x.type === "match") { assert.ok(x.pairs.length >= 3, x.id); words = x.pairs.flat(); }
  assert.ok(words.length && new Set(words).size === words.length, x.id);
}));
test("right answers grade right, others wrong", () => items.filter((x) => x.type !== "match").forEach((x) => {
  const good = { choice: () => x.right, scene: () => x.right, blank: () => [...x.answers], order: () => [...x.items], multi: () => [...x.right].reverse() }[x.type]();
  const bad = { choice: () => x.wrong[0], scene: () => x.wrong[0], blank: () => [x.wrong[0], ...x.answers.slice(1)], order: () => [...x.items].reverse(), multi: () => [...x.right, x.wrong[0]] }[x.type]();
  assert.ok(E.isRight(x, good), x.id); assert.ok(!E.isRight(x, bad), x.id);
}));
test("scenes explain every option", () => items.filter((x) => x.type === "scene").forEach((x) => [x.right, ...x.wrong].forEach((o) => assert.ok(x.notes[o], x.id))));

test("review moves out and resets", () => {
  const a = E.gradeItem(undefined, true, "2026-12-31");
  assert.deepStrictEqual(a, { box: 1, due: "2027-01-01" });
  assert.deepStrictEqual(E.gradeItem({ box: 4 }, false, "2027-01-01"), { box: 0, due: "2027-01-01" });
});
test("streak counts once a day", () => { let s = E.studied(null, "2026-12-30"); s = E.studied(s, "2026-12-30"); s = E.studied(s, "2026-12-31"); s = E.studied(s, "2027-01-01"); assert.strictEqual(s.count, 3); });
test("missing a day without a rest day resets", () => { const s = { count: 3, last: "2027-01-01", rest: 0, best: 3 }; assert.strictEqual(E.currentStreak(s, "2027-01-02"), 3); assert.strictEqual(E.currentStreak(s, "2027-01-03"), 0); assert.strictEqual(E.studied(s, "2027-01-03").count, 1); });
test("a rest day covers a missed day", () => { const s = E.studied({ count: 7, last: "2027-01-01", rest: 1, best: 7 }, "2027-01-03"); assert.deepStrictEqual([s.count, s.rest], [8, 0]); });
test("rest days are earned and capped", () => { let s = null; for (let i = 0; i < 20; i++) s = E.studied(s, E.addDays("2027-01-01", i)); assert.deepStrictEqual([s.count, s.rest], [20, 2]); });
test("lessons unlock in order, or by gate check", () => { const u = units.find((x) => x.lessons.length > 2); assert.ok(E.lessonOpen(u, 0, {}, {})); assert.ok(!E.lessonOpen(u, 1, {}, {})); assert.ok(E.lessonOpen(u, 1, { [u.lessons[0].id]: 1 }, {})); assert.ok(E.lessonOpen(u, 2, {}, { [u.id]: true })); });
test("feet add up", () => { assert.strictEqual(E.feetFor(6, 6), 1000); assert.strictEqual(E.feetFor(4, 6), 600); });

test("versions match", () => assert.deepStrictEqual([/VERSION = "([^"]+)"/.exec(read("sw.js"))[1], /## v([\d.]+)/.exec(read("CHANGELOG.md"))[1]], [E.APP_VERSION, E.APP_VERSION]));
test("cached files exist", () => /FILES = \[([\s\S]*?)\]/.exec(read("sw.js"))[1].match(/"([^"]+)"/g).map((s) => s.slice(1, -1)).filter((f) => f !== "./").forEach((f) => assert.ok(fs.existsSync(path.join(root, f)), f)));
test("study material matches Fall Line", () => ["levels.js", "level2.js", "other-levels.js"].forEach((f) => { const o = path.join(root, "../Ski-Cert-Study/content", f); if (fs.existsSync(o)) assert.strictEqual(read(`content/${f}`), fs.readFileSync(o, "utf8"), `${f}: run tools/sync-content.sh`); }));

console.log(`${passed} tests passed`);
levels.forEach((l) => { const us = E.buildUnits(C, l); console.log(`${l}: ${us.reduce((t, u) => t + u.lessons.length, 0)} lessons, ${us.reduce((t, u) => t + u.items.length, 0)} exercises (${us.map((u) => `${u.name} ${u.lessons.map((x) => x.items.length)}`).join("; ")})`); });
console.log(`New exercises: ${C.extras.length}, marked Verify: ${C.extras.filter((x) => x.src.startsWith("v:")).length}`);
