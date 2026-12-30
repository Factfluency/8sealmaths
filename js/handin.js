/* Handing in homework, and the teacher's results page.
   The student's page fills in a link to the teacher's Microsoft Form, and the student presses Submit there. This site sends nothing itself.
   The results page reads the form's Excel file inside the browser. The file is not uploaded or saved.
   The Answers box holds: H1 ~ due date ~ questions (as in the homework link) ~ marks ~ one answer for each part. Marks: - between questions, _ between parts. */
S8.handin = function (K) {
  "use strict";
  const { page, load, save, esc, readHw, me, meDone, meCard, pct, fmt, ansOf, dueTxt, SKILLS, CLASSES, followUp, lessonName } = K, ABC = "ABCDEFGH";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], sum = (a) => a.reduce((x, y) => x + y, 0), norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  const LONGEST = 1720; /* the longest form link that has been tested with a school account */

  /* ---------- the form ---------- */
  const NEED = ["NAME", "CLASS", "TEACHER", "HOMEWORK", "SCORE", "ANSWERS"];
  const FORM = (() => { try { const u = new URL(window.FORM_LINK), id = u.searchParams.get("id"), q = {}; if (u.protocol !== "https:" || !/^(forms\.cloud\.microsoft|forms\.office\.com|forms\.microsoft\.com)$/.test(u.hostname)) return null; u.searchParams.forEach((v, k) => { const w = v.trim().toUpperCase().replace(/^ANSWER$/, "ANSWERS"); if (NEED.includes(w)) q[w] = k; }); return id && NEED.every((n) => q[n]) ? { base: `${u.origin}${u.pathname}?id=${encodeURIComponent(id)}`, q } : null; } catch (e) { return null; } })();
  const enc = (s) => encodeURIComponent(s).replace(/'/g, "%27");
  /* one part's answer. Multiple choice sends the number of the choice. A graph or table is too long to send, so it sends * */
  const short = (p, a) => (a === undefined || a === null || a === "" ? "" : p.kind === "draw" || p.kind === "fill" ? "*" : String(a).replace(/~/g, "-").replace(/\s+/g, " ").trim() || "");
  function formUrl(set, Q) {
    const h = readHw(set.hw.hash), x = me(), got = sum(set.res.map((r) => sum(r.map((z) => z.m || 0)))), of = sum(Q.map((q) => q.marks));
    const A = Q.flatMap((q, i) => q.parts.map((p, k) => short(p, set.ans[i][k]))), head = ["H1", h.due || 0, set.hw.code || h.id, set.res.map((r) => r.map((z) => z.m || 0).join("_")).join("-")];
    const url = () => FORM.base + [["NAME", x.n], ["CLASS", x.c], ["TEACHER", x.t], ["HOMEWORK", h.title], ["SCORE", `${fmt(got)} out of ${of}`], ["ANSWERS", [...head, ...A].join("~")]].map(([k, v]) => `&${FORM.q[k]}=${enc(v)}`).join("");
    /* if the link is too long, leave out the longest answers. The marks always go */
    while (url().length > LONGEST) { let j = -1; A.forEach((a, i) => { if (enc(a).length > 1 && (j < 0 || enc(a).length > enc(A[j]).length)) j = i; }); if (j < 0) break; A[j] = "*"; }
    return url();
  }
  /* the card at the end of a finished homework */
  const card = (set, todo) => (!FORM || !set.hw || set.sub ? "" : `<div class="card next hand"><h2>Hand in your homework</h2>${todo ? "<p>Give yourself marks for your written answers first. They are listed below.</p>" : `<p>This opens a form with your name, marks and answers filled in. Sign in with your school account if it asks, then press <b>Submit</b> on the form.</p><a class="go" id="hand" target="_blank" rel="noopener" href="#">Hand in my homework</a><p id="handmsg" role="status">${set.handed ? handed(set.handed) : ""}</p>${meDone() ? "" : meCard(true)}`}</div>`);
  const handed = (t) => `You opened the form on ${new Date(t).toLocaleString("en-AU", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}. Your homework is only handed in if you pressed Submit.`;
  function wire(set, Q, store) {
    const a = $("#hand"); if (!a) return; if (meDone()) a.href = formUrl(set, Q);
    a.onclick = (e) => { if (!meDone()) { e.preventDefault(); $("#handmsg").textContent = "Save your name, class and teacher first."; const f = $("#me"); if (f) f.open = true; return; } a.href = formUrl(set, Q); set.handed = Date.now(); store(); $("#handmsg").textContent = "Now press Submit on the form. Your homework is not handed in until you do."; };
  }

  /* ---------- reading the Excel file: a zip of XML pages ---------- */
  async function unzip(buf) {
    const d = new DataView(buf), n = buf.byteLength, F = {}; let e = n - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error("zip");
    let o = d.getUint32(e + 16, true); for (let i = d.getUint16(e + 10, true); i > 0; i--) {
      const L = d.getUint16(o + 28, true), name = new TextDecoder().decode(new Uint8Array(buf, o + 46, L)), z = d.getUint32(o + 42, true); F[name] = { how: d.getUint16(o + 10, true), at: z + 30 + d.getUint16(z + 26, true) + d.getUint16(z + 28, true), size: d.getUint32(o + 20, true) }; o += 46 + L + d.getUint16(o + 30, true) + d.getUint16(o + 32, true);
    }
    return async (name) => { const f = F[name]; if (!f) return null; const b = new Blob([new Uint8Array(buf, f.at, f.size)]), t = await new Response(f.how ? b.stream().pipeThrough(new DecompressionStream("deflate-raw")) : b).text(); return new DOMParser().parseFromString(t, "text/xml"); };
  }
  async function rows(buf) {
    const get = await unzip(buf), all = (x, t) => [...x.getElementsByTagNameNS("*", t)], text = (x) => all(x, "t").filter((t) => t.parentNode.localName !== "rPh").map((t) => t.textContent).join(""), ss = await get("xl/sharedStrings.xml"), S = ss ? all(ss, "si").map(text) : [], sh = await get("xl/worksheets/sheet1.xml"); if (!sh) throw Error("sheet");
    return all(sh, "row").map((r) => { const R = []; all(r, "c").forEach((c, i) => { const m = (c.getAttribute("r") || "").match(/^[A-Z]+/), at = m ? [...m[0]].reduce((a, l) => a * 26 + l.charCodeAt(0) - 64, 0) - 1 : i, v = all(c, "v")[0], t = c.getAttribute("t"); R[at] = t === "inlineStr" ? text(c) : !v ? "" : t === "s" ? S[+v.textContent] || "" : v.textContent; }); return R; });
  }
  /* one row of the file. Anything that did not come from this site gives null */
  function readAns(s) {
    const L = String(s || "").trim().split("~"); if (L[0] !== "H1" || L.length < 5) return null; const m = L[3].split("-").map((q) => q.split("_").map(Number)), due = L[1] === "0" ? "" : L[1]; let i = 4;
    const h = readHw(`#hw/${L[1]}/${L[2]}/x`); if (!h || m.length !== h.qs.length || L.length - 4 !== sum(m.map((q) => q.length)) || !m.every((q, j) => q.length === h.qs[j].parts.length && q.every((x, k) => x >= 0 && x <= h.qs[j].parts[k].marks))) return null;
    return { key: `${L[1]}/${L[2].replace(/^v[0-9a-z]+-/, "v0-")}`, code: `${L[1]}/${L[2]}`, due, m, a: m.map((q) => q.map(() => L[i++])) };
  }
  async function readFile(f) {
    const R = await rows(await f.arrayBuffer()), H = (R[0] || []).map((x) => norm(x || "").replace(/\u00a0/g, " ").trim()), col = (t) => H.findIndex((x) => x === t || x === t + "1"), names = H.map((x, i) => (/^name\s*\d*$/.test(x) ? i : -1)).filter((i) => i >= 0), C = { n: names[names.length - 1], acc: names.length > 1 ? names[0] : -1, mail: col("email"), end: col("completion time"), c: col("class"), t: col("teacher"), hw: col("homework"), s: col("score"), a: H.findIndex((x) => /^answers?1?$/.test(x)) };
    if (C.n === undefined || C.hw < 0 || C.a < 0) throw Error("columns"); const out = [], g = (r, i) => (i < 0 ? "" : String(r[i] || "").trim()); let bad = 0;
    R.slice(1).forEach((r) => { if (!r.some((x) => x)) return; const x = readAns(g(r, C.a)); if (!x) { bad++; return; } const d = +g(r, C.end); out.push({ ...x, n: g(r, C.n) || g(r, C.acc) || "No name", acc: g(r, C.acc), mail: norm(g(r, C.mail)), c: g(r, C.c), t: g(r, C.t), title: g(r, C.hw), score: g(r, C.s), end: d > 40000 ? new Date(Math.round((d - 25569) * 864e5)) : null }); });
    return { rows: out, bad, name: f.name };
  }

  /* ---------- the teacher's results page ---------- */
  const V = { file: null, hw: "", cls: "", view: "one", sel: "", sk: "", msg: "", paper: "", extra: null };
  const kept = () => { const x = load("cls", {}) || {}; return { list: Array.isArray(x.list) ? x.list.map(String) : [], paper: Array.isArray(x.paper) ? x.paper.filter((p) => p && p.key && p.n && Array.isArray(p.q)) : [] }; };
  const day = (d) => d.toISOString().slice(0, 10), when = (d) => d.toLocaleString("en-AU", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const hwOf = (() => { const M = {}; return (k) => { if (!(k in M)) M[k] = readHw(`#hw/${k}/x`); return M[k]; }; })();
  /* every homework, with one record for each student: marks typed in by the teacher come first, then the latest hand in */
  function gather() {
    const Y = kept(), all = {}, F = V.file ? V.file.rows : [], add = (k, title, due) => (all[k] = all[k] || { key: k, title, due, by: {} }), P = {};
    /* two students can type the same name, such as Sam. The school account keeps them apart, so neither one loses marks */
    const acct = (r) => (/@/.test(r.mail || "") ? r.mail : r.acc && norm(r.acc) !== "anonymous" ? norm(r.acc) : "");
    const who = (r) => {
      const n = norm(r.n), k = acct(r), I = Object.keys(P), L = I.filter((id) => P[id].n === n || norm(P[id].name) === n), hit = k ? L.find((id) => P[id].k === k) || L.find((id) => !P[id].k) : L[0];
      const id = hit || (L.length && n.includes(" ") ? "" : r.acc && I.find((x) => P[x].n === norm(r.acc) && (P[x].listed || !n.includes(" ") || n.split(" ")[0] === P[x].n.split(" ")[0]))) || (L.length ? `${n}|${k}` : n);
      if (!P[id]) P[id] = { id, n, name: r.n, c: r.c || "" }; if (k && !P[id].k) { P[id].k = k; P[id].acc = r.acc || r.mail; } return id;
    };
    Y.list.forEach((n) => { P[who({ n, c: "" })].listed = true; });
    F.forEach((r) => { const h = add(r.key, r.title, r.due), id = who(r), old = h.by[id]; if (r.c) P[id].c = r.c; h.by[id] = { ...r, q: r.m.map(sum), tries: old ? old.tries + 1 : 1 }; });
    Object.values(P).filter((p, i, A) => p.acc && A.some((x) => x !== p && norm(x.name) === norm(p.name))).forEach((p) => { p.name = `${p.name} (${p.acc})`; });
    Y.paper.forEach((p) => { if (!hwOf(p.key) || p.q.length !== hwOf(p.key).qs.length) return; const h = add(p.key, p.title, p.key[0] === "0" ? "" : p.key.split("/")[0]), id = who(p); h.by[id] = { q: p.q, paper: true, n: p.n }; });
    if (V.extra) add(V.extra.key, V.extra.title, V.extra.due);
    const S = Object.values(P).filter((p) => !V.cls || p.c === V.cls || (!p.c && V.cls !== "Other")).sort((a, b) => a.name.localeCompare(b.name));
    return { H: Object.values(all).sort((a, b) => (b.due || "0").localeCompare(a.due || "0")), S };
  }
  const tone = (m, o) => (m >= o ? "k2" : m > 0 ? "k1" : "k0"), tag = (m, o) => `<span class="mk ${tone(m, o)}">${fmt(m)} / ${o}</span>`, tot = (h) => sum(h.qs.map((q) => q.marks));
  const said = (p, a) => (a === "" ? "No answer" : a === "*" ? "Not sent" : p.kind === "mc" ? (p.opts[+a] ? `${ABC[+a]}: ${p.opts[+a].t}` : esc(a)) : p.kind === "sel" ? p.opts[+a] || esc(a) : esc(a) + (p.unit && !a.includes(p.unit) ? ` ${p.unit}` : ""));

  function classPage() {
    const { H, S } = gather(), Y = kept(), cur = H.find((h) => h.key === V.hw) || H[0], y = window.scrollY, again = !!$("#cfile"); if (cur) V.hw = cur.key;
    page(`${K.teachBack}<h1 class="page">Homework results</h1><p class="lead">For teachers. Choose the Excel file from your Microsoft Form to see how each student went.</p>
      <div class="card"><div class="acts wrapx" style="margin-top:0"><label class="go ${V.file ? "line" : ""} filego"><input type="file" id="cfile" accept=".xlsx"><span>${V.file ? "Choose a newer file" : "Choose the Excel file"}</span></label><button class="go line" data-go="#homework">Set homework</button></div><p id="cmsg" role="status" class="lead">${V.msg}</p>
      ${V.file ? "" : `<p class="pnote">In Microsoft Forms, open your homework form, go to its responses and open them in Excel. Download that file, then choose it here. It holds every homework handed in so far, so you only need the newest one.</p>`}<p class="pnote">The file stays on your computer. It is not uploaded, and you choose it again next time.</p></div>
      ${cur ? (V.view === "skill" ? skillBoard(H, S, cur) : board(H, S, cur)) : ""}
      <details class="fold" id="cpaper" ${V.paper ? "open" : ""}><summary><span>Enter marks from paper<small>Or change the marks for work that was handed in online</small></span></summary><div class="in">${paperForm(H, S, cur)}</div></details>
      <details class="fold" id="clist"><summary><span>Class list<small>${Y.list.length ? `${Y.list.length} students` : "Add it to see who has not handed in"}</small></span></summary><div class="in"><label class="fld"><span>One name on each line</span><textarea id="cnames" rows="8">${esc(Y.list.join("\n"))}</textarea></label><p class="pnote">Use the names your students typed, or the names on their school accounts. The list is saved in this browser only.</p><button class="go" id="csave">Save the list</button></div></details>
      ${Y.list.length || Y.paper.length ? `<button class="txtb" id="cclear">Remove the class list and paper marks from this browser</button><div id="csure" hidden><p>This cannot be undone.</p><div class="acts"><button class="go line" id="cno">Keep them</button><button class="go navy" id="cyes">Remove them</button></div></div>` : ""}`);
    $("main").classList.add("wide"); if (again) window.scrollTo(0, y); events(H, S, cur);
  }
  const picks = (H, cur) => `<div class="cpick"><label class="fld"><span>Homework</span><select id="chw">${H.map((x) => `<option value="${esc(x.key)}" ${x === cur ? "selected" : ""}>${esc(x.title)}${x.due ? ` (due ${new Date(x.due + "T00:00Z").toLocaleDateString("en-AU", { timeZone: "UTC", day: "numeric", month: "short" })})` : ""}</option>`).join("")}</select></label><label class="fld"><span>Class</span><select id="ccls"><option value="">All</option>${CLASSES.map((c) => `<option ${V.cls === c ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>`;
  const views = (copy) => `<div class="acts wrapx cbar"><div class="seg">${[["one", "This homework"], ["all", "All homework"], ["skill", "By skill"]].map(([v, t]) => `<button data-cview="${v}" aria-pressed="${V.view === v}">${t}</button>`).join("")}</div>${copy ? `<button class="go line" id="ccopy">Copy marks for Excel</button>` : ""}</div>`;
  /* all homework added up by skill: marks and total for each student and skill */
  function skillBoard(H, S, cur) {
    const M = {}, by = {};
    H.forEach((h) => { const x = hwOf(h.key); S.forEach((s) => { const g = h.by[s.id]; if (!g) return; const mine = (M[s.id] = M[s.id] || {}); x.qs.forEach((q, i) => { const c = (mine[q.skill] = mine[q.skill] || [0, 0]), b = (by[q.skill] = by[q.skill] || [0, 0]); c[0] += g.q[i]; c[1] += q.marks; b[0] += g.q[i]; b[1] += q.marks; }); }); });
    const L = Object.keys(SKILLS).filter((k) => by[k]), got = (s, k) => (M[s.id] && M[s.id][k] ? pct(...M[s.id][k]) : null), low = [...L].sort((a, b) => pct(...by[a]) - pct(...by[b])), place = (k) => `${SKILLS[k].topic}.${SKILLS[k].lesson}`, tint = (p) => (p >= 80 ? "k2" : p >= 50 ? "k1" : "k0");
    if (!L.length) return `${picks(H, cur)}${views()}<p class="lead">No marks yet.</p>`;
    if (!V.sk || (V.sk[0] === "k" && !by[V.sk.slice(1)]) || (V.sk[0] === "s" && !S.some((s) => s.id === V.sk.slice(1)))) V.sk = "k" + low[0];
    const weak = low.filter((k) => pct(...by[k]) < 80).slice(0, 5); let D;
    if (V.sk[0] === "k") {
      const k = V.sk.slice(1), P = S.map((s) => [s, got(s, k)]).filter((x) => x[1] !== null).sort((a, b) => a[1] - b[1]), group = (t, f) => { const G = P.filter((x) => f(x[1])); return G.length ? `<p><b>${t}</b><br>${G.map(([s, p]) => `${esc(s.name)} (${p}%)`).join(", ")}</p>` : ""; };
      D = `<h2>${SKILLS[k].name}</h2><p class="pnote">Lesson ${place(k)}: ${lessonName(place(k))}</p><p>Class average: <b>${pct(...by[k])}%</b></p>${group("Needs help, below 50%", (p) => p < 50)}${group("Getting there, 50% to 79%", (p) => p >= 50 && p < 80)}${group("Going well, 80% or more", (p) => p >= 80)}<button class="go" data-follow="${esc(k)}">Make follow-up homework</button>`;
    } else {
      const s = S.find((x) => x.id === V.sk.slice(1)), P = L.map((k) => [k, got(s, k)]).filter((x) => x[1] !== null).sort((a, b) => a[1] - b[1]);
      D = `<h2>${esc(s.name)}</h2>${P.length ? `<p>Lowest first.</p>${P.map(([k, p]) => `<div class="cq two"><div><b>${SKILLS[k].name}</b><div>Lesson ${place(k)}</div></div><span class="mk ${tint(p)}">${p}%</span></div>`).join("")}` : "<p>No homework handed in yet.</p>"}`;
    }
    return `${picks(H, cur)}<div class="card teach"><h2>${weak.length ? "Skills to teach again" : "Every skill is at 80% or more"}</h2>${weak.map((k) => `<div class="hwrow"><span><b>${SKILLS[k].name}</b><small>Lesson ${place(k)}</small></span><b>${pct(...by[k])}%</b></div>`).join("")}<p class="pnote">From ${H.length === 1 ? "1 homework" : `all ${H.length} homework sets`}.</p></div>${views()}
      <div class="cres"><div class="cgrid" id="cgrid" tabindex="0" aria-label="Results by skill"><table><thead><tr><th class="name">Student</th>${L.map((k) => `<th class="hwn"><button data-sk="k${esc(k)}" aria-pressed="${V.sk === "k" + k}">${SKILLS[k].name}</button></th>`).join("")}</tr></thead><tbody>${S.map((s) => `<tr><th scope="row" class="name"><button data-sk="s${esc(s.id)}" aria-pressed="${V.sk === "s" + s.id}">${esc(s.name)}</button></th>${L.map((k) => { const p = got(s, k); return p === null ? `<td class="no">None</td>` : `<td><span class="c ${tint(p)}">${p}%</span></td>`; }).join("")}</tr>`).join("")}</tbody><tfoot><tr><th class="name">Class</th>${L.map((k) => `<td>${pct(...by[k])}%</td>`).join("")}</tr></tfoot></table></div><aside class="card" id="cdet">${D}</aside></div>`;
  }
  /* the marks that a student gave for written answers, out of all the marks for those parts. Marks typed in by the teacher are not counted */
  const wrote = (h) => sum(h.qs.map((q) => sum(q.parts.map((p) => (p.kind === "txt" ? p.marks : 0))))), selfOf = (h, r) => (r.m ? sum(h.qs.map((q, i) => sum(q.parts.map((p, k) => (p.kind === "txt" ? r.m[i][k] : 0))))) : null);
  function board(H, S, cur) {
    const h = hwOf(cur.key), T = tot(h), own = wrote(h), G = S.filter((s) => cur.by[s.id]), out = S.filter((s) => !cur.by[s.id]), avg = h.qs.map((q, i) => (G.length ? pct(sum(G.map((s) => cur.by[s.id].q[i])), q.marks * G.length) : null)), low = avg.indexOf(Math.min(...avg)), late = (r) => r.end && cur.due && day(r.end) > cur.due; if (!V.sel || (V.sel[0] === "q" && +V.sel.slice(1) >= h.qs.length) || (V.sel[0] === "s" && !S.some((s) => s.id === V.sel.slice(1)))) V.sel = "q" + Math.max(0, low);
    const nm = (s) => { const r = cur.by[s.id]; return `<th scope="row" class="name"><button data-sel="s${esc(s.id)}" aria-pressed="${V.sel === "s" + s.id}">${esc(s.name)}${V.view === "one" && r ? (r.paper ? " <small>typed in</small>" : late(r) ? " <small>late</small>" : "") : ""}</button></th>`; };
    const O = [...H].reverse(), one = () => `<table><thead><tr><th class="name">Student</th>${h.qs.map((q, i) => `<th><button data-sel="q${i}" aria-pressed="${V.sel === "q" + i}" aria-label="Question ${i + 1}">Q${i + 1}</button></th>`).join("")}<th>Total</th>${own ? "<th>Self-marked</th>" : ""}</tr></thead><tbody>${S.map((s) => { const r = cur.by[s.id]; return `<tr>${nm(s)}${r ? `${r.q.map((m, i) => `<td><span class="c ${tone(m, h.qs[i].marks)}">${fmt(m)}</span></td>`).join("")}<td><b>${fmt(sum(r.q))}/${T}</b></td>${own ? `<td>${selfOf(h, r) === null ? "" : `${fmt(selfOf(h, r))}/${own}`}</td>` : ""}` : `<td class="no" colspan="${h.qs.length + (own ? 2 : 1)}">Not handed in</td>`}</tr>`; }).join("")}</tbody><tfoot><tr><th class="name">Class</th>${avg.map((a) => `<td>${a === null ? "" : a + "%"}</td>`).join("")}<td></td>${own ? "<td></td>" : ""}</tr></tfoot></table>`;
    const every = () => `<table><thead><tr><th class="name">Student</th>${O.map((x) => `<th class="hwn"><button data-open="${esc(x.key)}">${esc(x.title)}</button></th>`).join("")}<th>Average</th></tr></thead><tbody>${S.map((s) => { const P = O.map((x) => (x.by[s.id] ? pct(sum(x.by[s.id].q), tot(hwOf(x.key))) : null)), D = P.filter((p) => p !== null); return `<tr>${nm(s)}${P.map((p) => (p === null ? `<td class="no">None</td>` : `<td><span class="c ${p >= 80 ? "k2" : p >= 50 ? "k1" : "k0"}">${p}%</span></td>`)).join("")}<td><b>${D.length ? Math.round(sum(D) / D.length) + "%" : ""}</b></td></tr>`; }).join("")}</tbody></table>`;
    return `${picks(H, cur)}
      <div class="csum"><div><b>${G.length} of ${S.length}</b><span>handed in</span></div><div><b>${G.length ? pct(sum(G.map((s) => sum(cur.by[s.id].q))), T * G.length) + "%" : "None"}</b><span>class average</span></div><div>${G.length ? (avg[low] < 100 ? `<b>Go over question ${low + 1}: ${SKILLS[h.qs[low].skill].name}</b><span>Students got ${avg[low]}% of its marks, the lowest here.</span>` : "<b>Full marks on every question</b>") : ""}<span>${out.length ? `Not handed in: ${out.map((s) => esc(s.name)).join(", ")}.` : ""}</span></div></div>
      ${views(true)}<p id="ccopied" class="pnote" role="status"></p>${own && V.view === "one" ? `<p class="hnote" style="margin:0 0 10px">Self-marked: marks that students gave themselves for written answers. They are part of the total. The site marked the rest.</p>` : ""}
      <div class="cres"><div class="cgrid" id="cgrid" tabindex="0" aria-label="Marks">${V.view === "one" ? one() : every()}</div><aside class="card" id="cdet">${detail(S, cur, h, G)}</aside></div>`;
  }
  function detail(S, cur, h, G) {
    const right = (p) => (["txt", "draw", "fill"].includes(p.kind) ? "" : `${p.kind === "mc" ? ABC[p.c] + ": " : ""}${ansOf(p)}`);
    if (V.sel[0] === "s") {
      const s = S.find((x) => x.id === V.sel.slice(1)), r = cur.by[s.id]; if (r && r.code) h = hwOf(r.code) || h; if (!r) return `<h2>${esc(s.name)}</h2><p>${esc(cur.title)} has not been handed in.</p><button class="go line" data-paper="${esc(s.name)}">Enter marks from paper</button>`; const want = `${fmt(sum(r.q))} out of ${tot(h)}`;
      return `<h2>${esc(s.name)}</h2><p>${want}. ${r.paper ? "You typed in these marks." : `Handed in ${r.end ? when(r.end) : ""}${r.tries > 1 ? `, ${r.tries} times. This is the latest` : ""}.${wrote(h) ? ` They gave themselves ${fmt(selfOf(h, r))} of the ${wrote(h)} mark${wrote(h) === 1 ? "" : "s"} for written answers.` : ""}`}</p>${r.acc && norm(r.acc) !== norm(r.n) ? `<p class="pnote">School account: ${esc(r.acc)}</p>` : ""}${r.score && r.score !== want ? `<div class="warn">The score box on the form says "${esc(r.score)}", which does not match these marks. It may have been changed.</div>` : ""}
        ${h.qs.map((q, i) => `<div class="cq"><b>${i + 1}</b><div>${r.a ? q.parts.map((p, k) => `<div>${p.label ? `<b>${p.label}</b> ` : ""}${said(p, r.a[i][k])}${p.kind === "txt" ? `<small class="sm">Self-marked: ${fmt(r.m[i][k])} out of ${p.marks}</small>` : ""}${r.m[i][k] < p.marks && right(p) ? `<small class="ra">Answer: ${right(p)}</small>` : ""}</div>`).join("") : SKILLS[q.skill].name}</div>${tag(r.q[i], q.marks)}</div>`).join("")}<div class="acts wrapx"><button class="txtb" data-paper="${esc(s.name)}">Change these marks</button>${r.paper ? `<button class="txtb" data-undo="${esc(r.n)}">Remove typed marks</button>` : ""}</div>`;
    }
    const i = +V.sel.slice(1), q = h.qs[i], on = G.map((s) => cur.by[s.id]).filter((r) => r.a);
    /* different numbers for each student: show who missed marks, each with their own right answer */
    if (h.vary) { const miss = G.map((s) => ({ s, r: cur.by[s.id] })).filter((x) => x.r.q[i] < q.marks); return `<h2>Question ${i + 1}</h2><p class="pnote">${SKILLS[q.skill].name}. Each student had different numbers. This is one example.</p><div class="stem">${q.stim}</div>${q.fig}${q.parts.map((p) => (p.prompt ? `<p>${p.label ? `<b>${p.label}</b> ` : ""}${p.prompt}</p>` : "")).join("")}<div class="cpart"><p><b>${G.length - miss.length} of ${G.length} got full marks.</b></p>${miss.map(({ s, r }) => { const z = r.code && hwOf(r.code).qs[i]; return `<div class="cq two"><div><b>${esc(s.name)}</b>${z ? z.parts.map((p, k) => (r.m[i][k] < p.marks ? `<div>${p.label ? `<b>${p.label}</b> ` : ""}${said(p, r.a[i][k])}${right(p) ? `<small class="ra">Answer: ${right(p)}</small>` : ""}</div>` : "")).join("") : ""}</div>${tag(r.q[i], q.marks)}</div>`; }).join("")}</div>`; }
    return `<h2>Question ${i + 1}</h2><p class="pnote">${SKILLS[q.skill].name}</p><div class="stem">${q.stim}</div>${q.fig}${q.parts.map((p, k) => { const C = {}; on.forEach((r) => { const a = r.a[i][k], full = r.m[i][k] >= p.marks, id = full ? "=" : norm(a).replace(/\s/g, ""); (C[id] = C[id] || { full, a, n: 0, m: r.m[i][k] }).n++; }); const L = Object.values(C).sort((a, b) => b.n - a.n);
      return `<div class="cpart">${p.label || p.prompt ? `<p>${p.label ? `<b>${p.label}</b> ` : ""}${p.prompt || ""}</p>` : ""}${p.kind === "txt" ? "<p class='pnote'>Students gave themselves marks for this written answer.</p>" : ""}${L.map((x) => `<div class="cbarx ${x.full ? "g" : ""}"><span>${x.full ? (p.kind === "txt" || p.kind === "draw" || p.kind === "fill" ? "Full marks" : `${p.kind === "mc" ? ABC[p.c] + ": " : ""}${ansOf(p)}`) : said(p, x.a)}</span><b>${x.n}</b><i style="width:${Math.max(2, 100 * x.n / on.length)}%"></i>${!x.full && p.kind === "mc" && p.opts[+x.a] && x.a !== "" && p.opts[+x.a].why ? `<small>${p.opts[+x.a].why}</small>` : ""}</div>`).join("")}</div>`; }).join("")}${on.length ? `<p class="pnote">Right answers are green. ${on.length} handed in online${on.length < G.length ? ". Marks you typed in have no answers to show" : ""}.</p>` : "<p>No online answers for this question.</p>"}`;
  }
  function paperForm(H, S, cur) {
    const h = cur && hwOf(cur.key), names = `<datalist id="cknown">${S.map((s) => `<option value="${esc(s.name)}">`).join("")}</datalist>`;
    return `<label class="fld"><span>${cur ? "For a different homework, paste its link" : "Paste the homework link"}</span><input id="cplink" autocomplete="off"></label><p class="pnote" id="cplmsg" role="status"></p>${h ? `<h3>${esc(cur.title)}</h3><label class="fld"><span>Student</span><input id="cpn" list="cknown" maxlength="60" autocomplete="off" value="${esc(V.paper === true ? "" : V.paper)}"></label>${names}<div class="cmarks">${h.qs.map((q, i) => `<label>Q${i + 1} (out of ${q.marks})<input data-cpm="${i}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><div class="warn" id="cpw" role="alert" hidden></div><button class="go" id="cpsave">Save these marks</button><p class="pnote">Saved in this browser only.</p>` : ""}`;
  }
  function events(H, S, cur) {
    $("#cfile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const r = await readFile(f); if (!r.rows.length) throw Error("none"); V.file = r; V.hw = V.sel = ""; V.msg = `<b>${esc(r.name)}</b>: ${r.rows.length} hand in${r.rows.length === 1 ? "" : "s"}.${r.bad ? ` ${r.bad} row${r.bad === 1 ? " was" : "s were"} left out, because the Answers box did not come from this site or was changed.` : ""}`; } catch (x) { V.msg = x.message === "none" ? "No homework from this site was found in that file." : x.message === "columns" ? "This file does not have the Name, Homework and Answers columns. Choose the Excel file from your homework form." : typeof DecompressionStream === "undefined" ? "This browser is too old to read the file. Try the latest Chrome or Edge." : "This file could not be read. Choose the Excel file (.xlsx) from your homework form."; } classPage(); };
    const redo = (f) => { f(); classPage(); }; if ($("#chw")) $("#chw").onchange = (e) => redo(() => { V.hw = e.target.value; V.sel = ""; }); if ($("#ccls")) $("#ccls").onchange = (e) => redo(() => { V.cls = e.target.value; V.sel = ""; });
    $$("[data-cview]").forEach((b) => { b.onclick = () => { redo(() => { V.view = b.dataset.cview; }); $(`[data-cview=${V.view}]`).focus({ preventScroll: true }); }; }); $$("[data-open]").forEach((b) => { b.onclick = () => redo(() => { V.hw = b.dataset.open; V.view = "one"; V.sel = ""; }); });
    $$("#cgrid [data-sel]").forEach((b) => { b.onclick = () => { const x = $("#cgrid").scrollLeft; redo(() => { V.sel = b.dataset.sel; }); $("#cgrid").scrollLeft = x; const n = $$("#cgrid [data-sel]").find((z) => z.dataset.sel === V.sel); if (n) n.focus({ preventScroll: true }); if (window.innerWidth < 900) $("#cdet").scrollIntoView({ block: "start" }); }; });
    $$("[data-sk]").forEach((b) => { b.onclick = () => { const x = $("#cgrid").scrollLeft, id = b.dataset.sk; redo(() => { V.sk = id; }); $("#cgrid").scrollLeft = x; const n = $$("[data-sk]").find((z) => z.dataset.sk === id); if (n) n.focus({ preventScroll: true }); if (window.innerWidth < 900) $("#cdet").scrollIntoView({ block: "start" }); }; });
    $$("[data-follow]").forEach((b) => { b.onclick = () => followUp(b.dataset.follow); });
    $$("[data-paper]").forEach((b) => { b.onclick = () => { redo(() => { V.paper = b.dataset.paper; }); $("#cpaper").scrollIntoView({ block: "start" }); $("[data-cpm]").focus({ preventScroll: true }); }; });
    $$("[data-undo]").forEach((b) => { b.onclick = () => redo(() => { const Y = kept(); Y.paper = Y.paper.filter((p) => !(p.key === cur.key && norm(p.n) === norm(b.dataset.undo))); save("cls", Y); }); });
    if ($("#ccopy")) $("#ccopy").onclick = async () => { const h = hwOf(cur.key), clean = (s) => String(s).replace(/[\t\r\n]/g, " ").replace(/^(?=[=+@-])/, "'"), t = [["Student", "Class", ...h.qs.map((q, i) => "Q" + (i + 1)), "Total", "Out of", ...(wrote(h) ? ["Self-marked", "Self-marked out of"] : [])], ...S.map((s) => { const r = cur.by[s.id]; return [clean(s.name), s.c, ...(r ? [...r.q, sum(r.q)] : [...h.qs.map(() => ""), "Not handed in"]), tot(h), ...(wrote(h) ? [r && r.m ? selfOf(h, r) : "", wrote(h)] : [])]; })].map((r) => r.join("\t")).join("\n"); let ok = true; try { await navigator.clipboard.writeText(t); } catch (e) { ok = false; } $("#ccopied").textContent = ok ? "Copied. Paste into Excel." : "Copying is blocked in this browser."; };
    $("#cplink").onchange = (e) => { const m = e.target.value.trim().match(/#hw\/.+$/), h = m && readHw(m[0]); if (!h) { $("#cplmsg").textContent = "This is not a homework link from this site."; return; } show(h); redo(() => { V.paper = V.paper || true; }); };
    if ($("#cpsave")) $("#cpsave").onclick = () => { const h = hwOf(cur.key), w = $("#cpw"), n = $("#cpn").value.trim(), I = $$("[data-cpm]"), v = I.map((x) => x.value.trim()), bad = v.findIndex((x, i) => !/^\d+(\.5)?$/.test(x) || +x > h.qs[i].marks), say = (t, el) => { w.textContent = t; w.hidden = false; el.focus(); }; if (!n) return say("Type the student's name.", $("#cpn")); if (bad >= 0) return say(`Question ${bad + 1} needs a mark from 0 to ${h.qs[bad].marks}.`, I[bad]); const Y = kept(); Y.paper = Y.paper.filter((p) => !(p.key === cur.key && norm(p.n) === norm(n))); Y.paper.push({ key: cur.key, title: cur.title, n, q: v.map(Number) }); save("cls", Y); redo(() => { V.paper = ""; V.view = "one"; V.sel = ""; V.msg = `Marks saved for ${esc(n)}.`; }); };
    $("#csave").onclick = () => { const Y = kept(); Y.list = [...new Set($("#cnames").value.split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 200); save("cls", Y); redo(() => { V.msg = Y.list.length ? `Class list saved: ${Y.list.length} students.` : "Class list removed."; V.sel = ""; }); };
    if ($("#cclear")) { $("#cclear").onclick = () => { $("#csure").hidden = false; }; $("#cno").onclick = () => { $("#csure").hidden = true; }; $("#cyes").onclick = () => redo(() => { save("cls", {}); V.msg = "Removed."; V.sel = ""; }); }
  }
  /* open the results page at one homework */
  function show(h) { V.extra = { key: `${h.due || 0}/${h.id.replace(/^v[0-9a-z]+-/, "v0-")}`, title: h.title, due: h.due }; V.hw = V.extra.key; V.sel = ""; V.view = "one"; }
  return { card, wire, classPage, show };
};
