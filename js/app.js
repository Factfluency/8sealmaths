/* 8 SEAL Maths: the pages. Nothing leaves the device unless a student presses Hand in and submits the form (js/handin.js). Scores are kept in this browser under keys that start with y8s_. */
(function () {
  "use strict";
  const { SKILLS, LEARN, ALT, fmt, rd, make, makeSet, like, sig, markAll, unreadable, esc } = S8;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $("#app"), over = $("#over");
  const IN_FRAME = (() => { try { return window.top !== window; } catch (e) { return true; } })(), FILE = location.protocol === "file:";
  const KEYS = ["results", "set"], OWN = ["catch", "hw", "hws", "alts", "rev", "plan", "mk", "ch", "bk"], mem = {};
  const load = (k, d) => { try { const s = localStorage.getItem("y8s_" + k); if (s) return JSON.parse(s); } catch (e) { /* storage is off, so use memory */ } return k in mem ? mem[k] : d; };
  const save = (k, val) => { mem[k] = val; try { localStorage.setItem("y8s_" + k, JSON.stringify(val)); } catch (e) { /* storage is off or full */ } };
  const list = (k) => { const x = load(k, []); return Array.isArray(x) ? x : []; };
  const MODE = { sa: "Short answer", mc: "Multiple choice", er: "Extended response" }, CALC = (m) => (m === "sa" ? "No calculator" : "Calculator allowed");
  const marksTxt = (n) => `${n} mark${n === 1 ? "" : "s"}`, pct = (m, o) => (o ? Math.round(100 * m / o) : 0), ABC = "ABCDEFGH";
  const lessonName = (id) => { const [t, l] = id.split("."); return COURSE[t - 1].lessons[l - 1]; };
  /* a place is a lesson such as "1.2", the revision for a whole topic such as "alt-1", or "exam" for the end of year exam */
  const altOf = (id) => (id === "exam" ? EXAM : /^alt-\d+$/.test(id) ? ALT[id.slice(4)] : null), hashOf = (id) => (altOf(id) ? "#" + id : "#lesson-" + id), nameOf = (id) => (altOf(id) ? altOf(id).name : lessonName(id));
  const skillsOf = (id) => (id === "exam" ? Object.values(SKILLS).filter((s) => s.topic in EXAM.mc.from).map((s) => s.id) : altOf(id) ? Object.values(SKILLS).filter((s) => s.topic === altOf(id).topic).map((s) => s.id) : LEARN[id].skills);
  const code = (s) => `${s.topic}.${s.lesson} Skill ${s.n}`;
  const top = () => window.scrollTo(0, 0);
  const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

  const header = () => `<header class="top"><div class="wrap"><button class="logo" data-go="#home" aria-label="Home">8</button><div class="ttl"><b>8 SEAL Maths</b><span>Topics, lessons and skills</span></div><button class="hbtn" data-go="#scores">My results</button></div></header>`;
  const keep = (h) => h.replace(/<\/i> = (?=[\d\u2212-])/g, "</i>&nbsp;=&nbsp;"); /* do not split "x = 10" over two lines */
  const titled = (x) => { const l = location.hash.match(/^#lesson-(\d+\.\d+)$/), n = S8.plain(x || ""); document.title = x && x !== "Choose a topic" ? `${l ? n.replace(/^Lesson \d+:/, `${l[1]}`) : n} | 8 SEAL Maths` : "8 SEAL Maths"; };
  const page = (html) => { app.innerHTML = header() + keep(`<main class="wrap">${html}</main>`); titled((app.querySelector("h1") || {}).innerHTML); top(); };

  /* ---------- scores ---------- */
  const forSkill = (id) => list("results").filter((r) => r.s === id);
  const total = (R) => R.reduce((a, r) => [a[0] + r.m, a[1] + r.of], [0, 0]);
  const skillPct = (id) => { const [m, o] = total(forSkill(id).slice(-15)); return o ? pct(m, o) : null; };
  function growth(id) { const R = forSkill(id); if (R.length < 8) return null; const h = Math.min(10, Math.floor(R.length / 2)), a = total(R.slice(0, h)), b = total(R.slice(-h)); return [pct(...a), pct(...b)]; }
  /* what to do next: a new skill, then the weakest skill, then mixed practice */
  function nextStep(lesson) {
    const L = skillsOf(lesson), fresh = L.find((s) => forSkill(s).length < 4), low = L.filter((s) => forSkill(s).length >= 4).map((s) => [skillPct(s), s]).sort((a, b) => a[0] - b[0])[0];
    if (low && low[0] < 60) return { skill: low[1], why: `Your recent score on this skill is ${low[0]}%. Read the key rule again, then try some more questions.` };
    if (fresh) return { skill: fresh, why: forSkill(fresh).length ? "You have made a start on this skill. Do a few more questions." : "You have not tried this skill yet." };
    if (low[0] < 85) return { skill: low[1], why: `This is your lowest recent score here, at ${low[0]}%. A few more questions will help.` };
    return { mixed: true, why: "You are scoring well on every skill here. Mixed practice checks that you can choose the right method." };
  }
  const nextCard = (lesson) => { const n = nextStep(lesson); return `<div class="card next"><h2>What to practise next</h2><p><b>${n.mixed ? "Mixed practice" : SKILLS[n.skill].name}</b><br>${n.why}</p><button class="go navy" data-choose="${n.mixed ? "" : n.skill}" data-lesson="${lesson}">Practise this</button></div>`; };

  /* ---------- results board at the top of My results: every mark so far, without and with a calculator, then the same for each topic ---------- */
  const noCalc = (r) => (SKILLS[r.s].sa || []).some((g) => (typeof g === "string" ? g : g.id) === r.t);
  function board() {
    const R = list("results").filter((r) => SKILLS[r.s]), two = (L) => [L.filter(noCalc), L.filter((r) => !noCalc(r))].map(total), W = ["No calculator", "Calculator"], C = 2 * Math.PI * 40;
    const ring = ([m, o], i) => `<div class="ring"><svg viewBox="0 0 100 100" role="img" aria-label="${W[i]}: ${o ? `${pct(m, o)}%` : "not tried yet"}"><circle cx="50" cy="50" r="40"/>${m ? `<circle class="c${i}" cx="50" cy="50" r="40" stroke-dasharray="${(C * m / o).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 50 50)"/>` : ""}<text x="50" y="${o ? 58 : 54}" class="${o ? (m === o ? "p f" : "p") : "n"}">${o ? `${pct(m, o)}%` : "Not tried"}</text></svg><b>${W[i]}</b><small>${o ? `${fmt(m)} of ${marksTxt(o)}` : "Not tried yet"}</small></div>`;
    const row = ([m, o], i) => `<div class="brow"><span class="track" aria-hidden="true"><i class="c${i}" style="width:${pct(m, o)}%"></i></span><span class="val"><span class="sr">${W[i]}: </span>${o ? `<b>${pct(m, o)}%</b> ${fmt(m)}/${fmt(o)}` : "Not tried yet"}</span></div>`;
    const by = `<p class="keyc" aria-hidden="true"><i class="c0"></i>No calculator <i class="c1"></i>Calculator</p>${COURSE.map((t) => `<div class="btop"><b>${t.n}. ${t.name}</b>${two(R.filter((r) => SKILLS[r.s].topic === t.n)).map(row).join("")}</div>`).join("")}`;
    return `<section class="card board full"><h2>Your results so far</h2><div class="rings">${two(R).map(ring).join("")}</div><div class="by"><h3>By topic</h3>${by}</div></section>`;
  }

  /* the strongest skill, the skill to improve and the skill that has grown most. A skill needs 4 questions, or 8 for growth. Scores are the recent ones shown for each skill */
  function highlights() {
    const L = Object.keys(SKILLS).map((s) => ({ s, p: skillPct(s), n: forSkill(s).length })).filter((x) => x.n >= 4).sort((a, b) => b.p - a.p || b.n - a.n), best = L.length && L[0].p >= 60 ? L[0] : null, w = L[L.length - 1], weak = w && w !== best && w.p < 80 ? w : null;
    const grow = L.map((x) => ({ ...x, g: growth(x.s) })).filter((x) => x.g && x.g[1] - x.g[0] >= 5).sort((a, b) => (b.g[1] - b.g[0]) - (a.g[1] - a.g[0]) || b.n - a.n)[0] || null; return { any: L.length, best, weak, grow };
  }
  /* the words for each one, for the page and for paper */
  function highText() {
    const { any, best, weak, grow } = highlights(), few = "Answer a few more questions on one skill to see this.", recent = (x) => `<b>${x.p}%</b> on your last ${Math.min(15, x.n)} questions`;
    return [["Biggest strength", best, best && recent(best), any ? "Keep practising. A skill shows here once you reach 60%." : few], ["Area to improve", weak, weak && recent(weak), any > 1 ? "Nothing under 80% so far. Try a skill you have not done yet." : any ? "Try some other skills to see this." : few], ["Biggest growth", grow, grow && `Up <b>${grow.g[1] - grow.g[0]} percentage points</b>, from ${grow.g[0]}% to ${grow.g[1]}%`, "Practise a skill more than once to see how much you improve."]];
  }
  const highCards = () => { const IC = ["M10 2.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2L2.5 8l5.2-.7z", "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6", "M2.5 14.5l5-5 3.500 3.500 6.500-7M12.500 6h5v5"]; return `<section class="highs" aria-label="Strength, area to improve and growth">${highText().map(([k, x, line, none], i) => { const id = x && `${SKILLS[x.s].topic}.${SKILLS[x.s].lesson}`, nm = x && S8.plain(SKILLS[x.s].name).replace(/"/g, "&quot;"); return `<div class="card high"><h3><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[i]}"/></svg>${k}</h3>${x ? `<p><b class="nm">${SKILLS[x.s].name}</b><small>Lesson ${id}: ${lessonName(id)}</small></p><p>${line}</p>${i === 1 ? `<button class="go navy" data-choose="${x.s}" data-lesson="${id}" aria-label="Practise ${nm}">Practise this skill</button>` : `<button class="go line" data-see="${x.s}" aria-label="See results for ${nm}">See results</button>`}` : `<p>${none}</p>`}</div>`; }).join("")}</section>`; };
  /* open the list of results at one skill */
  function seeSkill(s) { const L = $(`[data-les="${SKILLS[s].topic}.${SKILLS[s].lesson}"]`), b = L && $(`[data-choose="${s}"].again`, L); if (!b) return; L.parentElement.closest("details").open = true; L.open = true; b.closest(".srow").scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); }

  /* ---------- home ---------- */
  function home() {
    const s = load("set", null);
    page(`<h1 class="page">Choose a topic</h1><p class="lead">Each topic has lessons, and each lesson has key skills.</p>
      ${meDone() ? "" : meCard()}${EXTRA.todo(s)}${EXTRA.searchBox()}<div id="topics">
      ${COURSE.map((t) => { const n = t.lessons.filter((l, i) => LEARN[`${t.n}.${i + 1}`]).length; return `<details class="fold"><summary><span class="badge">${t.n}</span><span>${t.name}${EXTRA.topicNote(t.n)}</span></summary><div class="in">${t.lessons.map((l, i) => { const id = `${t.n}.${i + 1}`; return LEARN[id] ? `<button class="lrow on" data-go="#lesson-${id}"><span class="t">Lesson ${i + 1}: ${l}</span>${EXTRA.lessonNote(id)}</button>` : `<div class="lrow off"><span class="t">Lesson ${i + 1}: ${l}</span><span class="pill">Coming soon</span></div>`; }).join("")}${ALT[t.n] ? `<button class="lrow on" data-go="#alt-${t.n}"><span class="t">${ALT[t.n].name}</span><span class="pill y">Open</span></button>` : `<div class="lrow off"><span class="t">${t.n === 7 ? "Topic review" : `ALT ${t.n} revision`}</span><span class="pill">Coming soon</span></div>`}${EXTRA.challengeRow(t.n)}</div></details>`; }).join("")}</div>
      <h2 class="sec">End of year exam<small>Revision for Topics 1 to 6 together.</small></h2><button class="tile dark" style="width:100%" data-go="#exam"><b>Practice end of year exam</b><span class="d">A full practice exam, mixed revision and links to each topic.</span></button>
      ${IN_FRAME || FILE ? `<button class="lrow on" data-go="#teacher" style="margin-top:14px"><span class="t">Teacher page<br><small>Students will not see this button once the site is online.</small></span><span class="pill y">Open</span></button>` : ""}
      <h2 class="sec">See how you are going</h2><div class="grid"><button class="tile" data-go="#map"><b>Skills map</b><span class="d">Every skill on one page, coloured by how well you are going.</span></button><button class="tile" data-go="#revision"><b>Revision sheet</b><span class="d">Choose skills, add your own notes, then print your sheet.</span></button></div>
      <footer>Your name and scores are saved in this browser only. Your teacher sees homework marks only when you hand them in.${IN_FRAME ? `<br><button class="txtb" data-go="#teacher">Teachers: open the teacher page</button>` : ""}</footer>`);
    EXTRA.wireHome();
  }

  /* ---------- lesson ---------- */
  const videoHTML = (skill) => (window.VIDEOS ? VIDEOS.list : []).filter((x) => x.skill === skill && /^[\w-]{11}$/.test(x.id) && (x.approved || VIDEOS.showPending)).map((x) => {
    const url = `https://www.youtube.com/watch?v=${x.id}`, note = x.approved ? "" : `<b>Waiting for teacher approval.</b> `;
    return `<div class="vid">${IN_FRAME || FILE ? `<a class="play" href="${url}" target="_blank" rel="noopener"><span><b>${esc(x.title)}</b><small>Press to watch on YouTube.</small></span></a><p>${note}Once the site is online, the video plays here on the page.</p>` : `<button class="play" data-video="${x.id}" data-title="${esc(x.title)}"><span><b>${esc(x.title)}</b><small>Press to play. This loads the video from YouTube.</small></span></button><p>${note}Video not working? <a href="${url}" target="_blank" rel="noopener">Watch on YouTube</a>.</p>`}</div>`;
  }).join("");
  /* one row for each skill: open it for the rule, worked example and video, or press Practise */
  /* the rule, worked example and video for one skill */
  const learnHTML = (s, id) => { const k = LEARN[id].know.find((x) => x.skill === s); return `<p class="does">${SKILLS[s].does}</p>${k ? `<div class="rule"><h3>Key rule</h3>${k.rule.map((r) => `<p>${r}</p>`).join("")}${k.fig ? k.fig() : ""}</div>
      <div class="eg"><h3>Worked example</h3><p>${k.eg.q}</p>${k.eg.fig ? k.eg.fig() : ""}${k.eg.s.map(([w, m]) => `<div class="stepr"><span class="w">${w}</span><span class="m">${S8.steps(m)}</span></div>`).join("")}</div>` : ""}
      ${videoHTML(s)}`; };
  function skillRow(s, id) {
    const S = SKILLS[s], p = skillPct(s);
    return `<div class="skill"><details class="fold" id="learn-${s}"><summary><span class="badge">${S.n}</span><span class="nm">${S.name}<small>${S.enrich ? `<span class="pill n">Enrichment</span> ` : ""}${p === null ? "Not tried yet" : `<span class="pill g">Recent score: ${p}%</span>`}</small></span></summary><div class="in">
      ${learnHTML(s, id)}<button class="go" data-choose="${s}" data-lesson="${id}">Practise this skill</button></div></details><button class="prac" data-choose="${s}" data-lesson="${id}" aria-label="Practise ${S.name.replace(/<[^>]+>/g, "").replace(/"/g, "&quot;")}">Practise</button></div>`;
  }
  const tile = (s, id) => { const S = SKILLS[s], p = skillPct(s); return `<button class="tile" data-choose="${s}" data-lesson="${id}"><span><span class="pill y">${altOf(id) ? `Lesson ${S.lesson}, skill ${S.n}` : `Skill ${S.n}`}</span>${S.enrich ? ` <span class="pill n">Enrichment</span>` : ""}</span><b>${S.name}</b><span class="d">${S.does}</span><span class="f">${p === null ? `<span class="pill">Not tried yet</span>` : `<span class="pill g">Recent score: ${p}%</span>`}</span></button>`; };
  function lesson(id) {
    const L = LEARN[id]; if (!L) return home(); const [t, l] = id.split(".");
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">Lesson ${l}: ${lessonName(id)}</h1><p class="lead">Topic ${t}: ${COURSE[t - 1].name}</p>
      <h2 class="sec" id="p-skills">Key skills<small>Open a skill for its key rule${L.skills.some(videoHTML) ? ", worked example and video" : " and worked example"}.</small></h2><button class="txtb" data-go="#catchup-${id}" style="margin:0 0 8px">Were you away? Catch up one skill at a time</button>
      ${L.skills.map((s) => skillRow(s, id)).join("")}
      <h2 class="sec" id="p-mixed">Mixed practice<small>${L.skills.length === 2 ? "Both" : `All ${L.skills.length}`} skills together. You choose the method.</small></h2>
      <button class="tile dark" style="width:100%" data-choose="" data-lesson="${id}"><b>Mixed practice for Lesson ${l}</b><span class="d">${t === "7" ? `If you choose "A mix", no calculator questions come first, then calculator questions.` : `Set out like an ALT if you choose "A mix": no calculator first, then calculator.`}</span></button>${L.review ? `<button class="tile" style="width:100%;margin-top:12px" data-choose="" data-lesson="${id}" data-review="1"><b>Review of Lessons ${L.review[0].split(".")[1]} to ${L.review[L.review.length - 1].split(".")[1]}</b><span class="d">Mixed questions from every skill in those lessons.</span></button>` : ""}${EXTRA.mistakeTile(id)}<div class="acts" style="margin-top:12px"><button class="go line" data-sheet="${id}">Print a worksheet</button></div>
      <h2 class="sec">Your progress</h2>${nextCard(id)}${EXTRA.nextLesson(id)}`);
  }

  /* ---------- choose a set ---------- */
  const COUNTS = { sa: [5, 10, 20], mc: [5, 10, 20], er: [1, 2, 4], mix: [5, 10, 20] };
  const build = (skills, mode, n, exam, hard) => { if (exam && mode === "mix") { const er = Math.round(n * 0.4), seen = new Set(); return [...makeSet(skills, "mc", n - er, seen, hard), ...makeSet(skills, "er", er, seen, hard)]; } if (mode !== "mix") return makeSet(skills, mode, n, new Set(), hard); const er = Math.max(1, Math.round(n / 10)), sa = Math.ceil((n - er) / 2), seen = new Set(); return [...makeSet(skills, "sa", sa, seen, hard), ...makeSet(skills, "mc", n - er - sa, seen, hard), ...makeSet(skills, "er", er, seen, hard)]; };
  function chooser(lessonId, skill, print, custom) {
    const from = document.activeElement, exam = lessonId === "exam"; let mode = exam ? "mix" : "sa", k = 1, hard = false; const name = custom ? custom.title : skill ? SKILLS[skill].name : `Mixed practice: ${nameOf(lessonId)}`, skills = custom ? custom.skills : skill ? [skill] : skillsOf(lessonId);
    const close = () => { over.innerHTML = ""; document.removeEventListener("keydown", key); if (from && from.isConnected) from.focus(); };
    const key = (e) => { if (e.key === "Escape") close(); };
    /* the harder choice is on when at least one skill has harder questions of this type */
    const canHard = () => { const S = print && skill ? [skill] : print ? skillsOf(lessonId) : skills; return (mode === "mix" ? S8.MODES : [mode]).some((m) => S.some((s) => S8.harder(s, m).length)); };
    const draw = (focus) => {
      const can = canHard(), on = hard && can; over.innerHTML = `<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="Choose your questions"><h2>${print ? "Print a worksheet" : name}</h2>
        ${print ? `<div class="lbl">Skill</div><div class="modes"><select id="pskill" class="go line"><option value="">All skills</option>${skillsOf(lessonId).map((s) => `<option value="${s}" ${s === skill ? "selected" : ""}>${SKILLS[s].name}</option>`).join("")}</select></div>` : ""}
        <div class="lbl">Type of question</div><div class="modes">${[["sa", "Short answer", "No calculator"], ["mc", "Multiple choice", "Calculator allowed"], ["er", "Extended response", "Calculator allowed"], ["mix", "A mix", exam ? "Multiple choice, then extended response" : "No calculator first, then calculator"]].filter(([m]) => !(exam && m === "sa")).map(([m, a, b]) => `<button class="mode" data-m="${m}" aria-pressed="${m === mode}"><b>${a}</b><span>${b}</span></button>`).join("")}</div>
        <div class="lbl">Number of questions</div><div class="seg">${COUNTS[mode].map((n, i) => `<button data-n="${i}" aria-pressed="${i === k}">${n}</button>`).join("")}</div>
        <div class="lbl">Level</div><div class="seg"><button data-h="" aria-pressed="${!on}">All questions</button><button data-h="1" aria-pressed="${on}" ${can ? "" : "disabled"}>Harder questions</button></div><p class="hnote" style="margin:6px 0 0">${can ? "Harder questions leaves out the easiest ones." : "This skill has no harder questions of this type."}</p>
        <div class="acts"><button class="go line" data-x>Cancel</button><button class="go" data-start>${print ? "Print" : "Start"}</button></div>${print ? "" : `<button class="go line pset" data-print>Print this set</button>`}<p class="pnote">${print ? "Prints" : "Printing gives"} new questions each time, with worked solutions on separate pages at the end.</p></div></div>`;
      const f = $(focus || "[data-start]", over); if (f) f.focus();
    };
    over.onclick = (e) => {
      const b = e.target.closest("button"); if (e.target.classList.contains("shade") || (b && "x" in b.dataset)) return close(); if (!b) return;
      if (b.dataset.m) { mode = b.dataset.m; draw(`[data-m=${mode}]`); } else if (b.dataset.n) { k = +b.dataset.n; draw(`[data-n="${k}"]`); } else if (b.dataset.h !== undefined) { hard = !!b.dataset.h; draw(`[data-h="${b.dataset.h}"]`); } else if ("start" in b.dataset || "print" in b.dataset) { const top = hard && canHard(); const n = COUNTS[mode][k]; if (print) { skill = $("#pskill", over).value; const S = skill ? [skill] : skillsOf(lessonId); close(); return printSet(lessonId, skill ? SKILLS[skill].name : "Mixed practice", build(S, mode, n, exam, top)); } if ("print" in b.dataset) { close(); return printSet(lessonId, custom || skill ? name : "Mixed practice", build(skills, mode, n, exam, top)); } close(); begin({ lesson: lessonId, skills, title: name }, build(skills, mode, n, exam, top)); }
    };
    over.onchange = (e) => { if (e.target.id === "pskill") { skill = e.target.value; draw("#pskill"); } };
    document.addEventListener("keydown", key); draw();
  }
  function begin(info, qs) { const s = Object.assign({}, info, { items: qs.map((q) => [q.skill, q.type, q.seed]), ans: qs.map(() => []), res: qs.map(() => null), i: 0, done: false }); if (s.exam) { s.uid = Date.now(); keepAlt(s); } save("set", s); go("#quiz"); }

  /* ---------- practice ALTs and the practice exam that are not finished. There is a place for each one, so other practice does not replace it.
     One stays here until every mark is given. s.seen is the last time that it was open, so the clock stops while a student is away ---------- */
  const altAll = () => { const x = load("alts", {}); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; };
  const altOpen = (id) => { const s = altAll()[id]; return s && Array.isArray(s.items) && altOf(id) ? s : null; };
  function keepAlt(s) { if (!s.exam || s.sub) return; const A = altAll(), old = A[s.lesson]; if (s.done && s.res.every(scored)) { if (!old || old.uid !== s.uid) return; delete A[s.lesson]; } else if (s.done && old && old.uid !== s.uid) return; else A[s.lesson] = s; save("alts", A); }
  const altName = (id) => (id === "exam" ? "practice exam" : `practice ALT ${id.slice(4)}`);
  function altWhere(s) {
    if (s.done) return "Finished, but your written answers still need marks."; if (s.wait) return "Part A is finished. Part B is next."; if (s.reading) return "You are in reading time.";
    const A = altOf(s.lesson), inPartA = s.i < s.split, n = inPartA ? s.split : s.items.length, left = Math.ceil((inPartA ? A.sa.minutes : A.minutes) - ((s.seen || Date.now()) - s.start) / 60000); return `${s.split ? `Part ${inPartA ? "A" : "B"}, q` : "Q"}uestion ${s.i + 1} of ${n}. ${left > 0 ? `${left} minute${left === 1 ? "" : "s"} left.` : "The time is up, but you can still finish."}`;
  }
  const altCard = (id) => { const s = altOpen(id); return s ? `<div class="card next altgo"><h2>Your ${altName(id)} is saved</h2><p>${altWhere(s)}${s.done ? "" : " The clock stops while you are away."}</p><button class="go navy" data-altgo="${id}">${s.done ? "Mark my answers" : "Keep going"}</button></div>` : ""; };
  function altGo(id) { const s = altOpen(id); if (!s) return go("#home"); save("set", s); go("#quiz"); }
  /* starting again would replace the saved one, so ask first */
  function altAsk(id, extra) {
    const s = altOpen(id), from = document.activeElement, close = () => { over.innerHTML = ""; document.removeEventListener("keydown", key); if (from && from.isConnected) from.focus(); }, key = (e) => { if (e.key === "Escape") close(); };
    over.innerHTML = `<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="You have a saved ${altName(id)}"><h2>You have a saved ${altName(id)}</h2><p>${altWhere(s)}</p><p>If you start a new one, the saved one is deleted.</p><div class="acts wrapx"><button class="go line" data-new>Start a new one</button><button class="go" data-keep>${s.done ? "Mark my answers" : "Keep going"}</button></div></div></div>`; $("[data-keep]", over).focus(); document.addEventListener("keydown", key);
    over.onclick = (e) => { if (e.target.classList.contains("shade")) return close(); if (e.target.closest("[data-new]")) { close(); beginExam(id, extra, true); } else if (e.target.closest("[data-keep]")) { close(); if (extra && extra.plan) { const A = altAll(); A[id].plan = extra.plan; save("alts", A); } altGo(id); } };
  }

  /* ---------- the quiz ---------- */
  let set = null, Q = [];
  function quiz() {
    set = load("set", null); if (set && set.exam && !set.sub && set.uid) { const a = altOpen(set.lesson); if (a && a.uid === set.uid) set = a; } try { Q = set.items.map((x) => make(...x)); } catch (e) { Q = []; } if (!set || !Q.length || Q.some((q) => !q)) return go("#home"); if (set.done) return results(); if (set.exam && set.wait) return gate(); if (set.exam && set.seen) { const gap = Math.max(0, Date.now() - set.seen); set.start += gap; if (set.reading) set.reading += gap; set.seen = Date.now(); } showQ();
  }
  const store = () => { save("set", set); keepHw(); keepAlt(set); }, scored = (r) => r && r.every((x) => x.m !== null), sumM = (r) => r.reduce((a, x) => a + (x.m || 0), 0);
  const KEYPAD = { pm: ["±", "√", "/"], ex: ["√"], surd: ["√", "/", "(", ")", "+", "\u2212"], alg: ["^", "/", "(", ")", "\u2212"], pf: ["^", "×"], sci: ["×10^", "\u2212"] }, KEYNAME = { "±": "plus or minus", "√": "square root", "/": "fraction bar", "^": "exponent", "(": "open bracket", ")": "close bracket", "+": "plus", "\u2212": "minus", "×": "times", "×10^": "times 10 to the power of" };
  /* show a typed answer set out as maths, so students can check what they have typed */
  function seen(a, p) {
    const kind = p.kind, own = S8.KINDS[kind]; if (own) { const h = own.seen(p, a); return h ? `Reads as <b>${h}</b>` : ""; }
    let s = String(a || "").trim(); const rel = kind === "rr" || kind === "rule"; if (!(rel ? /[\^√/]|[a-z]_?(0|n|\(n)/i : /[\^√/]/).test(s)) return "";
    if (rel) s = s.replace(/[{}]/g, "").replace(/([a-z])_?\(?n ?\+ ?1\)?(?= ?=)/gi, "$1\ue003").replace(/([a-z])_?n(?![a-z])/gi, "$1\ue002").replace(/([a-z])_?0(?= ?=)/gi, "$1\ue001"); let h = esc(s).replace(/-/g, "\u2212").replace(/\*/g, "×").replace(/([a-z])(?![a-z])/gi, (z, c) => (c === "x" && /\dx\s*\d/.test(s) ? "×" : S8.v(c)));
    h = h.replace(/\^\(([^()]*)\)?/g, "<sup>$1</sup>").replace(/\^(\u2212?\d*)/g, "<sup>$1</sup>").replace(/√\((\d+)\)|√(\d+)/g, (z, m, n) => S8.root2(m || n)); let d = 0, cut = -1, tag = false, many = 0;
    for (let i = 0; i < h.length; i++) { const c = h[i]; if (c === "<") { tag = true; if (h.startsWith("<sup", i)) d++; if (h.startsWith("</sup", i)) d--; } if (!tag) { if (c === "(") d++; if (c === ")") d--; if (c === "/" && !d) { many++; cut = i; } } if (c === ">") tag = false; }
    const bare = (x) => (/^\([^()]*\)$/.test(x.trim()) ? x.trim().slice(1, -1) : x); if (many === 1 && !rel && !/ [+\u2212] /.test(h.replace(/\([^()]*\)/g, ""))) h = S8.frac(bare(h.slice(0, cut)), bare(h.slice(cut + 1)) || "&nbsp;"); return `Reads as <b>${h.replace(/\ue001/g, "<sub>0</sub>").replace(/\ue002/g, "<sub>n</sub>").replace(/\ue003/g, "<sub>n+1</sub>")}</b>`;
  }
  const padOf = (p) => (S8.KINDS[p.kind] ? S8.KINDS[p.kind].keys(p) : p.full ? ["\u2212", "/"] : p.kind === "num" ? (p.unit ? null : ["\u2212"]) /* the number pad on an iPhone has no minus sign */ : p.kind === "rr" ? [p.L + "0 = ", ", ", p.L + "n+1 = ", p.L + "n", "\u2212", "×"] : p.kind === "rule" ? ["^", "/", "×", "\u2212", ...(p.root ? ["√"] : []), "(", ")"] : KEYPAD[p.kind]), keyFace = (c) => ({ "^": "x<sup>□</sup>", "×10^": "× 10<sup>□</sup>" }[c] || c.replace(/^([A-Z])(0|n\+1|n)/, "$1<sub>$2</sub>"));
  function partHTML(q, p, k, a, r) {
    const dis = r ? "disabled" : ""; let h = "";
    if (p.kind === "mc" || p.kind === "sel") h = `<div class="${p.kind === "mc" ? "opts" : "chips"}" role="group">${p.opts.map((o, i) => { const t = p.kind === "mc" ? o.t : o, cls = r ? (i === p.c ? "right" : i === a ? "wrong" : "") : i === a ? "sel" : ""; return `<button class="opt ${cls}" ${dis} aria-pressed="${i === a}" data-p="${k}" data-o="${i}">${p.kind === "mc" ? `<span class="L">${ABC[i]}</span>` : ""}<span>${t}</span>${r && i === p.c ? `<span class="tag">Correct</span>` : r && i === a ? `<span class="tag">Your answer</span>` : ""}</button>`; }).join("")}</div>`;
    else if (p.kind === "draw") h = drawHTML(p, k, a, r);
    else if (p.kind === "fill") h = S8.fill.html(p, a, k, r);
    else if (p.kind === "txt") h = `<textarea data-p="${k}" ${dis} aria-label="Your answer${p.label ? " to part " + p.label : ""}" placeholder="Type your answer here, or write it in your book.">${esc(a || "")}</textarea>`;
    else {
      const cls = r ? (r[k].m === p.marks ? "right" : r[k].m ? "part" : "wrong") : ""; h = `<div class="box ${cls}">${p.kind === "pm" ? `<span class="u">${S8.v(p.x || "x")} =</span>` : p.pre ? `<span class="u">${p.pre}</span>` : ""}<input data-p="${k}" ${dis} value="${esc(a || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" ${p.kind === "num" && !p.full ? 'inputmode="decimal"' : ""} aria-label="Your answer${p.label ? " to part " + p.label : ""}">${p.unit ? `<span class="u">${p.unit}</span>` : ""}</div>`;
      const pad = padOf(p);
      if (!r && pad) h += `<div class="keys" aria-label="Symbols">${pad.map((c) => `<button data-key="${c}" data-for="${k}" aria-label="${KEYNAME[c] || c}">${keyFace(c)}</button>`).join("")}</div>${p.kind === "ex" || p.kind === "pm" ? "" : `<p class="seen" id="see${k}">${seen(a, p)}</p>`}`;
    }
    if (r) h += afterHTML(q, p, k, r[k], a);
    return `<div class="part ${q.parts.length === 1 ? "solo" : ""}">${p.label || p.prompt ? `<div class="pp">${p.label ? `<b>${p.label}</b>` : ""}<span class="x">${p.prompt}</span>${q.parts.length > 1 ? `<span class="mk">${marksTxt(p.marks)}</span>` : ""}</div>` : ""}${ask(q, p)}${h}<div class="warn" id="w${k}" hidden></div>${r || !set || set.exam ? "" : EXTRA.hintBox(q, k)}</div>`;
  }
  /* the form that the answer must be in, when the question does not say it */
  const ansOf = (p) => p.right + (p.alt ? " or " + p.alt : "");
  const ask = (q, p) => { const f = p.kind === "draw" ? S8.sketch.hint(p) : S8.form(q, p); return f ? `<p class="ask">${f}</p>` : ""; };
  /* ---------- graphs drawn on the screen ---------- */
  let pen = {}; const penOf = (k) => { if (pen.i !== set.i || pen.id !== set.items[set.i].join()) pen = { i: set.i, id: set.items[set.i].join() }; return (pen[k] = pen[k] || { past: [] }); };
  function drawHTML(p, k, a, r) {
    const z = r ? {} : penOf(k); if (r) return `<div class="draw">${S8.sketch.svg(p, a, { show: 1 })}${r[k].m === p.marks || r[k].none ? "" : `<p class="lead">The correct graph is drawn in green.</p>`}</div>`;
    const btn = (d, t, n) => `<button data-pen="${d}" data-for="${k}" aria-label="${n}">${t}</button>`;
    return `<div class="draw" data-draw="${k}">${S8.sketch.svg(p, a, { live: 1, sel: z.sel })}<p class="seen" id="say${k}" aria-live="polite">${S8.sketch.words(p, a)}</p><div class="keys">${p.mode === "bars" ? "" : btn("left", "←", "Move the chosen point left") + btn("right", "→", "Move the chosen point right")}${p.mode === "box" ? "" : btn("up", "↑", "Move up one step") + btn("down", "↓", "Move down one step")}${p.mode === "box" ? `<button data-pen="out" data-for="${k}" aria-pressed="${!!z.out}">Outlier</button>` : ""}${btn("undo", "Undo", "Undo")}${btn("clear", "Clear", "Clear the graph")}</div></div>`;
  }
  /* save a drawing and show it */
  function setDraw(k, a, keepPast) {
    const p = Q[set.i].parts[k], z = penOf(k), old = set.ans[set.i][k] || ""; if (a !== old) { if (!keepPast) z.past.push(old); set.ans[set.i][k] = a; store(); }
    const b = $(`[data-draw="${k}"]`); $(".dl", b).innerHTML = S8.sketch.layer(p, a, z.sel); $("#say" + k).textContent = S8.sketch.words(p, a); $("#w" + k).hidden = true;
  }
  const at = (e) => { if (set && set.reading) return null; const x = e.target.closest ? e.target.closest("svg.live") : null; if (!x || !set) return null; const c = x.getBoundingClientRect(), v = x.viewBox.baseVal, k = +x.closest("[data-draw]").dataset.draw, t = e.touches ? e.touches[0] : e; return { k, p: Q[set.i].parts[k], x, q: { x: (t.clientX - c.left) * v.width / c.width, y: (t.clientY - c.top) * v.height / c.height } }; };
  let drag = null; const grab = (z) => { const n = penOf(z.k), d = S8.sketch.down(z.p, set.ans[set.i][z.k] || "", z.q, n.out); return d && !d.fresh && d.sel !== undefined && z.p.mode !== "bars" ? d : null; };
  /* a finger on a point moves the point. A finger anywhere else can still scroll the page, and a tap adds a point */
  app.addEventListener("touchstart", (e) => { const z = at(e); if (z && grab(z)) e.preventDefault(); }, { passive: false });
  app.addEventListener("pointerdown", (e) => { const z = at(e); if (!z) return; const d = grab(z); drag = { k: z.k, id: e.pointerId, x: e.clientX, y: e.clientY, sel: d ? d.sel : undefined, was: set.ans[set.i][z.k] || "" }; if (d && z.x.setPointerCapture) z.x.setPointerCapture(e.pointerId); });
  app.addEventListener("pointermove", (e) => { if (!drag || drag.sel === undefined || drag.id !== e.pointerId || (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5)) return; const z = at(e); drag.on = true; penOf(drag.k).sel = drag.sel; if (z && z.k === drag.k) setDraw(z.k, S8.sketch.move(z.p, set.ans[set.i][z.k], drag.sel, z.q), true); });
  app.addEventListener("pointerup", (e) => {
    const g = drag; drag = null; if (!g || g.id !== e.pointerId) return; const z = at(e), n = penOf(g.k); if (g.on) { if (set.ans[set.i][g.k] !== g.was) n.past.push(g.was); return; }
    if (!z || z.k !== g.k || Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12) return; const d = S8.sketch.down(z.p, set.ans[set.i][z.k] || "", z.q, n.out, true); if (!d) return; n.sel = d.sel; setDraw(z.k, d.a); if (d.msg) { const w = $("#w" + z.k); w.textContent = d.msg; w.hidden = false; }
  });
  app.addEventListener("pointercancel", () => { drag = null; });
  function penKey(d, k) {
    const p = Q[set.i].parts[k], z = penOf(k), a = set.ans[set.i][k] || ""; if (d === "out") { z.out = !z.out; $(`[data-pen="out"][data-for="${k}"]`).setAttribute("aria-pressed", z.out); return; }
    if (d === "undo") { if (z.past.length) { const b = z.past.pop(); z.sel = undefined; setDraw(k, b, true); } else if (a) { z.sel = undefined; setDraw(k, S8.sketch.last(p, a), true); } return; } if (d === "clear") { z.sel = undefined; return setDraw(k, ""); }
    if (z.sel === undefined || !a) { const w = $("#w" + k); w.textContent = p.mode === "bars" ? "Tap a column first. Then use the arrows to change its height." : "Tap a point first. Then use the arrows to move it."; w.hidden = false; return; }
    setDraw(k, S8.sketch.nudge(p, a, z.sel, d === "left" ? -1 : d === "right" ? 1 : 0, d === "up" ? 1 : d === "down" ? -1 : 0));
  }
  const outOf = (m, of) => `${m} out of ${marksTxt(of)}`;
  /* the total for a question, then a similar question to practise if any marks were lost */
  const simNote = (i) => { const d = (set.redone || {})[i]; return d ? `<small class="${d === "right" ? "ok" : ""}">${d === "right" ? "✓ You got full marks on a similar question." : "You have tried a similar question, but did not get full marks yet."}</small>` : ""; };
  function totalHTML(q, i) {
    const r = set.res[i]; if (!scored(r)) return ""; const m = sumM(r), full = m === q.marks;
    return `${q.parts.length > 1 || q.parts[0].kind === "txt" ? `<div class="tot" role="status"><span>${q.parts.length > 1 ? "Total for this question" : "Your marks"}</span><b>${outOf(m, q.marks)}</b></div>` : ""}${full ? "" : `<div class="simbox"><b>Practise this kind of question</b><p>Read the worked solution, then try one with new numbers.${set.sub ? "" : " Your score for this set stays the same."}</p>${simNote(i)}<button class="go line" data-sim="${i}">${set.sub || (set.redone || {})[i] ? "Practise another similar question" : "Practise a similar question"}</button></div>`}`;
  }
  const solHTML = (p) => `<div class="sol"><b class="h">${p.kind === "txt" ? "Example of a full answer" : "Worked solution"}</b>${p.kind === "txt" ? S8.lines([p.model]) : (p.kind === "fill" ? S8.fill.show(p, true) : "") + S8.lines(p.sol)}</div>`;
  /* a tick-list for a written answer: what earns each mark, from js/ticks.js. r.tk keeps the ticks */
  function selfHTML(q, p, k, r) {
    const C = S8.ticks(q, k), at = `data-p="${k}" data-q="${Q.indexOf(q)}"`, btn = (v, t) => `<button data-self="${v}" ${at} aria-pressed="${r.m === v}">${t}</button>`;
    if (!C) return `<div class="self"><b>Compare your answer. How many marks do you give yourself?</b><div class="seg">${Array.from({ length: p.marks + 1 }, (x, i) => btn(i, i)).join("")}</div></div>`;
    const all = S8.tickAll(C), on = r.tk || (r.m === p.marks ? all : []);
    return `<div class="self tk"><b>Tick what your answer has. Your words can be different.</b>${C.map((s, i) => `<div class="tkm"><p>${C.length > 1 ? `Mark ${i + 1}` : "For 1 mark"}${s.t.length > 1 ? `: you need ${s.t.length === 2 ? "both" : `all ${s.t.length}`}` : ""}</p>${s.t.map((t, j) => `<label class="tick"><input type="checkbox" data-tk="${i}-${j}" ${at} ${on.includes(`${i}-${j}`) ? "checked" : ""}><span class="pl">${t}</span></label>`).join("")}</div>`).join("")}<div class="seg">${btn(0, "None of these")}${btn(p.marks, all.length > 1 ? "All of these" : "My answer has this")}</div>${r.m === null ? "" : `<p class="tks" role="status">Your mark: ${outOf(r.m, p.marks)}</p>`}</div>`;
  }
  function afterHTML(q, p, k, r, a) {
    if (p.kind === "txt") return solHTML(p) + selfHTML(q, p, k, r);
    const msg = r.follow ? `Your answer follows correctly from your answer to part ${r.follow.join(" and ")}, so you get the marks. The answer is ${ansOf(p)}.` : r.m === p.marks ? "" : `${r.msg ? r.msg + " " : ""}${p.kind === "fill" ? "The completed " + (p.rows ? "table" : "diagram") + " is below." : p.kind === "draw" ? (p.mode === "bars" ? "The columns should have " : "The answer is ") + p.right + "." : `The answer is ${p.kind === "mc" ? ABC[p.c] : ansOf(p)}.`}`;
    return `<div class="fb ${r.m === p.marks ? "g" : r.m ? "y" : "b"}"><div class="fbh"><span>${r.m === p.marks ? "Correct" : r.m ? "Partly correct" : r.none ? "No answer given" : "Not correct"}</span><span>${outOf(r.m, p.marks)}</span></div>${msg ? `<small>${msg}</small>` : ""}</div>${solHTML(p)}`;
  }
  function showQ(stay) {
    const i = set.i, q = Q[i], r = set.res[i], n = Q.length, y = window.scrollY, all = scored(r), last = i === n - 1;
    app.innerHTML = keep(`<div class="qbar"><div class="wrap"><div class="m"><b>${set.sub && n === 1 ? "Similar question" : `${set.sub ? "Similar question" : "Question"} ${i + 1} of ${n}`}</b><span${set.exam ? ` id="clock" role="timer"` : ""}>${set.title}</span></div><button class="hbtn" data-go="${backTo()}">Save and exit</button></div></div><div class="prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${100 * (i + (r ? 1 : 0)) / n}%"></i></div>
      <main class="wrap"><div class="qcard"><div class="qhead"><span class="pill ${q.mode === "sa" ? "y" : "n"}">${CALC(q.mode)}</span><span class="mk">${marksTxt(q.marks)}</span>${set.exam ? flagBtn() : ""}</div>${set.reading ? `<div class="readt" role="status"><b>Reading time</b><p>Read the questions and flag any that you want to come back to. You cannot answer yet.</p><button class="go navy" id="write">Start writing now</button></div>` : ""}<div class="stem">${q.stim}</div>${q.fig}${set.reading ? "<div inert class='locked'>" : ""}${q.parts.map((p, k) => partHTML(q, p, k, set.ans[i][k], r)).join("")}${set.reading ? "</div>" : ""}${set.exam ? "" : totalHTML(q, i)}
      <div class="acts wrapx">${set.exam ? `<button class="go line" id="prev" ${i === 0 || i === set.split ? "disabled" : ""}>Previous</button><button class="go" id="enext" ${set.reading && last ? "disabled" : ""}>${i === set.split - 1 ? "Finish Part A" : last ? `Finish the practice ${paper()}` : "Next question"}</button>` : r ? `<button class="go" id="next" ${all ? "" : "disabled"}>${last ? (set.sub ? (set.sub.root.done ? "Back to my results" : `Back to question ${set.sub.root.i + 1}`) : "See my results") : "Next question"}</button>` : `<button class="go line" id="show">Show solution</button><button class="go" id="check">Check answer</button>`}</div>${r && !all ? `<p class="lead" style="margin:10px 0 0">Mark your written answer, then go on.</p>` : ""}${set.exam ? "" : EXTRA.reportLink(i)}</div>${set.exam ? `<div id="enav">${examNav()}</div>` : ""}</main>`); if (set.exam) tick(); titled(`${set.title}, question ${i + 1}`);
    if (stay) window.scrollTo(0, y); else { top(); }
  }
  /* flags: questions in a practice ALT or exam to come back to */
  const flagged = (i) => !!(set.flags && set.flags[i]);
  const flagBtn = () => `<button class="flagb" id="flag" aria-pressed="${flagged(set.i)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 15V2h9l-2 3.500 2 3.500H3"/></svg>${flagged(set.i) ? "Flagged" : "Flag"}</button>`;
  function flag() { set.flags = set.flags || {}; if (flagged(set.i)) delete set.flags[set.i]; else set.flags[set.i] = 1; store(); $("#flag").outerHTML = flagBtn(); $("#enav").innerHTML = examNav(); $("#flag").focus({ preventScroll: true }); }
  function startWriting() { if (!set || !set.reading) return; set.reading = 0; set.start = set.seen = Date.now(); store(); showQ(); }
  const backTo = () => { if (set.home || (set.sub && set.sub.root.home)) return "#home"; const cu = set.catch || (set.sub && set.sub.root.catch); if (cu) return "#catchup-" + cu; const h = set.hw || (set.sub && set.sub.root.hw); return h ? h.hash : hashOf(set.lesson); };
  const answered = (a) => a !== undefined && String(a).trim() !== "";
  function check(force) {
    const i = set.i, q = Q[i], A = set.ans[i]; if (set.res[i]) return; let bad = false;
    q.parts.forEach((p, k) => { const w = $("#w" + k), m = force ? "" : unreadable(p, A[k]); w.textContent = m; w.hidden = !m; if (m) bad = true; }); if (bad) return;
    if (!force) { const miss = q.parts.map((p, k) => (p.kind !== "txt" && !answered(A[k]) ? k : -1)).filter((k) => k >= 0); if (miss.length) { const w = $("#w" + miss[0]); w.textContent = "Answer this part first. If you are stuck, press Show solution."; w.hidden = false; w.scrollIntoView({ block: "center" }); return; } }
    set.res[i] = markAll(q, A); if (scored(set.res[i])) log(i); store(); showQ(true); const n = $(".fb, .self"); if (n) n.scrollIntoView({ block: "nearest" });
  }
  function log(i) { const q = Q[i], R = list("results").filter((r) => !(r.set === set.id0 && r.k === i && set.id0)); if (!set.id0) set.id0 = Date.now(); const L = R.filter((r) => !(r.set === set.id0 && r.k === i)); L.push({ d: Date.now(), s: q.skill, t: q.type, m: sumM(set.res[i]), of: q.marks, set: set.id0, k: i, ...(EXTRA.helped(set, i) ? { h: 1 } : {}) }); save("results", L.slice(-3000)); }

  function results() {
    const by = {}; let m = 0, o = 0; Q.forEach((q, i) => { const x = sumM(set.res[i] || []); m += x; o += q.marks; const b = by[q.skill] = by[q.skill] || [0, 0]; b[0] += x; b[1] += q.marks; }); const ex = set.lesson === "exam" && !set.hw && !set.home; const lost = Q.map((q, i) => i).filter((i) => scored(set.res[i]) && sumM(set.res[i]) < Q[i].marks);
    const todo = Q.map((q, i) => i).filter((i) => !scored(set.res[i])); page(`<div class="score"><div class="big">${m} out of ${o}</div><p>${todo.length ? `So far, on ${set.title}` : `${pct(m, o)}% on ${set.title}`}</p></div><div class="acts wrapx prow"><button class="go line" data-work="mine">Print my answers and marks</button><button class="go line" data-work="blank">Print a blank copy</button></div>${HAND.card(set, todo.length)}${set.exam ? examSum() : ""}${EXTRA.afterSet(set)}${todo.length ? `<div class="card next" style="margin-top:12px"><h2>Mark your written answers</h2><p>${todo.length === 1 ? `Question ${todo[0] + 1} has` : `Questions ${todo.map((i) => i + 1).join(", ").replace(/, (\d+)$/, " and $1")} have`} a written part. Open ${todo.length === 1 ? "it" : "each one"} below, then tick what your answer has.</p></div>` : ""}
      ${ex ? topicScores() : Object.keys(by).length > 1 ? `<h2 class="sec">Your score for each skill</h2><div class="card">${Object.entries(by).sort((a, b) => SKILLS[a[0]].lesson - SKILLS[b[0]].lesson || SKILLS[a[0]].n - SKILLS[b[0]].n).map(([s, b]) => `<div class="srow"><div class="h"><b>${SKILLS[s].name}</b><span>${b[0]} out of ${b[1]}</span></div><div class="bar"><i style="width:${pct(...b)}%"></i></div></div>`).join("")}</div>` : ""}
      ${lost.length ? `<h2 class="sec">Practise similar questions<small>You did not get full marks on ${lost.length === 1 ? "this question" : `these ${lost.length} questions`}. Try new ones of the same kind. Your score for this set stays the same.</small></h2><div class="card">${lost.map((i) => `<div class="simrow"><div><b>Question ${i + 1}: ${SKILLS[Q[i].skill].name}</b>${simNote(i)}</div><button class="go line" data-sim="${i}">${(set.redone || {})[i] ? "Try another" : "Try one"}</button></div>`).join("")}</div>${lost.length > 1 ? `<button class="go" style="margin-top:12px" data-sim="${lost.join(",")}">Try all ${lost.length}</button>` : ""}` : `${todo.length ? "" : `<p class="lead" style="margin-top:14px">Full marks. Well done.</p>`}`}
      <h2 class="sec">Every question</h2>${Q.map((q, i) => { const x = sumM(set.res[i] || []), full = x === q.marks, sc = scored(set.res[i]); return `<details class="fold"><summary><span class="badge">${i + 1}</span><span>${SKILLS[q.skill].name}${EXTRA.helped(set, i) ? "<small>With hints</small>" : ""}</span><span class="pill ${!sc ? "y" : full ? "g" : "b"}">${sc ? `${x} out of ${q.marks}` : "Mark your answer"}</span></summary><div class="in"><div class="stem" style="margin-top:10px">${q.stim}</div>${q.fig}${q.parts.map((p, k) => partHTML(q, p, k, set.ans[i][k], set.res[i])).join("")}<div class="acts"><button class="go line" data-sim="${i}">Practise a similar question</button></div>${EXTRA.reportLink(i)}</div></details>`; }).join("")}
      ${set.lesson === "exam" || set.home || set.catch ? "" : `<h2 class="sec">Your progress</h2>${nextCard(set.lesson)}`}<div class="acts"><button class="go line" data-go="${backTo()}">${set.home ? "Back to the home page" : set.hw ? "Back to the homework" : set.catch ? "Back to catch up" : altOf(set.lesson) ? `Back to ${nameOf(set.lesson)}` : "Back to the lesson"}</button></div>`); HAND.wire(set, Q, store);
  }
  /* ---------- ALT revision and the practice ALT ---------- */
  /* skills not tried yet come first, then the lowest recent scores */
  const weakest = (id) => S8.shuffle(skillsOf(id)).map((s) => [forSkill(s).length < 4 ? -1 : skillPct(s), s]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
  function altPage(id) {
    const A = altOf(id), K = skillsOf(id), les = [...new Set(K.map((s) => SKILLS[s].lesson))];
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">${A.name}</h1><p class="lead">Topic ${A.topic}: ${COURSE[A.topic - 1].name}. Questions come from all ${K.length} skills, including Enrichment.</p>
      <h2 class="sec">Practise<small>Every set has a wide mix of questions, ${A.mc ? "so some will not look like the ones on your ALT." : "so you practise choosing the method."}</small></h2>
      <div class="grid"><button class="tile dark" data-choose="" data-lesson="${id}"><b>Mixed revision</b><span class="d">Choose short answer, multiple choice, extended response or a mix.</span></button><button class="tile dark" data-weak="${id}"><b>My weakest skills</b><span class="d">Five skills that you have not tried yet or have low scores on.</span></button></div><div class="acts wrapx" style="margin-top:12px"><button class="go line" data-sheet="${id}">Print a worksheet</button><button class="go line" data-go="#revision-${id}">Make a revision sheet</button></div>
      ${A.mc ? EXTRA.planCard(id) : ""}${A.mc ? `<h2 class="sec">Practice ALT<small>Same length and marks as your ALT. You see your answers at the end.</small></h2>${altCard(id)}
      <div class="card"><div class="srow"><div class="h"><b>Part A: short answer</b><span>${A.sa.marks} marks, ${A.sa.minutes} minutes</span></div><small>No calculator.</small></div><div class="srow"><div class="h"><b>Part B: multiple choice and extended response</b><span>${A.mc.n + A.er.marks} marks, ${A.minutes} minutes</span></div><small>Calculator allowed.</small></div><div class="acts wrapx"><button class="go line" data-altpaper="${id}">Print a practice ALT</button><button class="go" data-exam="${id}">Start a practice ALT</button></div></div>` : ""}
      <h2 class="sec">Every skill<small>Choose one skill to revise.</small></h2>${les.map((l) => `<details class="fold"><summary><span class="badge">${l}</span><span>${lessonName(`${A.topic}.${l}`)}</span></summary><div class="in"><div class="grid" style="margin-top:14px">${K.filter((s) => SKILLS[s].lesson === l).map((s) => tile(s, id)).join("")}</div><div class="acts"><button class="go line" data-go="#lesson-${A.topic}.${l}">Key rules and worked examples</button></div></div></details>`).join("")}
      ${EXTRA.challengeTile(A.topic)}<h2 class="sec">Your progress</h2>${nextCard(id)}${EXTRA.nextLesson(id)}`); EXTRA.wirePlan(id);
  }
  /* ---------- end of year exam ---------- */
  function examPage() {
    const K = skillsOf("exam"), E = EXAM;
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">${E.name}</h1><p class="lead">Questions come from every skill in Topics 1 to 6, including Enrichment. You can use a calculator for the whole exam.</p>
      <h2 class="sec">Practice exam<small>Same length and marks as your exam. You see your answers at the end.</small></h2>${altCard("exam")}
      <div class="card"><div class="srow"><div class="h"><b>Section A: multiple choice</b><span>${marksTxt(E.mc.n)}</span></div><small>${E.mc.n} questions.</small></div><div class="srow"><div class="h"><b>Section B: extended response</b><span>${marksTxt(E.er.marks)}</span></div><small>${E.er.from.length} questions with parts. Show your working in your book.</small></div><p>You get ${E.reading} minutes of reading time first, then ${E.minutes} minutes to write. You can skip the reading time.</p><div class="acts wrapx"><button class="go line" data-paper>Print a practice exam</button><button class="go" data-exam="exam">Start a practice exam</button></div></div>
      <h2 class="sec">Practise<small>Marked as you go, with worked solutions.</small></h2>
      <div class="grid"><button class="tile dark" data-choose="" data-lesson="exam"><b>Mixed revision</b><span class="d">Multiple choice, extended response or a mix, from all six topics.</span></button><button class="tile dark" data-weak="exam"><b>My weakest skills</b><span class="d">Five skills that you have not tried yet or have low scores on.</span></button></div><div class="acts" style="margin-top:12px"><button class="go line" data-go="#revision-exam">Make a revision sheet</button></div>
      <h2 class="sec">Revise one topic<small>Open a topic to practise all of its skills.</small></h2>${Object.keys(E.mc.from).map((t) => { const L = K.filter((s) => SKILLS[s].topic === +t), did = L.filter((s) => forSkill(s).length), [m, o] = total(did.flatMap((s) => forSkill(s).slice(-15))); return `<button class="lrow on" data-go="#alt-${t}"><span class="t">Topic ${t}: ${COURSE[t - 1].name}<br><small>${did.length} of ${L.length} skills tried</small></span>${o ? `<span class="pill g">${pct(m, o)}%</span>` : `<span class="pill y">Open</span>`}</button>`; }).join("")}`);
  }
  /* scores for each topic in this set, lowest first, with a link to revise it */
  function topicScores() {
    const T = {}; Q.forEach((q, i) => { const b = T[SKILLS[q.skill].topic] = T[SKILLS[q.skill].topic] || [0, 0]; b[0] += sumM(set.res[i] || []); b[1] += q.marks; });
    return `<h2 class="sec">Your score for each topic<small>Lowest first. Revise the top one next.</small></h2><div class="card">${Object.entries(T).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, b]) => `<div class="srow"><div class="h"><b>Topic ${t}: ${COURSE[t - 1].name}</b><span>${b[0]} out of ${b[1]}</span></div><div class="bar"><i style="width:${pct(...b)}%"></i></div><button class="txtb" data-go="#alt-${t}">Revise Topic ${t}</button></div>`).join("")}</div>`;
  }
  /* one practice exam: a set number of questions from each topic, no skill or story used twice, and an exact number of marks */
  function examSet() {
    const by = {}; skillsOf("exam").forEach((s) => { (by[SKILLS[s].topic] = by[SKILLS[s].topic] || []).push(s); });
    const clash = (out, q, i) => out.some((x, j) => j !== i && (x.skill === q.skill || (x.ctx && x.ctx === q.ctx))), one = (t, mode, out, i) => { let q; for (let k = 0; k < 60; k++) { q = makeSet([S8.shuffle(by[t])[0]], mode, 1)[0]; if (!clash(out, q, i)) break; } return q; };
    const out = []; Object.entries(EXAM.mc.from).forEach(([t, n]) => { for (let k = 0; k < n; k++) out.push(one(t, "mc", out, -1)); });
    const a = out.length; EXAM.er.from.forEach((t) => out.push(one(t, "er", out, -1))); let left = EXAM.er.marks - out.slice(a).reduce((s, q) => s + q.marks, 0);
    for (let k = 0; k < 2000 && left; k++) { const i = a + k % EXAM.er.from.length, q = one(EXAM.er.from[i - a], "er", out, i), now = left + out[i].marks - q.marks; if (Math.abs(now) <= Math.abs(left)) { out[i] = q; left = now; } }
    return out;
  }
  /* questions of one mode from different skills that add up to an exact number of marks */
  function fill(skills, mode, marks, count) {
    for (let t = 0; t < 400; t++) {
      const out = [], bag = S8.shuffle(skills.filter((s) => SKILLS[s][mode].length)); let left = marks;
      while (left > 0 && bag.length && (!count || out.length < count)) { const s = bag.pop(), q = makeSet([s], mode, 1)[0]; if (q.marks <= left && !out.some((x) => x.ctx && x.ctx === q.ctx)) { out.push(q); left -= q.marks; } }
      /* a set number of questions: swap one question at a time until the marks match */
      if (count) for (let k = 0; k < 400 && left && out.length === count; k++) {
        const i = Math.floor(Math.random() * count), q = makeSet([skills[Math.floor(Math.random() * skills.length)]], mode, 1)[0], rest = out.filter((_, j) => j !== i), now = left + out[i].marks - q.marks;
        if (Math.abs(now) <= Math.abs(left) && !rest.some((x) => x.skill === q.skill || (x.ctx && x.ctx === q.ctx))) { out[i] = q; left = now; }
      }
      if (!left && (!count || out.length === count)) return out.sort((a, b) => SKILLS[a.skill].lesson - SKILLS[b.skill].lesson);
    }
    return makeSet(skills, mode, count || Math.round(marks / 1.4));
  }
  function altSet(id) { const A = altOf(id), K = skillsOf(id), a = fill(K, "sa", A.sa.marks); return { qs: [...a, ...fill(K, "mc", A.mc.n), ...fill(K, "er", A.er.marks, A.er.n || 3)], split: a.length }; }
  function beginExam(id, extra, sure) { if (!sure && altOpen(id)) return altAsk(id, extra); if (id === "exam") return begin({ lesson: id, skills: skillsOf(id), title: "Practice exam", exam: true, split: 0, start: Date.now(), reading: Date.now() }, examSet()); const { qs, split } = altSet(id); begin({ lesson: id, skills: skillsOf(id), title: `Practice ALT ${id.slice(4)}`, exam: true, split, start: Date.now(), ...extra }, qs); }
  const paper = () => (set.lesson === "exam" ? "exam" : "ALT"), inA = () => set.i < set.split, limit = () => (inA() ? altOf(set.lesson).sa.minutes : altOf(set.lesson).minutes);
  let timer = 0, kept = 0;
  function tick() {
    clearInterval(timer); const f = () => { const c = $("#clock"); if (!c || !set || !set.exam || set.done) return clearInterval(timer); const now = Date.now(), gap = set.seen ? now - set.seen : 0; if (gap > 150000) { set.start += gap; if (set.reading) set.reading += gap; } /* the device was asleep with this page open */ set.seen = now; if (now - kept > 5000) { kept = now; keepAlt(set); }
    if (set.reading) { const z = Math.round(EXAM.reading * 60 - (now - set.reading) / 1000); if (z <= 0) return startWriting(); c.textContent = `Reading time: ${Math.floor(z / 60)}:${String(z % 60).padStart(2, "0")} left`; return; } const s = Math.round(limit() * 60 - (Date.now() - set.start) / 1000), w = set.split ? `Part ${inA() ? "A" : "B"}. ` : ""; c.textContent = w + (s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} left` : "Time is up. Finish now, or keep going."); }; f(); timer = setInterval(f, 1000);
  }
  const examNav = () => { const [a, b] = inA() ? [0, set.split] : [set.split, Q.length]; return `<h2 class="sec" style="font-size:17px">${set.split ? "Questions in this part" : "Every question"}</h2><div class="qnav">${Q.slice(a, b).map((q, j) => { const i = a + j, d = q.parts.every((p, k) => answered(set.ans[i][k])); const f = flagged(i); return `<button data-jumpq="${i}" class="${d ? "done" : ""} ${f ? "flg" : ""}" aria-current="${i === set.i}" aria-label="Question ${i + 1}${d ? ", answered" : ""}${f ? ", flagged" : ""}">${i + 1}</button>`; }).join("")}</div>${flagN(a, b).length ? `<p class="hnote">A red corner is a question you flagged.</p>` : ""}`; };
  const flagN = (a, b) => Q.map((q, i) => i).filter((i) => i >= a && i < b && flagged(i));
  /* warn once about an answer that cannot be read */
  function leave() { let ok = true; Q[set.i].parts.forEach((p, k) => { const w = $("#w" + k), m = unreadable(p, set.ans[set.i][k]); if (m && w.hidden) { w.textContent = m + " Fix it, or press the button again to go on."; w.hidden = false; ok = false; } }); return ok; }
  function confirmEnd() {
    const A = inA(), [a, b] = A ? [0, set.split] : [set.split, Q.length], miss = Q.slice(a, b).map((q, j) => a + j).filter((i) => !Q[i].parts.every((p, k) => p.kind === "txt" || answered(set.ans[i][k])));
    over.innerHTML = `<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="Finish"><h2>${A ? "Finish Part A?" : `Finish the practice ${paper()}?`}</h2><p>${miss.length ? `You have not finished question${miss.length > 1 ? "s" : ""} ${miss.map((i) => i + 1).join(", ")}.` : "You have answered every question."}${flagN(a, b).length ? ` You flagged question${flagN(a, b).length > 1 ? "s" : ""} ${flagN(a, b).map((i) => i + 1).join(", ")} to come back to.` : ""} ${A ? "You cannot come back to Part A." : "You cannot change your answers after this."}</p><div class="acts"><button class="go line" data-x>Keep working</button><button class="go" data-end>Finish</button></div></div></div>`; $("[data-x]", over).focus();
    over.onclick = (e) => { if (e.target.closest("[data-end]")) { over.innerHTML = ""; if (A) { set.wait = true; set.used = [(Date.now() - set.start) / 60000]; store(); return gate(); } set.used = [...(set.used || [0]), (Date.now() - set.start) / 60000]; set.res = Q.map((q, i) => markAll(q, set.ans[i])); set.done = true; Q.forEach((q, i) => { if (scored(set.res[i])) log(i); }); store(); results(); } else if (e.target.closest("[data-x]") || e.target.classList.contains("shade")) over.innerHTML = ""; };
  }
  function gate() { clearInterval(timer); const A = altOf(set.lesson); page(`<h1 class="page" style="margin:18px 0 12px">Part A is finished</h1><div class="card"><p style="margin-top:0">Part B has ${A.mc.n} multiple choice questions and ${A.er.n || 3} extended response questions. It is worth ${A.mc.n + A.er.marks} marks, and you have ${A.minutes} minutes.</p><p><b>You can use your calculator now.</b></p><button class="go" id="partb">Start Part B</button></div>`); }
  function examSum() { const A = altOf(set.lesson), f = (a, b) => [Q.slice(a, b).reduce((s, q, j) => s + sumM(set.res[a + j]), 0), Q.slice(a, b).reduce((s, q) => s + q.marks, 0)], t = (x) => { const m = Math.max(1, Math.round(x)); return `${m} minute${m === 1 ? "" : "s"}`; }; if (!set.split) return `<div class="card" style="margin-top:12px">${[["Section A: multiple choice", f(0, A.mc.n)], ["Section B: extended response", f(A.mc.n, Q.length)]].map(([n, s]) => `<div class="srow"><div class="h"><b>${n}</b><span>${s[0]} out of ${s[1]}</span></div></div>`).join("")}<small>You used ${t(set.used[1])}. You had ${A.minutes} minutes.</small></div>`; return `<div class="card" style="margin-top:12px">${[["Part A: no calculator", f(0, set.split), A.sa.minutes], ["Part B: calculator", f(set.split, Q.length), A.minutes]].map(([n, s, m], i) => `<div class="srow"><div class="h"><b>${n}</b><span>${s[0]} out of ${s[1]}</span></div><small>You used ${t(set.used[i])}. You had ${m} minutes.</small></div>`).join("")}</div>`; }
  /* Similar questions are a side trip. The set that they came from is kept in sub.root, so its score does not change and the student goes straight back to it.
     sub.from[j] is the question in that set that similar question j came from. root.redone[i] is "right" or "part". root.used keeps every question shown, so none repeats. */
  function similar(ix) {
    if (set.sub) { note(); const from = [set.sub.from[ix[0]]]; set = set.sub.root; Q = set.items.map((x) => make(...x)); ix = from; }
    const root = set, used = new Set([...Q.map(sig), ...(root.used || [])]), qs = ix.map((i) => { const q = like(Q[i], used); used.add(sig(q)); return q; }); root.used = [...used].slice(-400);
    begin({ lesson: root.lesson, skills: root.skills, title: SKILLS[qs[0].skill].name + (qs.length > 1 ? " and more" : ""), sub: { root, from: ix } }, qs); if (location.hash === "#quiz") quiz();
  }
  /* copy the results of the similar questions back to the set that they came from */
  function note() { const R = set.sub.root; R.redone = R.redone || {}; Q.forEach((q, j) => { if (scored(set.res[j])) R.redone[set.sub.from[j]] = sumM(set.res[j]) === q.marks ? "right" : "part"; }); }
  function goBack() { note(); set = set.sub.root; store(); quiz(); }

  /* ---------- my scores and backup ---------- */
  /* one skill: its recent score, and a button to go back to it */
  function skillScore(s, id) {
    const p = skillPct(s), g = growth(s), n = forSkill(s).length, name = SKILLS[s].name, plain = name.replace(/<[^>]+>/g, "").replace(/"/g, "&quot;");
    return `<div class="srow"><div class="h"><b>${name}</b><span>${p === null ? "" : p + "%"}</span><button class="again ${p === null ? "new" : ""}" data-choose="${s}" data-lesson="${id}" aria-label="${p === null ? "Try" : "Revisit"} ${plain}">${p === null ? "Try" : "Revisit"}</button></div>${p === null ? "<small>Not tried yet</small>" : `<div class="bar"><i style="width:${p}%"></i></div><small>${n} question${n === 1 ? "" : "s"} done${EXTRA.withHints(s)}.${g ? ` Your first questions: ${g[0]}%. Your latest: ${g[1]}%.` : ""}</small>`}</div>`;
  }
  function lessonScores(id) {
    const L = LEARN[id].skills, P = L.map((s) => [s, skillPct(s), forSkill(s).length]).filter((x) => x[2] >= 4).sort((a, b) => b[1] - a[1]), hi = P[0], lo = P[P.length - 1], did = L.map(skillPct).filter((x) => x !== null).length;
    return `<details class="fold" data-les="${id}"><summary><span class="badge">${id}</span><span>${lessonName(id)}<small>${did} of ${L.length} skills tried</small></span></summary><div class="in">${P.length > 1 && hi[1] !== lo[1] ? `<div class="grid two"><div class="card"><span class="pill g">Strength</span><br><b>${SKILLS[hi[0]].name}</b><br>${hi[1]}%</div><div class="card"><span class="pill b">Area to improve</span><br><b>${SKILLS[lo[0]].name}</b><br>${lo[1]}%</div></div>` : ""}
      ${L.map((s) => skillScore(s, id)).join("")}${nextCard(id)}<button class="go line" data-go="#lesson-${id}">Open the lesson</button></div></details>`;
  }
  function scores(note) {
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">My results</h1>${meCard()}${board()}${highCards()}<div class="acts"><button class="go line" id="presults">Print my results</button><button class="go line" data-go="#map">Skills map</button></div>
      <h2 class="sec">Results by lesson<small>Open a topic, then a lesson, to see each skill and revisit it. Scores here use your last 15 questions on each skill.</small></h2>
      <div class="bylesson">${COURSE.map((t) => { const ids = Object.keys(LEARN).filter((id) => id.split(".")[0] === String(t.n)), n = ids.filter((id) => LEARN[id].skills.some((s) => forSkill(s).length)).length; return `<details class="fold"><summary><span class="badge">${t.n}</span><span>${t.name}<small>${n} of ${ids.length} lessons started</small></span></summary><div class="in">${ids.map(lessonScores).join("")}</div></details>`; }).join("")}</div>
      <h2 class="sec">Move or save your scores<small>Your scores and homework answers stay in this browser. Save a copy before you change devices or clear your browser, then load it on the new one. The copy also has unfinished practice ALTs, revision plans and revision notes. It does not have your name.</small></h2>
      <div class="card">${IN_FRAME ? "<p style='margin-top:0'>Saving a copy works once the site is online. It is turned off in this preview.</p>" : ""}${EXTRA.saveNote()}<div class="acts wrapx" style="margin-top:0"><button class="go line" id="bsave" ${IN_FRAME ? "disabled" : ""}>Save a copy</button><button class="go line" id="bload" ${IN_FRAME ? "disabled" : ""}>Load a copy</button></div><input type="file" id="bfile" accept=".json,application/json" hidden><p id="bmsg" class="lead" role="status" style="margin:10px 0 0">${note || ""}</p><button class="txtb" id="clr">Clear all my scores</button><div id="sure" hidden><p>This removes every score and your homework answers from this device. It cannot be undone. It also removes unfinished practice ALTs. Your name, class and teacher and your revision sheet stay saved.</p><div class="acts"><button class="go line" id="no">Keep my scores</button><button class="go navy" id="yes">Clear them</button></div></div></div>`);
    $("#presults").onclick = () => toPaper(resultsSheet());
    $("#bsave").onclick = () => { const d = STUDY.copyOut(); save("bk", { at: Date.now() }); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: "application/json" })); a.download = `8 SEAL Maths scores ${d.saved.slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $("#bmsg").textContent = "Your copy has been saved to your downloads."; };
    $("#bload").onclick = () => $("#bfile").click();
    $("#bfile").onchange = async (e) => { try { const n = STUDY.copyIn(JSON.parse(await e.target.files[0].text())); scores(`Your copy has been added to this device.${n ? ` It has ${n} homework${n === 1 ? "" : "s"}. Homework you have not finished is on the home page.` : ""}`); } catch (x) { $("#bmsg").textContent = "This file is not a copy of your 8 SEAL Maths scores. Nothing was changed."; } };
    $("#clr").onclick = () => { $("#sure").hidden = false; }; $("#no").onclick = () => { $("#sure").hidden = true; };
    $("#yes").onclick = () => { [...KEYS, ...OWN].forEach((k) => { delete mem[k]; try { localStorage.removeItem("y8s_" + k); } catch (e) { /* storage is off */ } }); scores("Your scores have been cleared. Your name, class and teacher are still saved."); };
  }

  /* ---------- student details: name, class and teacher. Kept on this device only, and printed at the top of every sheet ---------- */
  const CLASSES = ["8MASD", "Other"], TEACHERS = ["Ms Suckling", "Other"];
  const me = () => { const x = load("me", null) || {}; return { n: String(x.n || "").slice(0, 40), c: CLASSES.includes(x.c) ? x.c : "", t: TEACHERS.includes(x.t) ? x.t : "" }; };
  const meLine = () => { const x = me(); return [x.n, x.c && `Class: ${x.c}`, x.t && `Teacher: ${x.t}`].filter(Boolean).map(esc).join(". "); };
  const choice = (id, label, L, now) => `<label class="fld"><span>${label}</span><select id="${id}"><option value="">Choose</option>${L.map((x) => `<option ${x === now ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
  const meDone = () => { const x = me(); return !!(x.n && x.c && x.t); }, KEEPS = (() => { try { localStorage.setItem("y8s_try", "1"); localStorage.removeItem("y8s_try"); return true; } catch (e) { return false; } })();
  /* asked for once. After that, one line shows who is working, with a button to change it */
  const meForm = (edit) => { const x = me(); return `<details class="fold me" id="me" ${edit ? "open" : ""}><summary><span>${meDone() ? "Change my details" : "Set up my details"}<small>${meDone() ? meLine() : "Add your name, class and teacher. You only do this once."}</small></span></summary><div class="in"><label class="fld"><span>First and last name</span><input id="men" maxlength="40" autocomplete="off" value="${esc(x.n)}"></label><div class="pair">${choice("mec", "Class", CLASSES, x.c)}${choice("met", "Teacher", TEACHERS, x.t)}</div><div class="warn" id="mew" role="alert" hidden></div><button class="go" id="mesave" style="margin-top:14px">Save my details</button><p class="pnote">These print at the top of your work. They are saved on this device, and go to your teacher only when you hand in homework.${KEEPS ? "" : ` <b>${IN_FRAME ? "This preview cannot save them after you close it. The real site can." : "This browser is not saving anything. Turn off private browsing to keep your details."}</b>`}</p></div></details>`; };
  const meCard = (open) => (meDone() ? `<div class="card meok" id="me"><span><b>${esc(me().n)}</b><small>Class: ${me().c}. Teacher: ${me().t}.${me().n.includes(" ") || (load("me", null) || {}).one ? "" : " <b>Press Change and add your last name.</b>"}</small></span><button class="txtb" id="mechange">Change</button></div>` : meForm(open));
  app.addEventListener("click", (e) => {
    if (e.target.id === "mechange") { $("#me").outerHTML = meForm(true); return $("#men").focus(); } if (e.target.id !== "mesave") return;
    const x = { n: $("#men").value.replace(/\s+/g, " ").trim(), c: $("#mec").value, t: $("#met").value }, miss = [!x.n && "name", !x.c && "class", !x.t && "teacher"].filter(Boolean), w = $("#mew"); if (miss.length) { w.textContent = `Add your ${miss.join(" and ")}.`; w.hidden = false; return $({ name: "#men", class: "#mec", teacher: "#met" }[miss[0]]).focus(); }
    /* one name only: ask once, because some people have just one name */
    if (!x.n.includes(" ") && $("#men").dataset.one !== x.n) { $("#men").dataset.one = x.n; w.textContent = "Add your last name too. If you only have one name, press Save my details again."; w.hidden = false; return $("#men").focus(); }
    if (!x.n.includes(" ")) x.one = 1; save("me", x); $("#me").outerHTML = meCard(); $("#mechange").focus();
  });

  /* ---------- homework: the link holds the due date, the type and number behind every question, and the title. So every student gets the same questions ---------- */
  const LIVE = "https://factfluency.github.io/8sealmaths/", HWMAX = 40;
  const TYPE = Object.create(null); Object.values(SKILLS).forEach((s) => S8.MODES.forEach((m) => s[m].forEach((g) => { TYPE[g.id] = s.id; })));
  /* v0- before the questions means that each student gets different numbers. A student's own copy has a number made from the name in place of 0 */
  const hwHash = (h) => `#hw/${h.due || 0}/${h.vary ? "v0-" : ""}${h.qs.map((q) => `${q.type}.${q.seed.toString(36)}`).join("-")}/${encodeURIComponent(h.title).replace(/[!'()*.~_-]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())}`;
  const dueTxt = (d) => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); };
  /* the same question with different numbers. It always has the same parts and marks, so the class can be compared */
  const shape = (q) => q.parts.map((p) => p.kind + p.marks).join();
  function vary(q, own) {
    if (!own || !q) return q;
    for (let j = 0; j < 120; j++) { let x = Math.imul(q.seed ^ Math.imul(own * 128 + j, 0x9E3779B1), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x = (x ^ (x >>> 16)) >>> 0; try { const z = make(q.skill, q.type, x); if (shape(z) === shape(q)) return z; } catch (e) { /* try other numbers */ } }
    return q;
  }
  /* the homework as this student gets it, and the part of the link that is the same for the whole class */
  const ownOf = () => { let x = 7; for (const c of `${me().n}|${me().c}`.toLowerCase().replace(/\s+/g, " ")) x = (Math.imul(x, 31) + c.codePointAt(0)) >>> 0; return (1 + x % 1679615).toString(36); };
  const hwMine = (h) => (h.vary ? readHw(h.hash.replace(/\/v[0-9a-z]+-/, `/v${ownOf()}-`)) : h), hwId = (h) => h.id.replace(/^v[0-9a-z]+-/, "v0-");
  /* read a homework link. Anything that is not a real question gives null */
  function readHw(h) {
    const m = h.match(/^#hw\/(0|\d{4}-\d\d-\d\d)\/([a-z0-9_.-]+)\/([^/]+)$/i); if (!m) return null;
    try {
      const own = m[2].match(/^v([0-9a-z]{1,4})-(.+)$/), L = (own ? own[2] : m[2]).split("-").map((x) => x.split(".")); if (L.length > HWMAX || !L.every((x) => x.length === 2 && x[0] in TYPE && /^[0-9a-z]{1,7}$/.test(x[1]))) return null;
      const qs = L.map(([t, s]) => vary(make(TYPE[t], t, parseInt(s, 36)), own ? parseInt(own[1], 36) : 0)), title = decodeURIComponent(m[3]).trim().slice(0, 80); return qs.every(Boolean) && title ? { due: m[1] === "0" ? "" : m[1], qs, title, id: m[2], hash: h, vary: !!own } : null;
    } catch (e) { return null; }
  }
  /* the lesson that homework belongs to, or the whole topic if it covers more than one lesson */
  const placeOf = (qs) => { const S = qs.map((q) => SKILLS[q.skill]), one = (k) => S.every((s) => s[k] === S[0][k]); return one("topic") ? (one("lesson") ? `${S[0].topic}.${S[0].lesson}` : `alt-${S[0].topic}`) : "exam"; };
  /* what homework covers, in words */
  const listTxt = (L) => L.join(", ").replace(/, ([^,]+)$/, " and $1");
  function covers(ids) {
    const S = ids.map((s) => SKILLS[s]), T = [...new Set(S.map((s) => s.topic))].sort((a, b) => a - b), L = [...new Set(S.map((s) => `${s.topic}.${s.lesson}`))].sort((a, b) => a.split(".")[0] - b.split(".")[0] || a.split(".")[1] - b.split(".")[1]);
    return L.length === 1 ? `Lesson ${L[0]}: ${lessonName(L[0])}` : L.length < 6 ? `Lessons ${listTxt(L)}` : T.length === 1 ? `Topic ${T[0]}: ${COURSE[T[0] - 1].name}` : `Topics ${listTxt(T)}`;
  }
  const coversQ = (qs) => covers(qs.map((q) => q.skill));
  /* homework that has been started is kept apart from other sets, so other practice does not replace it */
  const hwAll = () => { const x = load("hw", {}); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; };
  function keepHw() { if (!set.hw) return; const A = hwAll(); A[set.hw.id] = Object.assign({}, set, { at: Date.now() }); save("hw", Object.fromEntries(Object.entries(A).sort((a, b) => b[1].at - a[1].at).slice(0, 40))); }
  const printHw = (h, sols) => printSet(placeOf(h.qs), esc(h.title), h.qs, { hw: h, noSols: !sols, blank: sols !== undefined });
  /* the page that a homework link opens */
  function hwPage(hash) {
    const h = readHw(hash); if (!h) return page(`<h1 class="page">This homework link does not work</h1><p class="lead">Part of the link may be missing. Ask your teacher to send it again.</p><button class="go navy" data-go="#home">Go to the home page</button>`);
    EXTRA.saw(hwId(h), h); const s = hwAll()[hwId(h)], n = h.qs.length, calc = h.qs.filter((q) => q.mode !== "sa").length, tot = h.qs.reduce((a, q) => a + q.marks, 0), got = s ? s.res.reduce((a, r) => a + sumM(r || []), 0) : 0;
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">${esc(h.title)}</h1><p class="lead">Homework. ${coversQ(h.qs)}${h.vary ? ". Your numbers are different from other students' numbers" : ""}.</p>
      <div class="card hwc">${h.due ? `<p><b>Due ${dueTxt(h.due)}</b></p>` : ""}<p>${n} question${n === 1 ? "" : "s"}, ${marksTxt(tot)}. ${!calc ? "Do not use a calculator." : calc === n ? "You can use a calculator." : "Each question tells you if you can use a calculator."}</p>${s && s.done ? `<p><b>Finished: ${outOf(got, tot)}</b></p><p>Open your marks to hand it in.</p>` : s ? `<p>You are up to question ${s.i + 1} of ${n}.</p>` : ""}
      <div class="acts wrapx"><button class="go line" id="hwprint">Print it</button><button class="go" id="hwgo">${s && s.done ? "See my answers and marks" : s ? "Keep going" : "Start homework"}</button></div></div>${meCard(true)}`);
    const ready = () => { if (!h.vary || meDone()) return true; const f = $("#me"), w = $("#mew"); f.open = true; w.textContent = "Save your name, class and teacher first. They set the numbers in your questions."; w.hidden = false; f.scrollIntoView({ block: "center" }); $("#men").focus({ preventScroll: true }); return false; };
    $("#hwprint").onclick = () => { if (s) return printHw({ ...h, qs: s.items.map((x) => make(...x)) }); if (ready()) printHw(hwMine(h)); };
    $("#hwgo").onclick = () => { if (s) { save("set", s); return go("#quiz"); } if (!ready()) return; const x = hwMine(h); begin({ lesson: placeOf(h.qs), skills: [...new Set(h.qs.map((q) => q.skill))], title: esc(h.title), hw: { id: hwId(h), code: x.id, hash: h.hash, due: h.due } }, x.qs); };
  }
  /* the page where a teacher makes a homework link */
  const HW = { on: [], mode: "sa", n: 10, title: "", due: "", vary: false, qs: null }, HWN = { sa: [5, 10, 15, 20, 30], mc: [5, 10, 15, 20, 30], er: [1, 2, 3, 4, 6], mix: [5, 10, 15, 20, 30] }, ALL = Object.keys(LEARN);
  const hwTitle = () => HW.title.trim() || (HW.on.length ? `Homework: ${S8.plain(covers(HW.on)).replace(/^Lesson [\d.]+: /, "")}` : "Homework");
  /* homework that has been set, newest first. Kept in this browser only */
  const sent = () => { const x = load("sent", []); return Array.isArray(x) ? x.filter((o) => o && typeof o.h === "string" && readHw(o.h)) : []; };
  const keyOf = (h) => `${h.due}/${h.id}`;
  function keepSent(h) { save("sent", [{ h: h.hash, at: Date.now() }, ...sent().filter((o) => keyOf(readHw(o.h)) !== keyOf(h))].slice(0, 300)); oldList(); }
  const fullLink = (hash) => (IN_FRAME || FILE ? LIVE : location.origin + location.pathname) + hash;
  const copyTxt = async (t, box) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { if (!box) return false; box.select(); try { return document.execCommand("copy"); } catch (z) { return false; } } };
  function oldList() {
    const L = sent(), b = $("#hwoldin"); if (!b) return; $("#hwold summary small").textContent = L.length ? `${L.length} link${L.length === 1 ? "" : "s"} saved in this browser` : "None yet. Each link is saved here when you copy or print it.";
    b.innerHTML = L.map((o, i) => { const h = readHw(o.h); return `<div class="oldhw"><b>${esc(h.title)}</b><small>${h.due ? `Due ${dueTxt(h.due)}. ` : ""}${coversQ(h.qs)}. ${h.qs.length} question${h.qs.length === 1 ? "" : "s"}, ${h.vary ? "different numbers for each student" : "same numbers for everyone"}. Set on ${today(o.at)}.</small><div class="bs">${[["copy", "Copy the link"], ["open", "Open"], ["print", "Print"], ["key", "Print with solutions"], ["board", "Show on the board"], ["marks", "See results"], ["drop", "Remove"]].map(([k, t]) => `<button class="txtb" data-old="${k}" data-i="${i}">${t}</button>`).join("")}</div></div>`; }).join("");
    $$("[data-old]", b).forEach((x) => { x.onclick = async () => {
      const o = L[+x.dataset.i], h = readHw(o.h), k = x.dataset.old, say = (t) => { $("#hwoldmsg").textContent = t; };
      if (k === "copy") say(await copyTxt(fullLink(h.hash)) ? `Copied the link for ${h.title}.` : `Copying is blocked here. The link is ${fullLink(h.hash)}`); else if (k === "open") go(h.hash); else if (k === "print") printHw(h, false); else if (k === "key") printHw(h, true); else if (k === "board") go(STUDY.boardOf(h)); else if (k === "marks") { HAND.show(h); go("#class"); }
      else if (x.dataset.sure) { save("sent", sent().filter((z) => z.h !== o.h)); oldList(); say(`Removed ${h.title} from this list. The link still works.`); } else { x.dataset.sure = 1; x.textContent = "Press again to remove"; }
    }; });
  }
  /* lesson links for a teacher to paste into a lesson plan. In Word the lesson name pastes as the link */
  function linksPage() {
    page(`${teachBack}<h1 class="page">Lesson links</h1><p class="lead">For teachers. Copy a link into your lesson plan, or give a student who was away the Catch-up link. It takes them through the lesson one skill at a time. <button class="txtb" data-go="#homework">Set homework</button></p><p id="lkmsg" class="lead" role="status"></p>
      ${COURSE.map((t) => { const L = ALL.filter((id) => id.split(".")[0] === String(t.n)); return `<details class="fold lk"><summary><span class="badge">${t.n}</span><span>${t.name}<small>${L.length} lessons</small></span></summary><div class="in">${L.map((id) => `<div class="lkrow"><a href="${fullLink("#lesson-" + id)}">Lesson ${id}: ${lessonName(id)}</a><button class="go line" data-lk="${id}" aria-label="Copy the link to Lesson ${id}">Copy</button><button class="go line" data-lk="c${id}" aria-label="Copy the catch-up link to Lesson ${id}">Catch-up</button></div>`).join("")}<button class="txtb" data-lk="${L.join(" ")}">Copy all ${L.length} links for Topic ${t.n}</button></div></details>`; }).join("")}`);
    $$("[data-lk]").forEach((b) => { b.onclick = async () => {
      const L = b.dataset.lk.split(" ").map((k) => { const cu = k[0] === "c", id = cu ? k.slice(1) : k; return [`${cu ? "Catch up on Lesson" : "Lesson"} ${id}: ${S8.plain(lessonName(id))}`, fullLink((cu ? "#catchup-" : "#lesson-") + id)]; }), text = L.map((x) => x.join("\n")).join("\n\n"), html = L.map(([n, u]) => `<p><a href="${u}">${esc(n)}</a></p>`).join(""); let ok = true;
      try { await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]); } catch (e) { ok = await copyTxt(text); }
      const was = b.dataset.was || b.textContent; b.dataset.was = was; b.textContent = ok ? "Copied" : "Not copied"; setTimeout(() => { b.textContent = was; }, 2000); $("#lkmsg").textContent = ok ? `Copied ${L.length > 1 ? `${L.length} links` : L[0][0]}. Paste into your lesson plan.` : `Copying is blocked here. ${L.length > 1 ? "Copy one lesson at a time." : `The link is ${L[0][1]}`}`;
    }; });
  }
  function homework() {
    page(`${teachBack}<h1 class="page">Set homework</h1><p class="lead">For teachers. Choose the questions, then copy the link and give it to your students. <button class="txtb" data-go="#class">See homework results</button> &nbsp; <button class="txtb" data-go="#links">Lesson links</button> &nbsp; <button class="txtb" data-go="#board">Board view</button></p>
      <details class="fold" id="hwold"><summary><span>Homework you have set<small></small></span></summary><div class="in"><p id="hwoldmsg" class="lead" role="status" style="margin:10px 0 0"></p><div id="hwoldin"></div><label class="fld"><span>Add a link you made before</span><input id="hwadd" autocomplete="off" placeholder="Paste a homework link"></label></div></details>
      <div class="card hwf"><div class="lbl" style="margin-top:0">Lessons and skills</div><p class="hwnote" style="margin:0 0 10px">Tick whole lessons, or open a lesson and tick skills. You can mix lessons from any topics.</p><div class="pick" id="hwpick">${COURSE.map((t) => { const L = ALL.filter((id) => id.split(".")[0] === String(t.n)); return `<details class="fold" data-in="${t.n}"><summary><span class="badge">${t.n}</span><span>${t.name}<small></small></span></summary><div class="in"><label class="tick"><input type="checkbox" data-all="${t.n}"><span><b>All of Topic ${t.n}</b></span></label>${L.map((id) => `<div class="les"><input type="checkbox" data-all="${id}" aria-label="All of Lesson ${id}"><details class="fold" data-in="${id}"><summary><span>${id} ${lessonName(id)}<small></small></span></summary><div class="in">${LEARN[id].skills.map((s) => `<label class="tick"><input type="checkbox" value="${s}"><span>${SKILLS[s].name}</span></label>`).join("")}</div></details></div>`).join("")}</div></details>`; }).join("")}</div><p id="hwsum" role="status"></p>
      <div class="lbl">Type of question</div><div class="modes duo">${[["sa", "Short answer", "No calculator"], ["mc", "Multiple choice", "Calculator"], ["er", "Extended response", "Calculator"], ["mix", "A mix", "Set out like an ALT"]].map(([m, a, b]) => `<button class="mode" data-hwm="${m}"><b>${a}</b><span>${b}</span></button>`).join("")}</div>
      <div class="lbl">Number of questions</div><div class="seg" id="hwcount"></div><p class="hwnote" id="hwfew" hidden></p>
      <div class="lbl">Numbers in the questions</div><div class="modes duo"><button class="mode" data-hwv=""><b>Same for everyone</b><span>Easy to go over in class</span></button><button class="mode" data-hwv="1"><b>Different for each student</b><span>Same skills and marks, harder to copy</span></button></div>
      <label class="fld"><span>Title</span><input id="hwt" maxlength="80" autocomplete="off" value="${esc(HW.title)}"></label><label class="fld"><span>Due date (if you want one)</span><input id="hwd" type="date" value="${HW.due}"></label>
      <button class="go" id="hwmake"></button></div><div id="hwout"></div>`);
    const inside = (k) => (k.includes(".") ? LEARN[k].skills : ALL.filter((id) => id.split(".")[0] === k).flatMap((id) => LEARN[id].skills)), link = () => { const x = $("#hwlink"); if (x) x.value = hwLink(); };
    const sync = () => {
      const on = new Set(HW.on); $$("#hwpick input[value]").forEach((b) => { b.checked = on.has(b.value); }); $$("#hwpick [data-all]").forEach((b) => { const S = inside(b.dataset.all), n = S.filter((s) => on.has(s)).length; b.checked = n === S.length; b.indeterminate = n > 0 && n < S.length; });
      $$("#hwpick [data-in]").forEach((d) => { const S = inside(d.dataset.in), n = S.filter((s) => on.has(s)).length; $("small", d).textContent = n === S.length ? `All ${n} skills chosen` : n ? `${n} of ${S.length} skills chosen` : `${S.length} skills`; d.classList.toggle("has", n > 0); });
      $("#hwsum").innerHTML = HW.on.length ? `<b>${HW.on.length} skill${HW.on.length === 1 ? "" : "s"} chosen.</b> ${covers(HW.on)}. <button class="txtb" id="hwnone">Clear all</button>` : "Choose at least one skill."; if ($("#hwnone")) $("#hwnone").onclick = () => change(() => { HW.on = []; });
      if (!HWN[HW.mode].includes(HW.n)) HW.n = HWN[HW.mode][1]; $("#hwcount").innerHTML = HWN[HW.mode].map((n) => `<button data-hwn="${n}" aria-pressed="${n === HW.n}">${n}</button>`).join(""); $$("[data-hwn]").forEach((b) => { b.onclick = () => { change(() => { HW.n = +b.dataset.hwn; }); $(`[data-hwn="${HW.n}"]`).focus({ preventScroll: true }); }; });
      $$("[data-hwm]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.hwm === HW.mode)); $$("[data-hwv]").forEach((b) => b.setAttribute("aria-pressed", !!b.dataset.hwv === HW.vary)); const few = HW.on.length > HW.n; $("#hwfew").hidden = !few; $("#hwfew").textContent = few ? `You chose ${HW.on.length} skills and ${HW.n} question${HW.n === 1 ? "" : "s"}, so some skills will not get a question.` : "";
      $("#hwt").placeholder = S8.plain(hwTitle()); $("#hwmake").disabled = !HW.on.length; $("#hwmake").textContent = HW.qs ? "Make a different set of questions" : "Make the link"; if (!HW.qs) $("#hwout").innerHTML = "";
    }, change = (f) => { f(); HW.qs = null; sync(); };
    const setOn = (S, yes) => change(() => { const on = new Set(HW.on); S.forEach((s) => (yes ? on.add(s) : on.delete(s))); HW.on = ALL.flatMap((id) => LEARN[id].skills).filter((s) => on.has(s)); });
    $$("#hwpick input").forEach((b) => { b.onchange = () => setOn(b.value && b.hasAttribute("value") ? [b.value] : inside(b.dataset.all), b.checked); });
    $$("[data-hwm]").forEach((b) => { b.onclick = () => change(() => { HW.mode = b.dataset.hwm; }); }); $$("[data-hwv]").forEach((b) => { b.onclick = () => { HW.vary = !!b.dataset.hwv; sync(); if (HW.qs) ready(); }; });
    $("#hwt").oninput = (e) => { HW.title = e.target.value; link(); }; $("#hwd").oninput = (e) => { HW.due = /^\d{4}-\d\d-\d\d$/.test(e.target.value) ? e.target.value : ""; link(); };
    $("#hwadd").onchange = (e) => { const m = e.target.value.trim().match(/#hw\/.+$/), h = m && readHw(m[0]); if (h) { keepSent(h); e.target.value = ""; } $("#hwoldmsg").textContent = h ? `Added ${h.title}.` : "This is not a homework link from this site."; };
    const now = () => readHw(hwHash({ title: hwTitle(), due: HW.due, qs: HW.qs, vary: HW.vary }));
    const ready = () => {
      const o = $$("#hwqs details").map((d) => d.open); $("#hwout").innerHTML = keep(hwReady()); $$("#hwqs details").forEach((d, j) => { d.open = !!o[j]; });
      $("#hwcopy").onclick = async () => { const ok = await copyTxt($("#hwlink").value, $("#hwlink")); keepSent(now()); $("#hwmsg").textContent = ok ? "Copied. Paste it where your students will see it. It is also saved in Homework you have set." : "Copying is blocked here. Press and hold the link to copy it."; };
      $("#hwopen").onclick = () => { keepSent(now()); go(now().hash); }; $("#hwp0").onclick = () => { keepSent(now()); printHw(now(), false); }; $("#hwbd").onclick = () => { keepSent(now()); go(STUDY.boardOf(now())); }; $("#hwp1").onclick = () => { keepSent(now()); printHw(now(), true); };
      $$("[data-swap]").forEach((b) => { b.onclick = () => { const i = +b.dataset.swap; HW.qs[i] = like(HW.qs[i], new Set(HW.qs.map(sig))); ready(); window.scrollTo(0, y0(i)); }; });
    };
    $("#hwmake").onclick = () => { HW.qs = build(HW.on, HW.mode, HW.n); $("#hwout").innerHTML = ""; sync(); ready(); $("#hwready").scrollIntoView({ block: "start" }); };
    oldList(); sync(); if (HW.qs) ready(); if (homeworkAt) { homeworkAt = false; $("#hwready").scrollIntoView({ block: "start" }); }
  }
  const y0 = (i) => $$("#hwqs details")[i].getBoundingClientRect().top + window.scrollY - 80;
  const hwLink = () => fullLink(hwHash({ title: hwTitle(), due: HW.due, qs: HW.qs, vary: HW.vary }));
  const hwReady = () => `<h2 class="sec" id="hwready">Your homework link<small>${HW.qs.length} question${HW.qs.length === 1 ? "" : "s"}, ${marksTxt(HW.qs.reduce((a, q) => a + q.marks, 0))}, ${HW.vary ? "with different numbers for each student" : "with the same numbers for everyone"}. The link has no student details in it.</small></h2>
      <div class="card"><textarea id="hwlink" readonly rows="3" aria-label="Homework link">${esc(hwLink())}</textarea><div class="acts wrapx"><button class="go line" id="hwopen">Open it as a student</button><button class="go" id="hwcopy">Copy the link</button></div><p class="lead" id="hwmsg" role="status"></p><div class="acts wrapx"><button class="go line" id="hwp0">Print for students</button><button class="go line" id="hwp1">Print with worked solutions</button></div><div class="acts"><button class="go line" id="hwbd">Show on the board</button></div>${HW.vary ? `<p class="hwnote">Sheets you print here, and the board, all have the numbers shown below, so these solutions match them. A student who opens the link gets different numbers, and can print their own copy.</p>` : ""}</div>
      <h2 class="sec">Check the questions<small>Open a question to see it with its answer. Swap it if you want ${HW.vary ? "a different one" : "different numbers"}.</small></h2><div id="hwqs">${HW.qs.map((q, i) => `<details class="fold"><summary><span class="badge">${i + 1}</span><span>${SKILLS[q.skill].name}<small>Lesson ${SKILLS[q.skill].topic}.${SKILLS[q.skill].lesson}. ${MODE[q.mode]}, ${marksTxt(q.marks)}</small></span></summary><div class="in"><div class="stem" style="margin-top:10px">${q.stim}</div>${q.fig}${q.parts.map((p) => previewPart(q, p)).join("")}<div class="acts"><button class="go line" data-swap="${i}">Swap this question</button></div></div></details>`).join("")}</div>`;

  /* ---------- handing in, and the teacher's results page ---------- */
  const followUp = (s) => { Object.assign(HW, { on: [s], mode: SKILLS[s].sa.length ? "sa" : "mc", n: 5, title: `Follow-up: ${S8.plain(SKILLS[s].name)}`, due: "", vary: false }); HW.qs = build(HW.on, HW.mode, HW.n); homeworkAt = true; go("#homework"); };
  let homeworkAt = false;
  const teachBack = `<button class="back" data-go="#teacher">‹ Teacher page</button>`;
  const HAND = S8.handin({ followUp, lessonName, teachBack, page, load, save, esc, readHw, me, meDone, meCard, pct, fmt, ansOf, dueTxt, SKILLS, CLASSES });

  const EXTRA = S8.extra({ catchRow: () => STUDY.catchRow(), catchDone: (s) => STUDY.catchDone(s), teachBack, $, $$, app, over, load, save, list, page, go, esc, me, begin, beginExam, build, forSkill, skillPct, skillsOf, lessonName, hashOf, altOf, nextStep, readHw, hwAll, hwId, dueTxt, coversQ, placeOf, padOf, keyFace, seen, ask, solHTML, previewPart, copyTxt, fullLink, sumM, marksTxt, scored, store, answered, pct, KEYNAME, TYPE, IN_FRAME, FILE, altOpen, altWhere, altName, sealed: (t, n) => STUDY.sealed(t, n), now: () => ({ set, Q }) });
  const STUDY = S8.study({ learnHTML, begin, teachBack, $, $$, app, over, load, save, list, page, go, esc, pct, skillPct, forSkill, skillsOf, lessonName, hashOf, altOf, nameOf, readHw, hwAll, hwId, hwMine, hwHash, sent, ask, coversQ, marksTxt, outOf, chooser, toPaper: (h) => toPaper(h), tidy: (h) => keep(h), paperTop: (...x) => paperTop(...x), today: () => today(), TYPE, ABC, KEYS });

  /* ---------- printing ---------- */
  const today = (t = Date.now()) => new Date(t).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
  const paperTop = (h, sub, date, blank) => { const x = blank ? {} : me(), f = (l, z) => `<span>${l}${z ? `: ${esc(z)}` : ""}</span>`; return `<div class="top2"><h1>${h}</h1><div>${sub}</div><div class="who">${f("Name", x.n)}${f("Date", date)}${f("Class", x.c)}${f("Teacher", x.t)}</div></div>`; };
  /* room to write an answer */
  const space = (p) => (p.kind === "sel" ? `<div>${p.opts.map((o) => `<span style="display:inline-block">☐ ${o}</span>`).join(" &nbsp; &nbsp; ")}</div>` : p.kind === "mc" ? `<div class="os">${p.opts.map((o, i) => `<div><b>${ABC[i]}</b> &nbsp;${o.t}</div>`).join("")}</div>` : p.kind === "draw" ? S8.sketch.svg(p, "") : p.kind === "fill" ? S8.fill.show(p) : `<div class="ln"></div>`.repeat(p.kind === "txt" ? 1 + p.marks : p.marks + 1)) + (p.unit && !["draw", "fill"].includes(p.kind) ? `<div class="pu">${p.unit}</div>` : "");
  /* the answer that the student gave, and its marks */
  function mine(p, k, a, r) {
    const got = p.kind === "mc" || p.kind === "sel" ? a !== undefined && a !== "" : answered(a), typed = () => { const h = seen(a, p).replace(/^Reads as /, ""); const has = (u) => String(a).replace(/\s/g, "").includes(String(u).replace(/<[^>]+>|\s/g, "")); return `${p.pre ? (has(p.pre) ? "" : p.pre + " ") : p.kind === "pm" ? `${S8.v(p.x || "x")} = ` : ""}<b>${h || esc(a)}</b>${p.unit && !has(p.unit) ? (/^[°%]/.test(p.unit) ? "" : " ") + p.unit : ""}`; };
    const h = !got ? "No answer given" : p.kind === "mc" ? `<b>${ABC[a]}</b> &nbsp;${p.opts[a].t}` : p.kind === "sel" ? `<b>${p.opts[a]}</b>` : p.kind === "draw" ? S8.sketch.svg(p, a) : p.kind === "fill" ? S8.fill.html(p, a, k, r) : p.kind === "txt" ? esc(a).replace(/\n/g, "<br>") : typed();
    return `${p.kind === "mc" ? `<div class="os">${p.opts.map((o, i) => `<div><b>${ABC[i]}</b> &nbsp;${o.t}</div>`).join("")}</div>` : ""}<div class="mine ${!r || r[k].m === null ? "w" : r[k].m === p.marks ? "g" : ""}"><div><span class="k">My answer:</span> ${h}</div><span class="mks">${r && r[k].m !== null ? outOf(r[k].m, p.marks) : "Not marked yet"}</span></div>`;
  }
  /* o.split: where Part B of an ALT starts. o.ans and o.res: a finished set, printed with the student's answers and marks.
     o.hw: homework, so the title and due date go at the top. o.noSols: leave out the worked solutions. o.blank: leave the name lines empty */
  function printSet(id, title, qs, o = {}) {
    const A = altOf(id), tot = (L) => L.reduce((a, q) => a + q.marks, 0), got = o.res ? o.res.reduce((a, r) => a + sumM(r || []), 0) : 0; let mode = "";
    const head = (q, i) => { const part = o.split ? (i === 0 ? `<h2>Part A: ${MODE.sa.toLowerCase()}. No calculator. ${marksTxt(tot(qs.slice(0, o.split)))}, ${A.sa.minutes} minutes.</h2>` : i === o.split ? `<h2 class="newp">Part B: calculator allowed. ${marksTxt(tot(qs.slice(o.split)))}, ${A.minutes} minutes.</h2>` : "") : "", kind = q.mode === mode || (o.split && q.mode === "sa") ? "" : `<h2>${MODE[q.mode]}${o.split ? "" : ` (${CALC(q.mode).toLowerCase()})`}</h2>`; mode = q.mode; return part + kind; };
    toPaper(`${paperTop(o.hw || o.own ? title : A ? A.name : `Lesson ${id}: ${lessonName(id)}`, `${o.hw ? `Homework. ${coversQ(qs)}${o.hw.due ? `. Due ${dueTxt(o.hw.due)}` : ""}` : o.own ? "Mixed skills" : title}. ${o.res ? `Score: ${outOf(got, tot(qs))} (${pct(got, tot(qs))}%)` : `Total: ${marksTxt(tot(qs))}`}`, o.res ? today() : "", o.blank)}${qs.map((q, i) => `<div class="pq">${head(q, i)}<div><span class="n">Question ${i + 1}</span> (${marksTxt(q.marks)})</div><div class="pl">${q.stim}</div>${q.fig}${q.parts.map((p, k) => `<div class="pt">${p.label ? `<b>${p.label}</b> &nbsp;` : ""}<span class="pl">${p.prompt}</span>${p.kind === "draw" ? "" : S8.form(q, p) ? ` <i class="pl">${S8.form(q, p)}</i>` : ""}${o.res ? mine(p, k, o.ans[i][k], o.res[i]) : space(p)}</div>`).join("")}</div>`).join("")}
      ${o.noSols ? "" : `<div class="sols"><h1>Worked solutions</h1>${qs.map((q, i) => `<div class="ps"><b>Question ${i + 1}</b>${q.parts.map((p) => `<div>${p.label ? `<b>${p.label}</b> ` : ""}${p.kind === "txt" ? S8.lines([p.model]) : `${p.kind === "draw" ? S8.sketch.svg(p, "", { show: 1 }) : p.kind === "fill" ? S8.fill.show(p, true) : `<b>${p.kind === "mc" ? ABC[p.c] + ": " : ""}${ansOf(p)}</b>`}${S8.lines(p.sol)}`}</div>`).join("")}</div>`).join("")}</div>`}`);
  }
  /* My results on paper: marks for each topic, then each skill that was tried, then the skills to work on */
  /* a column graph for paper: all topics together, then each topic, without and with a calculator. Drawn as a picture, so its colours always print */
  function resultsGraph(R) {
    const G = [["All topics", R], ...COURSE.map((t) => [`Topic ${t.n}`, R.filter((r) => SKILLS[r.s].topic === t.n)])].map(([n, L]) => [n, [total(L.filter(noCalc)), total(L.filter((r) => !noCalc(r)))]]), W = 720, L0 = 44, T = 34, H = 170, gap = (W - L0 - 6) / G.length, y = (p) => T + H * (1 - p / 100), C = ["#1f3864", "#ffd95a"], N = ["No calculator", "Calculator"], tx = (x, yy, t, o = "") => `<text x="${x.toFixed(1)}" y="${yy.toFixed(1)}" ${o}>${t}</text>`;
    const said = G.map(([n, P]) => `${n}: ${P.map(([m, o], i) => `${N[i].toLowerCase()} ${o ? `${pct(m, o)}%` : "not tried"}`).join(", ")}`).join(". ");
    return `<svg class="rgraph" viewBox="0 0 ${W} ${T + H + 28}" role="img" aria-label="Column graph of results. ${said}." font-family="Arial, Helvetica, sans-serif" font-size="13" text-anchor="middle" fill="#111">${N.map((n, i) => `<rect x="${L0 + i * 130}" y="4" width="13" height="13" fill="${C[i]}" stroke="#1f3864"/>${tx(L0 + 19 + i * 130, 15, n, 'text-anchor="start"')}`).join("")}
      ${[0, 25, 50, 75, 100].map((p) => `<line x1="${L0}" x2="${W - 6}" y1="${y(p)}" y2="${y(p)}" stroke="${p ? "#cdd3de" : "#111"}"/>${tx(L0 - 6, y(p) + 4.5, `${p}%`, 'text-anchor="end" font-size="12"')}`).join("")}
      ${G.map(([n, P], j) => { const x = L0 + gap * (j + 0.5), none = !P[0][1] && !P[1][1]; return (none ? tx(x, y(0) - 6, "Not tried", 'font-size="12" fill="#555"') : P.map(([m, o], i) => { const p = o ? pct(m, o) : 0, cx = x + (i ? 17 : -17); return o ? `<rect x="${(cx - 14).toFixed(1)}" y="${y(p).toFixed(1)}" width="28" height="${(H * p / 100).toFixed(1)}" fill="${C[i]}" stroke="#1f3864"/>${tx(cx, y(p) - 4, `${p}%`, 'font-size="12" font-weight="700" stroke="#fff" stroke-width="3" paint-order="stroke"')}` : ""; }).join("")) + tx(x, y(0) + 18, n, j ? "" : 'font-weight="700"'); }).join("")}</svg>`;
  }
  function resultsSheet() {
    const R = list("results").filter((r) => SKILLS[r.s]), cell = ([m, n]) => (n ? `<b>${pct(m, n)}%</b> (${fmt(m)}/${fmt(n)})` : "Not tried"), two = (L) => [L.filter(noCalc), L.filter((r) => !noCalc(r)), L].map((x) => `<td class="n">${cell(total(x))}</td>`).join(""), tried = Object.keys(SKILLS).filter((s) => forSkill(s).length);
    const low = tried.filter((s) => forSkill(s).length >= 4 && skillPct(s) < 80).sort((a, b) => skillPct(a) - skillPct(b)).slice(0, 10), row = (s) => `<tr><td>${SKILLS[s].name}</td><td class="n"><b>${skillPct(s)}%</b></td><td class="n">${forSkill(s).length}</td></tr>`;
    return paperTop("My results", "8 SEAL Maths. All questions finished on this device.", today()) + (!R.length ? "<p>No results yet.</p>" : `<h2>Results so far</h2>${resultsGraph(R)}<table class="rtab highp"><tr>${highText().map(([k]) => `<th>${k}</th>`).join("")}</tr><tr>${highText().map(([, x, line, none]) => `<td>${x ? `<b>${SKILLS[x.s].topic}.${SKILLS[x.s].lesson} ${SKILLS[x.s].name}</b><br>${line}` : none}</td>`).join("")}</tr></table><h2>Results by topic</h2><table class="rtab"><tr><th>Topic</th><th class="n">No calculator</th><th class="n">Calculator</th><th class="n">All</th></tr>${COURSE.map((t) => `<tr><td>${t.n}. ${t.name}</td>${two(R.filter((r) => SKILLS[r.s].topic === t.n))}</tr>`).join("")}<tr class="all"><td>All topics</td>${two(R)}</tr></table>
      ${low.length ? `<h2>Skills to work on</h2><table class="rtab"><tr><th>Skill</th><th class="n">Recent score</th></tr>${low.map((s) => `<tr><td>${SKILLS[s].topic}.${SKILLS[s].lesson} ${SKILLS[s].name}</td><td class="n"><b>${skillPct(s)}%</b></td></tr>`).join("")}</table>` : ""}
      <h2>Results by lesson and skill</h2><p>Score uses the last 15 questions on each skill. Done is the number of questions finished. Students mark their own written answers.</p><div class="lcols">${Object.keys(LEARN).filter((id) => LEARN[id].skills.some((s) => forSkill(s).length)).map((id) => { const L = LEARN[id].skills, did = L.filter((s) => forSkill(s).length); return `<table class="rtab"><tr><th>${id} ${lessonName(id)}</th><th class="n">Score</th><th class="n">Done</th></tr>${did.map(row).join("")}${did.length < L.length ? `<tr><td colspan="3">${L.length - did.length} skill${L.length - did.length === 1 ? "" : "s"} not tried yet</td></tr>` : ""}</table>`; }).join("")}</div>`);
  }
  /* send a page to the printer. Inside the preview printing is blocked, so show the page on the screen instead */
  function toPaper(html) {
    const P = $("#print"); P.innerHTML = keep(html); if (!IN_FRAME) return window.print();
    const y = window.scrollY, B = document.body; B.classList.add("paperview"); const z = Math.min(1, window.innerWidth / 830); P.style.zoom = z; P.style.paddingTop = `${90 / z}px`; top();
    over.innerHTML = `<div class="pvtop"><span><b>This is what prints.</b> The printer itself works once the site is online.</span><button class="go" data-x>Close</button></div>`; const b = $("[data-x]", over); b.focus();
    b.onclick = () => { over.innerHTML = ""; B.classList.remove("paperview"); P.innerHTML = ""; P.removeAttribute("style"); window.scrollTo(0, y); };
  }

  /* ---------- teacher preview: every question type with its solution. Add #preview to the address ---------- */
  const PV = { mode: "", show: true };
  function previewPart(q, p) {
    const opts = p.kind === "mc" ? `<div class="opts">${p.opts.map((o, i) => `<div class="opt ${i === p.c ? "right" : ""}"><span class="L">${ABC[i]}</span><span>${o.t}${o.why ? `<small class="an"><br>${o.why}</small>` : ""}</span></div>`).join("")}</div>` : p.kind === "sel" ? `<p>${p.opts.join(" &nbsp; | &nbsp; ")}</p>` : "";
    return `<div class="part ${q.parts.length === 1 ? "solo" : ""}"><div class="pp">${p.label ? `<b>${p.label}</b>` : ""}<span class="x">${p.prompt}</span></div>${ask(q, p)}${p.kind === "draw" ? S8.sketch.svg(p, "", { show: 1 }) : p.kind === "fill" ? S8.fill.show(p) : ""}${opts}<div class="an">${p.kind === "txt" || p.kind === "fill" ? "" : `<p><b>Answer: ${p.kind === "mc" ? ABC[p.c] : ansOf(p)}</b></p>`}${solHTML(p)}${p.kind === "txt" && S8.ticks(q, q.parts.indexOf(p)) ? S8.tickShow(S8.ticks(q, q.parts.indexOf(p))) : ""}</div></div>`;
  }
  function preview(id = Object.keys(LEARN)[0]) {
    if (!LEARN[id]) return home(); const [t] = id.split("."), ids = Object.keys(LEARN).filter((x) => x.split(".")[0] === t), KN = [["", "All"], ["sa", "Short"], ["mc", "Multiple choice"], ["er", "Extended"]];
    const show = S8.MODES.filter((m) => !PV.mode || m === PV.mode), L = LEARN[id].skills.map((s) => SKILLS[s]), n = L.reduce((a, S) => a + show.reduce((b, m) => b + S[m].length, 0), 0);
    page(`${teachBack}<h1 class="page">Question preview</h1><p class="lead">One example of every question type. This page is for teachers.</p>
      <div class="pvbar"><b>Topic</b><div class="qnav">${COURSE.filter((c) => LEARN[c.n + ".1"]).map((c) => `<button data-go="#preview-${c.n}.1" aria-label="Topic ${c.n}: ${esc(c.name)}" aria-current="${String(c.n) === t}">${c.n}</button>`).join("")}</div>
      <b>Lesson</b><div class="qnav">${ids.map((x) => `<button data-go="#preview-${x}" aria-label="Lesson ${x}: ${esc(lessonName(x))}" aria-current="${x === id}">${x.split(".")[1]}</button>`).join("")}</div>
      <b>Type</b><div class="qnav">${KN.map(([m, w]) => `<button data-pvmode="${m}" aria-current="${m === PV.mode}">${w}</button>`).join("")}</div></div>
      <h2 class="sec">Lesson ${id}: ${lessonName(id)}<small>${n} question type${n === 1 ? "" : "s"}</small></h2><div class="acts"><button class="go line" id="pvans">${PV.show ? "Hide answers" : "Show answers"}</button><button class="go" id="new">New numbers</button></div>
      <div id="pvlist" class="${PV.show ? "" : "noans"}">${L.map((S) => `<h2 class="sec">${code(S)}: ${S.name}</h2>${show.map((m) => S[m].map((g) => { const q = make(S.id, g.id, S8.newSeed()); return `<div class="qcard" data-type="${g.id}"><div class="qhead"><span class="pill ${m === "sa" ? "y" : "n"}">${MODE[m]}. ${CALC(m)}</span><span class="mk">${marksTxt(q.marks)}</span></div><div class="stem">${q.stim}</div>${q.fig}${q.parts.map((p) => previewPart(q, p)).join("")}</div>`; }).join("")).join("") || `<p class="lead">This skill has no questions of this kind.</p>`}`).join("")}</div>`);
    $("#new").onclick = () => preview(id); $$("[data-pvmode]").forEach((b) => { b.onclick = () => { PV.mode = b.dataset.pvmode; preview(id); }; });
    $("#pvans").onclick = (e) => { PV.show = !PV.show; $("#pvlist").classList.toggle("noans", !PV.show); e.target.textContent = PV.show ? "Hide answers" : "Show answers"; };
  }

  /* ---------- clicks, typing and pages ---------- */
  app.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset; if (EXTRA.click(d, b) || STUDY.click(d, b)) return; if (d.see) return seeSkill(d.see);
    if (d.go) return go(d.go);
    if (d.review) return chooser(d.lesson, "", false, { title: b.querySelector("b").textContent, skills: LEARN[d.lesson].review.flatMap((x) => LEARN[x].skills) });
    if (d.weak) { const W = weakest(d.weak); return chooser(d.weak, "", false, { title: "My weakest skills", skills: W }); }
    if ("choose" in d) return chooser(d.lesson, d.choose);
    if (d.exam) return beginExam(d.exam);
    if (d.jumpq) { if (leave()) { set.i = +d.jumpq; store(); showQ(); } return; }
    if (b.id === "prev") { set.i--; store(); return showQ(); }
    if (b.id === "enext") { if (!leave()) return; if (set.i === set.split - 1 || set.i === Q.length - 1) return confirmEnd(); set.i++; store(); return showQ(); }
    if (b.id === "flag") return flag(); if (b.id === "write") return startWriting(); if (d.altgo) return altGo(d.altgo);
    if (b.id === "partb") { set.wait = false; set.i = set.split; set.start = set.seen = Date.now(); store(); return showQ(); }
    if ("paper" in d) return printSet("exam", "Practice exam", examSet());
    if (d.altpaper) { const { qs, split } = altSet(d.altpaper); return printSet(d.altpaper, "Practice ALT", qs, { split }); }
    if (d.work) return printSet(set.lesson, set.title, Q, { split: set.split, hw: set.hw, own: set.home, ...(d.work === "mine" ? { ans: set.ans, res: set.res } : {}) });
    if (d.sheet) return chooser(d.sheet, "", true);
    if (d.video) { b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.video}?rel=0&autoplay=1" title="${esc(d.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; return; }
    if (d.sim) return similar(d.sim.split(",").map(Number));
    if (b.id === "check") return check(false);
    if (b.id === "show") return check(true);
    if (b.id === "next") { if (set.i === Q.length - 1) { if (set.sub) return goBack(); set.done = true; store(); return results(); } set.i++; store(); return showQ(); }
    if (d.self !== undefined) { const j = +d.q, r = set.res[j][+d.p], C = S8.ticks(Q[j], +d.p); r.m = +d.self; if (C) r.tk = r.m ? S8.tickAll(C) : []; marked(j, `[data-self="${d.self}"][data-p="${d.p}"][data-q="${d.q}"]`); return; }
    if (d.o !== undefined) { set.ans[set.i][+d.p] = +d.o; store(); $$(`.opt[data-p="${d.p}"]`).forEach((x) => { const on = x === b; x.classList.toggle("sel", on); x.setAttribute("aria-pressed", on); }); const w = $("#w" + d.p); if (w) w.hidden = true; return; }
    if (d.pen) return penKey(d.pen, +d.for);
    if (d.key) { const x = $(`input[data-p="${d.for}"]`), s = x.selectionStart, z = x.selectionEnd; x.value = x.value.slice(0, s) + d.key + x.value.slice(z); x.focus(); x.setSelectionRange(s + d.key.length, s + d.key.length); set.ans[set.i][+d.for] = x.value; store(); showSeen(d.for, x.value); }
  });
  /* save a mark that a student gave, then show the page again at the same place */
  function marked(j, focus) {
    if (scored(set.res[j])) log(j); store(); if (set.done) { const y = window.scrollY, open = $$("details.fold").map((x) => x.open); results(); $$("details.fold").forEach((x, i) => { x.open = open[i]; }); window.scrollTo(0, y); } else showQ(true); const f = $(focus); if (f) f.focus({ preventScroll: true });
  }
  app.addEventListener("change", (e) => { const d = e.target.dataset; if (!d.tk || !set) return; const j = +d.q, k = +d.p, r = set.res[j][k], C = S8.ticks(Q[j], k), on = $$(`[data-tk][data-p="${k}"][data-q="${j}"]`).filter((x) => x.checked).map((x) => x.dataset.tk); r.tk = on; r.m = S8.tickMark(C, on); marked(j, `[data-tk="${d.tk}"][data-p="${k}"][data-q="${j}"]`); });
  app.addEventListener("input", (e) => { const p = e.target.dataset.p; if (p === undefined || !set || e.target.dataset.tk) return; const cell = e.target.dataset.b; if (cell !== undefined) { const L = S8.fill.read(Q[set.i].parts[+p], set.ans[set.i][+p]) || []; for (let i = 0; i < Q[set.i].parts[+p].B.length; i++) L[i] = L[i] || ""; L[+cell] = e.target.value; set.ans[set.i][+p] = L.some((x) => x.trim()) ? JSON.stringify(L) : ""; } else set.ans[set.i][+p] = e.target.value; store(); if (cell === undefined) showSeen(p, e.target.value); const w = $("#w" + p); if (w) w.hidden = true; });
  app.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input[data-p]")) { e.preventDefault(); const I = $$("input[data-p]:not(:disabled)"), n = I[I.indexOf(e.target) + 1]; if (n && !n.value) n.focus(); else if (set.exam) $("#enext").click(); else check(false); } });
  const showSeen = (k, a) => { const x = $("#see" + k); if (x) x.innerHTML = seen(a, Q[set.i].parts[k]); };
  function route() {
    over.innerHTML = ""; document.body.classList.remove("paperview"); const h = location.hash || "#home"; let m;
    if ((m = h.match(/^#lesson-(\d+\.\d+)$/))) return lesson(m[1]);
    if (h.startsWith("#hw/")) return hwPage(h); if (STUDY.route(h) || EXTRA.route(h)) return; if (h === "#homework") return homework(); if (h === "#class") return HAND.classPage(); if (h === "#links") return linksPage(); if (h === "#quiz") return quiz(); if (h === "#scores") return scores(); if (h === "#exam") return examPage(); if ((m = h.match(/^#preview(?:-(\d+\.\d+))?$/))) return preview(m[1]); if ((m = h.match(/^#(alt-\d+)$/)) && altOf(m[1])) return altPage(m[1]); home();
  }
  /* a practice ALT that was started before Release 12 */
  { const s = load("set", null); if (s && s.exam && !s.sub && !s.uid && Array.isArray(s.items) && Array.isArray(s.res)) { s.uid = Date.now(); keepAlt(s); save("set", s); } }
  window.addEventListener("hashchange", route); route();
})();
