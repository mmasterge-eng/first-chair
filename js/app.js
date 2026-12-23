/* First Chair: screens and saved state. Rules live in engine.js. */
(function () {
  const E = window.Engine, C = window.CONTENT;
  const KEY = "firstchair.v1";
  const main = document.getElementById("main"), tabs = document.getElementById("tabs"), toastEl = document.getElementById("toast");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const fresh = () => ({ level: "L2", feet: 0, goal: 1, sound: false, streak: null, days: {}, done: {}, gates: {}, items: {} });

  let storageOK = true;
  let state = (() => {
    try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) { storageOK = false; return fresh(); }
  })();
  if (!C.levels[state.level]) state.level = "L2";
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true; } catch (e) { storageOK = false; }
  }

  const UNITS = Object.fromEntries(Object.keys(C.levels).map((l) => [l, E.buildUnits(C, l)]));
  const units = () => UNITS[state.level];
  const allItems = () => units().flatMap((u) => u.items);
  const today = () => E.todayISO();
  const due = () => E.dueItems(allItems(), state.items, today());
  const dayOf = (iso) => state.days[iso] || { sessions: 0, feet: 0 };
  let S = null; /* the lesson, gate check or tune-up in progress */
  let toastTimer;

  function toast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3500);
  }

  let audio;
  function chime(notes) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.1;
        o.frequency.value = f; o.type = "triangle";
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.24);
      });
    } catch (e) { /* sound is optional */ }
  }

  function badge(src) {
    const s = E.parseSource(src);
    return s.type === "guide" ? `<span class="badge guide">Guide p. ${s.ref}</span>` : `<span class="badge verify">Verify · ${esc(s.ref)}</span>`;
  }

  /* ---------- Trail map ---------- */
  const STEP = 104, TOP = 62;
  const WAVE = [50, 74, 62, 28, 38, 66];

  function trail(points, height) {
    let d = `M50 0 `, px = 50, py = 0;
    points.forEach(([x, y]) => { const m = (py + y) / 2; d += `C${px} ${m} ${x} ${m} ${x} ${y} `; px = x; py = y; });
    return d + `C${px} ${(py + height) / 2} 50 ${(py + height) / 2} 50 ${height}`;
  }

  function trees(points) {
    return points.map(([x, y], i) => {
      const side = x > 50 ? 9 : 91, near = x > 50 ? 20 : 80;
      return `<i class="tree" style="left:${side}%;top:${y - 14}px"></i><i class="tree small" style="left:${near}%;top:${y + (i % 2 ? 16 : -34)}px"></i>`;
    }).join("");
  }

  function nextLesson() {
    for (const u of units()) {
      if (state.gates[u.id]) continue;
      const l = u.lessons.find((x) => !state.done[x.id]);
      if (l) return l.id;
      return `${u.id}-gate`;
    }
    return null;
  }

  function renderMap() {
    const sign = C.levels[state.level].sign;
    const here = nextLesson();
    const streak = E.currentStreak(state.streak, today());
    const t = dayOf(today());
    const d = due().length;
    main.innerHTML = `
      <header class="top">
        <h1 class="logo">First Chair<small>v${E.APP_VERSION}</small></h1>
        <div class="tally"><span><b>${streak}</b> day streak</span><span><b>${state.feet.toLocaleString()}</b> ft</span></div>
      </header>
      <nav class="levels" aria-label="Certificate level">${Object.entries(C.levels).map(([id, l]) => `
        <button class="${id === state.level ? "on" : ""}" aria-pressed="${id === state.level}" data-act="level" data-id="${id}"><i class="sign ${l.sign}"></i>${id === "AT" ? "Trainer" : l.name}</button>`).join("")}</nav>
      ${storageOK ? "" : `<p class="warn">This browser isn’t saving progress. Leave private browsing to keep it.</p>`}
      <p class="goal-line">${t.sessions >= state.goal ? "Today’s goal is done. Extra laps are up to you." : `${t.sessions} of ${plural(state.goal, "lap")} today`}</p>
      ${d ? `<a class="due" href="#/tune"><b>${plural(d, "exercise")} ready for a tune-up</b><span>Review</span></a>` : ""}
      ${units().map((u) => {
        const n = u.lessons.length, h = TOP + n * STEP + 62;
        const pts = Array.from({ length: n + 1 }, (_, i) => [i === n ? 50 : WAVE[i % WAVE.length], TOP + i * STEP]);
        const gated = state.gates[u.id];
        const finished = u.lessons.filter((l) => state.done[l.id]).length;
        const you = `<span class="you" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="24" cy="8" r="5"/><path d="M22 14 15 23l8 4-3 8M21 16l10 5M4 31l28 7"/></svg></span>`;
        return `<section class="run">
          <div class="run-head"><div><h2>${esc(u.name)}</h2><p>${gated ? "Run complete" : `${finished} of ${plural(n, "lesson")}`}</p></div><button data-act="notes" data-id="${u.id}">Trail notes</button></div>
          <div class="hill" style="height:${h}px">
            <svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="groom" d="${trail(pts, h)}"/><path class="line" d="${trail(pts, h)}"/></svg>
            ${trees(pts.slice(0, n))}
            ${u.lessons.map((l, i) => {
              const done = state.done[l.id], open = E.lessonOpen(u, i, state.done, state.gates), now = here === l.id;
              return `<button class="node ${done ? "done" : open ? "open" : "locked"} ${now ? "now" : ""}" style="left:${pts[i][0]}%;top:${pts[i][1]}px" data-act="lesson" data-unit="${u.id}" data-i="${i}"
                aria-label="Lesson ${i + 1}, ${done ? "done" : open ? "ready" : "locked"}"><i class="sign ${sign}"></i><b>${done ? "✓" : i + 1}</b>${now ? you : ""}</button>`;
            }).join("")}
            <button class="gate ${gated ? "passed" : ""} ${here === `${u.id}-gate` ? "now" : ""}" style="top:${pts[n][1]}px" data-act="gate" data-id="${u.id}">${gated ? "✓ Gate check passed" : "Gate check"}</button>
          </div>
        </section>`;
      }).join("")}
      <p class="fine">Know a run already? Pass its gate check to finish it early.</p>`;
  }

  function renderNotes(id) {
    const u = units().find((x) => x.id === id) || units()[0];
    main.innerHTML = `<div class="bar-top"><a class="text" href="#/map">Trail map</a></div><h1>${esc(u.name)}</h1><p class="sub">Everything worth knowing for this run.</p>
      <div class="notes">${u.cards.map((c) => `<article><h3>${esc(c.front)}</h3><p>${esc(c.back)}</p>${badge(c.src)}</article>`).join("")}</div>`;
  }

  /* ---------- Sessions ---------- */
  function begin(kind, title, items, extra = {}) {
    if (!items.length) return;
    const tips = extra.tips || [];
    const steps = [];
    /* Up to one tip ahead of every other exercise, so it isn't all reading first. */
    items.forEach((item, i) => { if (i % 2 === 0 && tips[i / 2]) steps.push({ tip: tips[i / 2] }); steps.push({ item }); });
    S = { kind, title, ...extra, queue: steps, total: steps.length, cleared: 0, count: items.length, first: {}, view: null, over: null };
    enter();
    if (location.hash === "#/session") render(); else location.hash = "#/session";
  }

  function enter() {
    const step = S.queue[0];
    if (!step || step.tip) { S.view = null; return; }
    const x = step.item, v = { answer: null, checked: false, ok: false };
    if (x.type === "choice" || x.type === "scene") v.options = E.shuffle([x.right, ...x.wrong]);
    if (x.type === "multi") { v.options = E.shuffle([...x.right, ...x.wrong]); v.answer = []; }
    if (x.type === "blank") { v.options = E.shuffle([...x.answers, ...x.wrong]); v.answer = x.answers.map(() => null); }
    if (x.type === "order") {
      do { v.options = E.shuffle(x.items); } while (v.options.every((o, i) => o === x.items[i]));
      v.answer = [];
    }
    if (x.type === "match") { v.left = E.shuffle(x.pairs.map((p) => p[0])); v.rightCol = E.shuffle(x.pairs.map((p) => p[1])); v.made = []; v.pick = null; v.bad = null; v.missed = false; }
    S.view = v;
  }

  function ready(x, v) {
    if (x.type === "match") return false;
    if (x.type === "blank") return v.answer.every(Boolean);
    if (x.type === "order") return v.answer.length === x.items.length;
    if (x.type === "multi") return v.answer.length > 0;
    return v.answer !== null;
  }

  function settle(ok) {
    const x = S.queue[0].item, v = S.view;
    v.checked = true; v.ok = ok;
    if (!(x.id in S.first)) {
      S.first[x.id] = ok;
      state.items[x.id] = E.gradeItem(state.items[x.id], ok, today());
      save();
    }
    chime(ok ? [523, 784] : [294, 247]);
  }

  function advance() {
    const step = S.queue.shift();
    const retry = step.item && S.kind !== "gate" && step.item.type !== "match" && !S.view.ok;
    if (retry) S.queue.push(step); else S.cleared += 1;
    if (S.queue.length) { enter(); renderFresh(); return; }
    finish();
  }

  function finish() {
    const right = Object.values(S.first).filter(Boolean).length;
    const before = E.currentStreak(state.streak, today());
    const passed = S.kind !== "gate" || right / S.count >= E.GATE_PASS;
    const pinsBefore = pins().filter((p) => p.got).map((p) => p.name);
    const feet = E.feetFor(right, S.count);
    state.feet += feet;
    const t = dayOf(today());
    state.days[today()] = { sessions: t.sessions + 1, feet: t.feet + feet };
    state.streak = E.studied(state.streak, today());
    if (right === S.count) state.clean = true;
    if (S.kind === "lesson") state.done[S.lessonId] = Math.max(state.done[S.lessonId] || 0, Math.round((right / S.count) * 100));
    if (S.kind === "gate" && passed) state.gates[S.unitId] = today();
    save();
    S.over = { right, feet, passed, streak: state.streak.count, grew: state.streak.count > before, pins: pins().filter((p) => p.got && !pinsBefore.includes(p.name)) };
    chime(passed ? [523, 659, 784, 1047] : [392, 440]);
    renderFresh();
  }

  function renderSession() {
    if (!S) { location.replace("#/map"); return; }
    if (S.over) return renderOver();
    const step = S.queue[0];
    const head = `<div class="bar-top"><button class="text" data-act="quit">Quit</button><div class="progress" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${S.total}" aria-valuenow="${S.cleared}"><i style="width:${(S.cleared / S.total) * 100}%"></i></div></div>`;
    if (step.tip) {
      main.innerHTML = `${head}<article class="tip"><p class="kind">Good to know</p><h1>${esc(step.tip.front)}</h1><p class="tip-body">${esc(step.tip.back)}</p>${badge(step.tip.src)}</article>
        <div class="dock"><button class="go" data-act="next">Got it</button></div>`;
      return;
    }
    const x = step.item, v = S.view;
    const again = x.id in S.first && !v.checked && S.first[x.id] === false;
    const kinds = { choice: "Pick one", scene: "You’re the instructor", blank: "Fill the gap", order: "Put in order", multi: "Pick all that apply", match: "Match the pairs" };
    main.innerHTML = `${head}<p class="kind">${kinds[x.type]}${again ? " · second try" : ""}</p>${body(x, v)}
      <div class="dock ${v.checked ? (v.ok ? "ok" : "no") : ""}" aria-live="polite">${v.checked ? feedback(x, v) + `<button class="go" data-act="next">Continue</button>` : x.type === "match" ? "" : `<button class="go" data-act="check" ${ready(x, v) ? "" : "disabled"}>Check</button>`}</div>`;
  }

  function body(x, v) {
    const off = v.checked ? "disabled" : "";
    if (x.type === "choice" || x.type === "scene" || x.type === "multi") {
      const many = x.type === "multi";
      const picked = (o) => (many ? v.answer.includes(o) : v.answer === o);
      const isRight = (o) => (many ? x.right.includes(o) : o === x.right);
      return `${x.type === "scene" ? `<h1>${esc(x.title)}</h1><p class="who">${esc(x.student)}</p><p class="story">${esc(x.prompt)}</p>` : `<h1>${esc(x.prompt)}</h1>`}
        <div class="options">${v.options.map((o, i) => {
          const cls = v.checked ? (isRight(o) ? "right" : picked(o) ? "wrong" : "") : picked(o) ? "picked" : "";
          return `<button class="opt ${many ? "many" : ""} ${cls}" aria-pressed="${picked(o)}" data-act="choose" data-i="${i}" ${off}>${esc(o)}</button>`;
        }).join("")}</div>`;
    }
    if (x.type === "blank") {
      const parts = x.prompt.split("___");
      return `<p class="sentence">${parts.map((p, i) => esc(p) + (i < x.answers.length ? `<button class="slot ${v.answer[i] ? "full" : ""} ${v.checked ? (v.answer[i] === x.answers[i] ? "right" : "wrong") : ""}" data-act="unfill" data-i="${i}" aria-label="Gap ${i + 1}${v.answer[i] ? `: ${esc(v.answer[i])}` : ", empty"}" ${off}>${esc(v.answer[i] || "")}</button>` : "")).join("")}</p>
        <div class="bank">${v.options.map((o, i) => `<button class="word" data-act="fill" data-i="${i}" ${off || (v.answer.includes(o) ? "disabled" : "")}>${esc(o)}</button>`).join("")}</div>`;
    }
    if (x.type === "order") {
      return `<h1>${esc(x.prompt)}</h1><p class="who">Tap them in order. Tap again to undo.</p><div class="options">${v.options.map((o, i) => {
        const at = v.answer.indexOf(o);
        const cls = v.checked ? (x.items[at] === o ? "right" : "wrong") : at >= 0 ? "picked" : "";
        return `<button class="opt seq ${cls}" data-act="place" data-i="${i}" ${off}><span class="n">${at >= 0 ? at + 1 : ""}</span>${esc(o)}</button>`;
      }).join("")}</div>`;
    }
    const col = (list, side) => `<div>${list.map((o, i) => {
      const made = v.made.some((p) => p[side] === o);
      const picked = v.pick && v.pick.side === side && v.pick.text === o;
      const bad = v.bad && v.bad[side] === o;
      return `<button class="opt pair ${made ? "right" : ""} ${picked ? "picked" : ""} ${bad ? "wrong" : ""}" aria-pressed="${Boolean(picked)}" data-act="pair" data-side="${side}" data-i="${i}" ${made || v.checked ? "disabled" : ""}>${esc(o)}</button>`;
    }).join("")}</div>`;
    return `<h1>${esc(x.prompt)}</h1><div class="pairs">${col(v.left, 0)}${col(v.rightCol, 1)}</div>`;
  }

  function feedback(x, v) {
    let head = v.ok ? "Clean." : "Not quite.", detail = "";
    if (x.type === "match") head = v.ok ? "Clean." : "All matched.";
    else if (!v.ok) {
      const right = { choice: () => x.right, scene: () => x.right, blank: () => x.answers.join(", "), order: () => x.items.join(" → "), multi: () => x.right.join(", ") }[x.type]();
      detail = `<p><b>Answer:</b> ${esc(right)}</p>`;
      if (x.type === "scene") detail = `<p>${esc(x.notes[v.answer])}</p>`; /* the best answer is already highlighted */
    }
    const points = x.type === "scene" ? `<p>A strong answer: ${x.points.map((p) => esc(p.charAt(0).toLowerCase() + p.slice(1))).join("; ")}.</p>` : "";
    const why = x.type === "scene" && !v.ok ? "" : `<p>${esc(x.why)}</p>`;
    return `<div class="note"><strong>${head}</strong>${detail}${why}${points}${badge(x.src)}</div>`;
  }

  function renderOver() {
    const o = S.over, t = dayOf(today());
    const title = S.kind === "gate" ? (o.passed ? "Gate check passed" : "Not this time") : S.kind === "tune" ? "Edges tuned" : "Lesson done";
    const line = S.kind === "gate" ? (o.passed ? `${S.title} is complete.` : `You need ${Math.ceil(S.count * E.GATE_PASS)} of ${S.count}. The ones you missed are in your tune-up.`)
      : o.right === S.count ? "Every answer right first time." : "The ones you missed will come back in a tune-up.";
    main.innerHTML = `<section class="over"><h1>${title}</h1><p>${esc(line)}</p>
      <p class="feet"><b>+${o.feet.toLocaleString()}</b> ft</p>
      <dl><div><dt>Right first time</dt><dd>${o.right} of ${S.count}</dd></div><div><dt>Streak</dt><dd>${plural(o.streak, "day")}</dd></div><div><dt>Today</dt><dd>${t.sessions >= state.goal ? `${plural(t.sessions, "lap")}, goal done` : `${t.sessions} of ${plural(state.goal, "lap")}`}</dd></div></dl>
      ${o.pins.map((p) => `<p class="pin-new">New pin: <b>${esc(p.name)}</b></p>`).join("")}</section>
      <div class="dock"><button class="go" data-act="leave">Back to the map</button></div>`;
  }

  /* ---------- Tune-up and season ---------- */
  function renderTune() {
    const d = due().length, seen = allItems().filter((x) => state.items[x.id]).length;
    main.innerHTML = `<h1>Tune-up</h1><p class="sub">Misses come back the same day. Right answers come back after 1, 3, 7, 14, then 30 days.</p>
      <div class="big"><b>${d}</b><span>${d === 1 ? "exercise" : "exercises"} due for ${esc(C.levels[state.level].name)}</span></div>
      ${d ? `<button class="go" data-act="tune">Start a tune-up</button>` : seen ? `<p class="sub">Nothing is due. Ski a new lesson, or run some old ones for practice.</p><button class="go quiet" data-act="laps">Practice anyway</button>` : `<p class="sub">Finish your first lesson and its exercises will show up here.</p><a class="go" href="#/map">Go to the trail map</a>`}`;
  }

  function pins() {
    const best = state.streak ? state.streak.best : 0, gates = Object.keys(state.gates).length;
    return [
      { name: "First chair", how: "Finish a lesson", got: Object.keys(state.done).length > 0 },
      { name: "Clean run", how: "Get every answer right first time", got: Boolean(state.clean) },
      { name: "Three in a row", how: "Reach a 3-day streak", got: best >= 3 },
      { name: "Full week", how: "Reach a 7-day streak", got: best >= 7 },
      { name: "Through the gate", how: "Pass a gate check", got: gates >= 1 },
      { name: "10,000 feet", how: "Ski 10,000 ft", got: state.feet >= 10000 },
      { name: "Blue square", how: "Complete every Level 2 run", got: UNITS.L2.every((u) => state.gates[u.id]) },
    ];
  }

  function renderMe() {
    const now = today(), s = state.streak || { rest: 0, best: 0 };
    const week = Array.from({ length: 7 }, (_, i) => E.addDays(now, i - 6));
    main.innerHTML = `<h1>My season</h1>
      <div class="big"><b>${E.currentStreak(state.streak, now)}</b><span>day streak · best ${s.best}</span></div>
      <ol class="week">${week.map((d) => `<li class="${dayOf(d).sessions ? "on" : ""}"><i></i>${new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: "short" })}<span class="sr">${dayOf(d).sessions ? "studied" : "no study"}</span></li>`).join("")}</ol>
      <p class="sub">${plural(s.rest, "rest day")} saved. Every ${E.REST_EVERY} streak days earns one, up to ${E.REST_MAX}, and it covers a missed day by itself.</p>
      <h2>Daily goal</h2><div class="seg">${[1, 2, 3].map((n) => `<button class="${state.goal === n ? "on" : ""}" aria-pressed="${state.goal === n}" data-act="goal" data-n="${n}">${plural(n, "lap")}</button>`).join("")}</div>
      <h2>Pins</h2><ul class="pins">${pins().map((p) => `<li class="${p.got ? "got" : ""}"><b>${esc(p.name)}</b><span>${p.got ? "Earned" : esc(p.how)}</span></li>`).join("")}</ul>
      <h2>Settings</h2>
      <label class="switch"><input type="checkbox" data-change="sound" ${state.sound ? "checked" : ""}> Sound effects</label>
      <div class="set"><button data-act="export">Save backup</button><label>Restore backup<input type="file" accept="application/json,.json" data-change="import"></label><button class="danger" data-act="reset">Erase progress</button></div>
      <h2>Install</h2><p class="sub">iPhone: open in Safari, tap Share, then Add to Home Screen. Android: open in Chrome, open the menu, then Add to Home screen. Open it once online and it works offline after that.</p>
      <p class="fine">First Chair v${E.APP_VERSION} is an unofficial study aid based on the 26/27 PSIA-RM Alpine Curriculum Guide. It isn’t affiliated with PSIA-AASI. “Verify” items come from general PSIA knowledge, so check them against official materials or with a trainer.</p>`;
  }

  /* ---------- Routing and actions ---------- */
  function render() {
    const [, r, id] = (location.hash || "#/map").split("/");
    if (r !== "session") S = null;
    const view = { map: renderMap, tune: renderTune, me: renderMe, session: renderSession, notes: () => renderNotes(id) }[r] || renderMap;
    document.body.classList.toggle("in-session", r === "session");
    view();
    const on = view === renderTune ? "tune" : view === renderMe ? "me" : "map";
    tabs.querySelectorAll("a").forEach((a) => { if (a.dataset.tab === on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  function renderFresh() { render(); window.scrollTo(0, 0); }

  const toggle = (list, o) => (list.includes(o) ? list.filter((y) => y !== o) : [...list, o]);
  const ACT = {
    level(el) { state.level = el.dataset.id; save(); render(); },
    notes(el) { location.hash = `#/notes/${el.dataset.id}`; },
    lesson(el) {
      const u = units().find((x) => x.id === el.dataset.unit), i = +el.dataset.i, l = u.lessons[i];
      if (!E.lessonOpen(u, i, state.done, state.gates)) return toast(`Finish lesson ${i} first, or pass the gate check to skip ahead.`);
      begin("lesson", u.name, l.items, { tips: l.tips, lessonId: l.id });
    },
    gate(el) { const u = units().find((x) => x.id === el.dataset.id); begin("gate", u.name, E.shuffle(u.items).slice(0, E.GATE_SIZE), { unitId: u.id }); },
    tune() { begin("tune", "Tune-up", due().slice(0, E.TUNE_SIZE)); },
    laps() { begin("tune", "Tune-up", E.shuffle(allItems().filter((x) => state.items[x.id])).slice(0, E.TUNE_SIZE)); },
    choose(el) { const v = S.view, o = v.options[+el.dataset.i]; v.answer = S.queue[0].item.type === "multi" ? toggle(v.answer, o) : o; render(); },
    place(el) { const v = S.view; v.answer = toggle(v.answer, v.options[+el.dataset.i]); render(); },
    fill(el) { const v = S.view, at = v.answer.indexOf(null); if (at >= 0) v.answer[at] = v.options[+el.dataset.i]; render(); },
    unfill(el) { S.view.answer[+el.dataset.i] = null; render(); },
    pair(el) {
      const v = S.view, x = S.queue[0].item, side = +el.dataset.side, text = (side ? v.rightCol : v.left)[+el.dataset.i];
      v.bad = null;
      if (!v.pick || v.pick.side === side) v.pick = v.pick && v.pick.text === text ? null : { side, text };
      else {
        const pair = side ? [v.pick.text, text] : [text, v.pick.text];
        v.pick = null;
        if (x.pairs.some((p) => p[0] === pair[0] && p[1] === pair[1])) { v.made.push(pair); if (v.made.length === x.pairs.length) settle(!v.missed); }
        else { v.bad = pair; v.missed = true; }
      }
      render();
    },
    check() { const x = S.queue[0].item; settle(E.isRight(x, S.view.answer)); render(); },
    next() { advance(); },
    quit() { if (confirm("Quit this one? You’ll start it over next time.")) location.hash = S.kind === "tune" ? "#/tune" : "#/map"; },
    leave() { location.hash = "#/map"; },
    goal(el) { state.goal = +el.dataset.n; save(); render(); },
    export() {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "first-chair", version: E.APP_VERSION, state })], { type: "application/json" }));
      a.download = `first-chair-backup-${today()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    reset() { if (confirm("Erase all First Chair progress on this device? This can’t be undone.")) { state = fresh(); save(); location.hash = "#/map"; } },
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const { act, i, side } = el.dataset;
    ACT[act](el);
    /* Re-rendering drops focus; put it back for keyboard and screen reader users. */
    if (S && !el.isConnected) {
      const same = i === undefined ? null : main.querySelector(`[data-act="${act}"][data-i="${i}"]${side ? `[data-side="${side}"]` : ""}:not(:disabled)`);
      (same || main.querySelector(".go:not(:disabled)") || main).focus({ preventScroll: true });
    }
  });
  document.addEventListener("change", (e) => {
    const kind = e.target.dataset.change;
    if (kind === "sound") { state.sound = e.target.checked; save(); chime([523, 784]); }
    if (kind === "import" && e.target.files[0]) {
      e.target.files[0].text().then((text) => {
        const data = JSON.parse(text);
        if (data.app !== "first-chair" || !data.state || !data.state.items) throw new Error("not a backup");
        if (!confirm("Replace the progress on this device with this backup?")) return;
        state = { ...fresh(), ...data.state }; save(); location.hash = "#/map";
      }).catch(() => toast("That file isn’t a First Chair backup."));
    }
  });
  window.addEventListener("hashchange", () => { toastEl.hidden = true; renderFresh(); });
  document.title = `First Chair v${E.APP_VERSION}`;
  main.tabIndex = -1;
  if (location.hash === "#/session") location.replace("#/map");
  render();
  /* Bring the next lesson into view on a phone. */
  const now = main.querySelector(".node.now, .gate.now");
  if (now && now.getBoundingClientRect().bottom > innerHeight - 90) now.scrollIntoView({ block: "center" });

  if ("serviceWorker" in navigator) {
    const had = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register("sw.js").catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) document.getElementById("update").hidden = false; });
  }
  document.getElementById("update-btn").addEventListener("click", () => location.reload());
})();
