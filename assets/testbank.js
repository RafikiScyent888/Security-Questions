// Score card, question map, filters and the lasting Missed list (31 October
// 2026), shared by index.html, custom.html and quiz.html. Built to the owner's
// decisions in "Test banks: score card, question map and filters (plan)".
(function () {
  // ---------- this site ----------
  const KEYS = {
    missed: "sq_missed_v1",           // the lasting Missed list: {id: {n: misses, at: when}}
    shuffle: "sq_shuffle_v1",         // Shuffle order: "1" on (the default), "0" off
    easier: "cwp-easier-reading",     // shared by every test bank on rafikiscyent888.github.io
  };
  // Questions written for the updated objectives: the Security+ V7 (SY0-701) top-ups of 12 December 2026,
  // when the owner rolled every Security+ training aid back from V8 to V7.
  const NEW_SOURCE = "written 12 Dec 2026";
  const NEW_CHIP = "New for the updated objectives";
  // "Review in CertMaster Learn" opens CompTIA's CertMaster Learn sign-in until
  // the owner confirms the address their students use. No lesson numbers: the
  // SY0-701 lesson list is not public, so none are guessed.
  const CERTMASTER_URL = "https://www.comptia.org/en-us/resources/certmaster-training/learn/";
  const TOPIC_Q = 25;   // questions in a "Practice this topic" quiz
  // Each topic's own colour: the rainbow, in topic order, chosen by the owner on
  // 31 October 2026, in deep shades for this light page. Re-spaced for V7's 28 topics
  // on 12 December 2026 by resampling the approved 26 along the same path. White
  // lettering on every one is over 7:1, and a colour always goes with its topic's number.
  const TOPIC_COLOR = {
    "1.1": "#8f384b", "1.2": "#751f25", "1.3": "#8d3d2c", "1.4": "#6b2c08",
    "2.1": "#80470d", "2.2": "#5c3600", "2.3": "#6d5113", "2.4": "#4d3d05", "2.5": "#5c5721",
    "3.1": "#3c4217", "3.2": "#495c24", "3.3": "#294625", "3.4": "#206139",
    "4.1": "#1f4635", "4.2": "#1e5f53", "4.3": "#1a4541", "4.4": "#245e60", "4.5": "#01454f", "4.6": "#145d6f", "4.7": "#11435a", "4.8": "#215a83", "4.9": "#143f74",
    "5.1": "#3d5195", "5.2": "#38377a", "5.3": "#5b4a91", "5.4": "#512e75", "5.5": "#724286", "5.6": "#612762",
  };

  // The same hues, bright, for the dark page (31 October 2026): dark lettering on
  // every one is over 7:1, and neighbours alternate in lightness so they stay apart.
  const TOPIC_BRIGHT = {
    "1.1": "#e88898", "1.2": "#fdafac", "1.3": "#e48e7a", "1.4": "#fbb292",
    "2.1": "#db9561", "2.2": "#f0b97b", "2.3": "#c89d50", "2.4": "#dac276", "2.5": "#aea653",
    "3.1": "#c0c982", "3.2": "#8fae67", "3.3": "#a5ce9b", "3.4": "#6cb381",
    "4.1": "#8cd1b4", "4.2": "#4bb4a0", "4.3": "#6fd4cc", "4.4": "#38b4ba", "4.5": "#6bd2e1", "4.6": "#41b0d3", "4.7": "#80cdf4", "4.8": "#6caadd", "4.9": "#a3c5f9",
    "5.1": "#89a3e6", "5.2": "#babefa", "5.3": "#a79ae7", "5.4": "#d4b7fa", "5.5": "#c491db", "5.6": "#f2acf1",
  };
  // Light or dark: one choice for the whole program, shared with the acronym sites.
  const THEME_KEY = "cwp:theme";

  const OBJ = window.OBJECTIVES;
  const ALL = OBJ.map((o) => o.id);
  const LABEL = {};
  OBJ.forEach((o) => { LABEL[o.id] = o.label; });
  // Question ids are numbers; the Missed list keeps them as text (object keys),
  // so look-ups go by the id as text.
  const BY_ID = new Map(window.QUESTION_BANK.map((q) => [String(q.id), q]));

  const esc = (s) => NQ.escapeHtml(s == null ? "" : s);
  const question = (id) => BY_ID.get(String(id));
  const isNew = (q) => typeof q.source === "string" && q.source.indexOf(NEW_SOURCE) === 0;
  const topicText = (id) => `${id} ${esc(LABEL[id] || "")}`;
  const tc = (id) => `--tc:${TOPIC_COLOR[id] || "#334155"};--tcb:${TOPIC_BRIGHT[id] || "#cbd5e1"}`;
  const dot = (id) => `<span class="dot" style="${tc(id)}" aria-hidden="true"></span>`;

  // ---------- settings that last ----------
  function shuffleOn() { try { return localStorage.getItem(KEYS.shuffle) !== "0"; } catch (e) { return true; } }
  function setShuffle(on) { try { localStorage.setItem(KEYS.shuffle, on ? "1" : "0"); } catch (e) { /* storage off */ } }
  function shuffleBox(id, long) {
    return `<label class="${long ? "check" : "shuf"}"><input type="checkbox" id="${id}" ${shuffleOn() ? "checked" : ""}/> ${long ? "<span><strong>Shuffle order</strong>: the questions, and the answers within each question</span>" : "Shuffle order"}</label>`;
  }
  function wireShuffle(id, after) {
    const box = document.getElementById(id);
    if (box) box.addEventListener("change", () => { setShuffle(box.checked); if (after) after(box.checked); });
  }

  // ---------- the lasting Missed list ----------
  function loadMissed() {
    try {
      const m = JSON.parse(localStorage.getItem(KEYS.missed) || "{}");
      if (m && typeof m === "object" && !Array.isArray(m)) return m;
    } catch (e) { /* unreadable: start empty */ }
    return {};
  }
  function saveMissed(m) { try { localStorage.setItem(KEYS.missed, JSON.stringify(m)); } catch (e) { /* storage off */ } }
  function recordAnswer(id, right) {
    const m = loadMissed();
    if (right) delete m[id];
    else m[id] = { n: ((m[id] && m[id].n) || 0) + 1, at: new Date().toISOString() };
    saveMissed(m);
  }
  function missedList() { return Object.keys(loadMissed()).filter((k) => BY_ID.has(k)).map((k) => BY_ID.get(k).id); }
  // "Study these first": the topics in the Missed list, most missed first.
  function studyTopics() {
    const c = {};
    missedList().forEach((id) => { const s = question(id).objectiveId; c[s] = (c[s] || 0) + 1; });
    return ALL.filter((id) => c[id]).map((id) => ({ id, n: c[id] }))
      .sort((a, b) => b.n - a.n || ALL.indexOf(a.id) - ALL.indexOf(b.id));
  }
  // "Practice this topic": up to 25 of its questions, every missed one among them.
  function topicPick(sub) {
    const missed = new Set(missedList().map(String));
    const all = window.QUESTION_BANK.filter((q) => q.objectiveId === sub).map((q) => q.id);
    const first = NQ.shuffle(all.filter((id) => missed.has(String(id))));
    const rest = NQ.shuffle(all.filter((id) => !missed.has(String(id))));
    return first.concat(rest).slice(0, Math.max(TOPIC_Q, first.length));
  }

  // ---------- starting a quiz from the Missed list ----------
  function startMissedAll() {
    const n = missedList().length;
    if (!n) return;
    NQ.saveConfig({ mode: "missed", count: n, objectiveIds: ALL, theme: "theme-storm", label: `Your Missed list (${n} question${n === 1 ? "" : "s"})` });
    window.location.href = "quiz.html";
  }
  function startTopic(sub) {
    NQ.saveConfig({ mode: "topic", topic: sub, count: TOPIC_Q, objectiveIds: [sub], theme: "theme-green", label: `Practice ${sub} ${LABEL[sub] || ""}` });
    window.location.href = "quiz.html";
  }

  // ---------- confirm before anything that throws work away ----------
  function ensureDialog() {
    if (document.getElementById("confirmDlg")) return;
    const d = document.createElement("dialog");
    d.id = "confirmDlg"; d.className = "confirm";
    d.setAttribute("aria-labelledby", "confirmTitle"); d.setAttribute("aria-describedby", "confirmBody");
    d.innerHTML = `<h2 id="confirmTitle"></h2><p id="confirmBody"></p>
      <div class="dlg-actions"><button type="button" class="btn" id="confirmYes"></button><button type="button" class="btn ghost" id="confirmNo"></button></div>`;
    document.body.appendChild(d);
  }
  function askConfirm(o) {
    ensureDialog();
    return new Promise((resolve) => {
      const d = document.getElementById("confirmDlg");
      if (typeof d.showModal !== "function") { resolve(window.confirm(o.title + "\n\n" + o.body)); return; }
      const yes = document.getElementById("confirmYes"), no = document.getElementById("confirmNo");
      document.getElementById("confirmTitle").textContent = o.title;
      document.getElementById("confirmBody").textContent = o.body;
      yes.textContent = o.yes; no.textContent = o.no;
      let settled = false;
      const done = (v) => {
        if (settled) return; settled = true;
        d.removeEventListener("close", onClose); yes.onclick = null; no.onclick = null;
        if (d.open) d.close();
        resolve(v);
      };
      const onClose = () => done(false);
      yes.onclick = () => done(true);
      no.onclick = () => done(false);
      d.addEventListener("close", onClose);
      d.showModal();
      no.focus();
    });
  }

  // ---------- Light or dark: the student's choice, kept for the whole program ----------
  // Nothing is saved until the button is pressed; until then the page follows the
  // device, even if its setting changes while the page is open. The button names
  // where it goes ("Dark mode" on the light page), as on the acronym sites.
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
  function initTheme() {
    const b = document.getElementById("themeBtn"), root = document.documentElement;
    if (!b) return;
    const now = () => (root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    const chosen = () => { try { const v = localStorage.getItem(THEME_KEY); return v === "light" || v === "dark" ? v : null; } catch (e) { return null; } };
    const paint = () => {
      const next = now() === "dark" ? "light" : "dark";
      b.innerHTML = (next === "light" ? SUN : MOON) + "<span>" + (next === "light" ? "Light mode" : "Dark mode") + "</span>";
      const say = "Switch to " + next + " mode. Currently " + now() + " mode.";
      b.setAttribute("aria-label", say); b.title = say;
    };
    b.addEventListener("click", () => {
      const next = now() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* storage off */ }
      paint();
    });
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const follow = (e) => { if (chosen()) return; root.setAttribute("data-theme", e.matches ? "dark" : "light"); paint(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", follow); else if (mq.addListener) mq.addListener(follow); }
    paint();
  }

  // ---------- Easier reading: on stays on, across pages, visits and test banks ----------
  function initEasier(after) {
    const b = document.getElementById("easierBtn"), root = document.documentElement;
    if (!b) return;
    const paint = () => { const on = root.classList.contains("easier"); b.setAttribute("aria-pressed", String(on)); b.textContent = "Easier reading: " + (on ? "on" : "off"); };
    b.addEventListener("click", () => {
      const on = !root.classList.contains("easier");
      root.classList.toggle("easier", on);
      try { localStorage.setItem(KEYS.easier, on ? "1" : "0"); } catch (e) { /* storage off */ }
      paint();
      fitParts();
      if (after) after(on);
    });
    paint();
  }

  // ---------- the score card, "Study these first" and their buttons ----------
  // items: [{id, sub}] in quiz order; st: 'right' | 'wrong' | 'none' for each.
  function topicsIn(items) { const set = new Set(items.map((x) => x.sub)); return ALL.filter((id) => set.has(id)); }
  function scorePanel(items, st) {
    const right = st.filter((x) => x === "right").length;
    const answered = st.filter((x) => x !== "none").length;
    const left = st.length - answered;
    const pct = answered ? Math.round((right / answered) * 100) + "%" : "&mdash;";
    const rows = topicsIn(items).map((id) => {
      let r = 0, t = 0;
      items.forEach((x, i) => { if (x.sub === id) { t++; if (st[i] === "right") r++; } });
      return `<li class="sc-item" style="${tc(id)}">
        <div class="sc-row">${dot(id)}<span class="sc-name">${topicText(id)}</span><span class="sc-n">${r}/${t} right</span></div>
        <div class="sc-bar" aria-hidden="true"><span class="sc-fill" style="width:${t ? ((r / t) * 100).toFixed(1) : 0}%"></span></div>
      </li>`;
    }).join("");
    return `<section class="panel-sec scorecard" aria-labelledby="scHead">
      <h2 id="scHead">Your score</h2>
      <div class="sc-big">${pct}</div>
      <div class="sc-sub">${right} right of ${answered} answered &middot; ${left} left</div>
      <ul class="sc-list">${rows}</ul>
    </section>`;
  }
  function studyPanel() {
    const list = studyTopics();
    const items = list.map((t) => `<li class="st-item" style="${tc(t.id)}">
        <div class="st-head">${dot(t.id)}<span class="st-name">${topicText(t.id)}</span><span class="st-n">${t.n} missed</span></div>
        <div class="st-links">
          <button type="button" class="linkish" data-practise="${t.id}">Practice this topic<span class="sr"> (${topicText(t.id)})</span></button>
          <a class="linkish" href="${CERTMASTER_URL}" target="_blank" rel="noopener">Review in CertMaster Learn<span class="sr"> (${topicText(t.id)}; opens in a new tab)</span><span aria-hidden="true">&nbsp;&#8599;</span></a>
        </div>
      </li>`).join("");
    return `<section class="panel-sec study" aria-labelledby="stHead">
      <h2 id="stHead">Study these first</h2>
      ${list.length
        ? `<p class="note">The topics in your Missed list, most missed first. A question leaves the list when you answer it right.</p><ol class="st-list">${items}</ol>`
        : `<p class="note">Nothing in your Missed list yet. A question you answer wrong is kept here, under its topic, until you answer it right.</p>`}
    </section>`;
  }
  function panelButtons(withReset) {
    const n = missedList().length;
    return `<div class="panel-foot">
      <button type="button" class="btn" id="missedAllBtn" ${n ? "" : "disabled"}>Retake all missed (${n})</button>
      ${withReset ? `<button type="button" class="btn ghost" id="resetBtn">Reset this quiz</button>` : ""}
    </div>`;
  }
  // wire the panel: start(fn) runs fn, after asking if a quiz would be lost
  function wirePanel(root, start, onReset) {
    root.querySelectorAll("[data-practise]").forEach((b) => b.addEventListener("click", () => start(() => startTopic(b.dataset.practise))));
    const m = root.querySelector("#missedAllBtn");
    if (m) m.addEventListener("click", () => start(startMissedAll));
    const r = root.querySelector("#resetBtn");
    if (r && onReset) r.addEventListener("click", onReset);
  }
  // The dashboard's Missed card, shown when the list has anything on it.
  function renderMissedCard(slotId) {
    const el = document.getElementById(slotId);
    if (!el) return;
    if (!missedList().length) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="card missed-card">${studyPanel()}${panelButtons(false)}</div>`;
    wirePanel(el, (fn) => fn(), null);
  }

  // ---------- the parts bar, the chips and the question map ----------
  function partsHtml(items, st, filter) {
    const segs = topicsIn(items).map((id) => {
      let a = 0, t = 0;
      items.forEach((x, i) => { if (x.sub === id) { t++; if (st[i] !== "none") a++; } });
      return `<button type="button" class="seg" style="${tc(id)};flex-grow:${t}" data-filter="${id}" data-long="${id} ${a}/${t}" data-short="${id}" aria-pressed="${filter === id}" aria-label="${topicText(id)}: ${a} of ${t} answered. Show only this topic."><span class="seg-l">${id} ${a}/${t}</span></button>`;
    }).join("");
    return `<div class="parts" role="group" aria-label="Topics in this quiz, each as wide as its share of the questions">${segs}</div>`;
  }
  // Each part's label is as long as its part has room for: "1.1 2/3", "1.1",
  // or nothing (its chip always has the number and count).
  function fitParts() {
    document.querySelectorAll(".seg").forEach((s) => {
      const l = s.querySelector(".seg-l");
      l.textContent = s.dataset.long;
      if (l.scrollWidth > l.clientWidth) { l.textContent = s.dataset.short; if (l.scrollWidth > l.clientWidth) l.textContent = ""; }
    });
  }
  window.addEventListener("resize", fitParts);

  function matches(items, i, st, f) {
    if (f === "all") return true;
    if (f === "new") return isNew(question(items[i].id));
    if (f === "missed") return st[i] === "wrong";
    return items[i].sub === f;
  }
  function visibleIn(items, st, f) { return items.map((_, i) => i).filter((i) => matches(items, i, st, f || "all")); }

  function chipsHtml(items, st, filter) {
    const f = filter || "all";
    const all = items.map((_, i) => i);
    const answered = (ix) => ix.filter((i) => st[i] !== "none").length;
    const chip = (key, label, count, style, disabled, name) =>
      `<button type="button" class="chip${f === key ? " on" : ""}" data-filter="${key}" aria-pressed="${f === key}" ${style ? `style="${style}"` : ""} ${disabled ? "disabled" : ""}${name ? ` title="${name}" aria-label="${name}, ${count} answered"` : ""}>${f === key ? '<span class="chk" aria-hidden="true">&#10003;</span>' : ""}${label} <span class="chip-n">${count}</span></button>`;
    let h = chip("all", "All", `${answered(all)}/${all.length}`);
    // A topic's chip carries its number; the full name is beside it in the score card.
    topicsIn(items).forEach((id) => {
      const ix = all.filter((i) => items[i].sub === id);
      h += chip(id, `${dot(id)}${id}`, `${answered(ix)}/${ix.length}`, tc(id), false, topicText(id));
    });
    const nw = all.filter((i) => isNew(question(items[i].id)));
    if (nw.length) h += chip("new", NEW_CHIP, `${answered(nw)}/${nw.length}`);
    const ms = all.filter((i) => st[i] === "wrong").length;
    h += chip("missed", "Missed", String(ms), "", ms === 0 && f !== "missed");
    return `<div class="chips" role="group" aria-label="Show which questions">${h}</div>`;
  }

  function mapHtml(items, st, vis, cur, review, mapOpen) {
    const tiles = vis.map((i) => {
      const s = st[i], sub = items[i].sub;
      const word = s === "right" ? "right" : s === "wrong" ? "wrong" : "not answered";
      const mark = s === "right" ? '<span class="mk" aria-hidden="true">&#10003;</span>' : s === "wrong" ? '<span class="mk" aria-hidden="true">&#10007;</span>' : "";
      return `<button type="button" class="qtile st-${s}${i === cur ? " cur" : ""}" style="${tc(sub)}" data-pos="${i}" title="${topicText(sub)}" aria-label="Question ${i + 1}, ${topicText(sub)}, ${word}"${i === cur ? ' aria-current="step"' : ""}><span class="qn">${i + 1}</span>${mark}</button>`;
    }).join("");
    const open = mapOpen !== undefined ? mapOpen : items.length <= 60;
    const n = vis.length === items.length ? `${vis.length}` : `showing ${vis.length} of ${items.length}`;
    return `<details class="qmap" id="qmap" ${open ? "open" : ""}>
      <summary>${review ? "Review any question" : "Jump to any question"} <span class="qmap-n">(${n})</span></summary>
      <div class="qmap-grid">${tiles}</div>
      <p class="qmap-key"><span>Border: the question's topic colour.</span> <span><span class="kbox k-right">&#10003;</span> right</span> <span><span class="kbox k-wrong"><s>7</s></span> wrong, struck through</span> <span><span class="kbox k-none"></span> not answered</span>${review ? "" : ' <span><span class="kbox k-cur"></span> this question</span>'}</p>
    </details>`;
  }

  window.TB = {
    KEYS, TOPIC_COLOR, TOPIC_BRIGHT, NEW_CHIP, CERTMASTER_URL, ALL, LABEL,
    question, isNew, topicText, tc, dot,
    shuffleOn, setShuffle, shuffleBox, wireShuffle,
    loadMissed, recordAnswer, missedList, studyTopics, topicPick,
    startMissedAll, startTopic, askConfirm, ensureDialog, initEasier, initTheme,
    topicsIn, scorePanel, studyPanel, panelButtons, wirePanel, renderMissedCard,
    partsHtml, fitParts, chipsHtml, mapHtml, visibleIn,
  };
})();
