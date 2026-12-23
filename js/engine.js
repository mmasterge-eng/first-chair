/* Lessons, review scheduling and streaks. No DOM access, so tests can load it. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof self !== "undefined" ? self : this, function () {
  const APP_VERSION = "0.1.0";
  const LESSON_SIZE = 6;
  const TIPS_PER_LESSON = 3;
  const GATE_SIZE = 8;
  const GATE_PASS = 0.8;
  const TUNE_SIZE = 8;
  const INTERVALS = [0, 1, 3, 7, 14, 30];
  const REST_EVERY = 5;
  const REST_MAX = 2;
  const FEET = { right: 100, finish: 200, clean: 200 };

  const pad = (n) => String(n).padStart(2, "0");
  const todayISO = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const utc = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const addDays = (iso, n) => new Date(utc(iso) + n * 86400000).toISOString().slice(0, 10);
  const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);

  function shuffle(list, random = Math.random) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function parseSource(src) {
    if (src.startsWith("v:")) return { type: "verify", ref: src.slice(2) };
    const m = /^p(\d+)(?:-(\d+))?$/.exec(src);
    if (!m) throw new Error(`Bad source: ${src}`);
    return { type: "guide", ref: m[2] ? `${m[1]}–${m[2]}` : m[1], first: +m[1], last: +(m[2] || m[1]) };
  }

  /* Every exercise for a module, in one shape. */
  function itemsFor(C, level, module) {
    const mine = (x) => x.level === level && x.module === module;
    const choices = C.questions.filter(mine).map((q) => ({ id: q.id, level, module, type: "choice", prompt: q.q, right: q.correct, wrong: q.wrong, why: q.why, src: q.src }));
    const scenes = C.scenarios.filter(mine).map((s) => ({ id: s.id, level, module, type: "scene", title: s.title, student: s.student, prompt: s.situation, right: s.best[0], wrong: s.others.map((o) => o[0]), notes: Object.fromEntries([s.best, ...s.others]), why: s.best[1], points: s.points, src: s.src }));
    return [...choices, ...C.extras.filter(mine), ...scenes];
  }

  /* Spreads each exercise type evenly so lessons stay varied. Deterministic. */
  function mix(items) {
    const groups = {};
    items.forEach((x) => (groups[x.type] = groups[x.type] || []).push(x));
    return Object.values(groups)
      .flatMap((g) => g.map((x, i) => ({ x, at: (i + 0.5) / g.length })))
      .sort((a, b) => a.at - b.at || (a.x.id < b.x.id ? -1 : 1))
      .map((e) => e.x);
  }

  function buildUnits(C, level) {
    return C.levels[level].modules.map((m) => {
      const items = mix(itemsFor(C, level, m.id));
      const cards = C.cards.filter((c) => c.level === level && c.module === m.id);
      const count = Math.max(1, Math.round(items.length / LESSON_SIZE));
      const spare = cards.slice();
      const lessons = [];
      for (let i = 0; i < count; i++) {
        const part = items.slice(Math.round((i * items.length) / count), Math.round(((i + 1) * items.length) / count));
        const sources = new Set(part.map((x) => x.src));
        const tips = [];
        while (tips.length < TIPS_PER_LESSON && spare.length) {
          const at = spare.findIndex((c) => sources.has(c.src));
          tips.push(spare.splice(Math.max(0, at), 1)[0]);
        }
        lessons.push({ id: `${level}-${m.id}-${i + 1}`, number: i + 1, items: part, tips });
      }
      return { id: `${level}-${m.id}`, name: m.name, lessons, items, cards };
    });
  }

  function isRight(item, answer) {
    if (item.type === "choice" || item.type === "scene") return answer === item.right;
    if (item.type === "blank") return answer.length === item.answers.length && item.answers.every((a, i) => a === answer[i]);
    if (item.type === "order") return answer.length === item.items.length && item.items.every((a, i) => a === answer[i]);
    if (item.type === "multi") return answer.length === item.right.length && item.right.every((a) => answer.includes(a));
    throw new Error(`Unknown type: ${item.type}`);
  }

  function gradeItem(prev, right, today) {
    const box = right ? Math.min(INTERVALS.length - 1, (prev ? prev.box : 0) + 1) : 0;
    return { box, due: addDays(today, INTERVALS[box]) };
  }

  function dueItems(items, progress, today) {
    return items.filter((x) => progress[x.id] && progress[x.id].due <= today).sort((a, b) => progress[a.id].box - progress[b.id].box);
  }

  function lessonOpen(unit, index, done, gates) {
    return index === 0 || Boolean(gates[unit.id]) || Boolean(done[unit.lessons[index].id]) || Boolean(done[unit.lessons[index - 1].id]);
  }

  /* Rest days cover missed days automatically. */
  function studied(streak, today) {
    const s = streak || { count: 0, last: null, rest: 0, best: 0 };
    if (s.last && s.last >= today) return s;
    const missed = s.last ? daysBetween(s.last, today) - 1 : 0;
    const kept = Boolean(s.last) && missed <= s.rest;
    const count = kept ? s.count + 1 : 1;
    let rest = kept ? s.rest - missed : s.rest;
    if (count % REST_EVERY === 0) rest = Math.min(REST_MAX, rest + 1);
    return { count, last: today, rest, best: Math.max(s.best, count) };
  }

  function currentStreak(s, today) {
    if (!s || !s.last) return 0;
    return daysBetween(s.last, today) - 1 <= s.rest ? s.count : 0;
  }

  function feetFor(rightCount, total) {
    return rightCount * FEET.right + FEET.finish + (total > 0 && rightCount === total ? FEET.clean : 0);
  }

  return { APP_VERSION, GATE_SIZE, GATE_PASS, TUNE_SIZE, REST_EVERY, REST_MAX, todayISO, addDays, daysBetween, shuffle, parseSource,
    itemsFor, buildUnits, isRight, gradeItem, dueItems, lessonOpen, studied, currentStreak, feetFor };
});
