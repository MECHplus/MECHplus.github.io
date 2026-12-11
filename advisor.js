/* ميكانيك بلس — المرشد الأكاديمي */
import { DRIVE } from "./data.js";
import { TYPES } from "./exams.js";
import { $, el, ar, toast, openDialog, mountAccountButton, courseByKey } from "./ui.js";
import { TOTAL, CATS, COURSES, BY_CODE, ALIAS, FALL_ONLY, planFor, PLAN_PDF, FULL_SUPPORT, POINTS, PASS_NO_GPA } from "./plan.js";
import { parseTranscript, pdfLines } from "./transcript.js";

const FILE = "https://drive.google.com/file/d/";
const KEY = "mp-advisor";
const MAX_PICK = 10;
const num1 = n => Number(n).toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const yr = y => Number(y).toLocaleString("ar-EG", { useGrouping: false });
const nameOf = code => BY_CODE[code]?.ar || code;
const put = (sel, ...kids) => $(sel).replaceChildren(...kids.flat().filter(k => k != null && k !== false));

let S = load() || { cohort: 2025, taken: [], gpa: null, over: {}, countNow: true, pick: [] };
function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }

/* ---------------- status of every course ---------------- */
const passed = g => g && (g in POINTS ? g !== "F" : PASS_NO_GPA.has(g));
const inProgress = g => !g || g === "IP" || g === "REG";

function compute() {
  // latest attempt of each course, aliases folded into the plan code
  const last = {};
  for (const c of S.taken) {
    if (/^FP/.test(c.code)) continue; // foundation program
    const code = ALIAS[c.code] || c.code;
    last[code] = { ...c, code, orig: c.code };
  }
  const status = {};
  for (const [code, c] of Object.entries(last)) status[code] = passed(c.grade) ? "done" : inProgress(c.grade) ? "now" : "fail";
  for (const [code, s] of Object.entries(S.over)) status[code] = s;

  const isDone = code => status[code] === "done" || status[ALIAS[code]] === "done";
  const isNow = code => status[code] === "now" || status[ALIAS[code]] === "now";
  // ready: every prerequisite passed. next: some are being taken this term (counted when the box is ticked).
  // co: a co-requisite (*) that can be registered in the same term.
  const memo = {};
  const state = (code, depth = 0) => {
    const s = status[code];
    if (s === "done" || s === "now") return s;
    if (memo[code]) return memo[code];
    const c = BY_CODE[code];
    if (!c || depth > 6) return "locked";
    let worst = "ready";
    const rank = { ready: 0, next: 1, co: 2 };
    for (const g of c.pre) {
      let best = null;
      for (const a of g) {
        const k = a.replace("*", "");
        const v = isDone(k) ? "ready" : isNow(k) && (S.countNow || a.endsWith("*")) ? (a.endsWith("*") ? "co" : "next")
          : a.endsWith("*") && ["ready", "next"].includes(state(ALIAS[k] || k, depth + 1)) ? "co" : null;
        if (v && (best == null || rank[v] < rank[best])) best = v;
      }
      if (!best) return memo[code] = "locked";
      if (rank[best] > rank[worst]) worst = best;
    }
    return memo[code] = worst;
  };

  // credits per category
  const cr = Object.fromEntries(Object.keys(CATS).map(k => [k, 0]));
  const crNow = Object.fromEntries(Object.keys(CATS).map(k => [k, 0]));
  const extraUE = [];
  for (const c of Object.values(last)) {
    const p = BY_CODE[c.code];
    const cat = p ? p.cat : (c.ue || c.cr > 0) ? "UE" : null;
    if (!cat) continue;
    const credits = p ? p.cr : c.cr;
    if (status[c.code] === "done") cr[cat] += credits;
    else if (status[c.code] === "now") crNow[cat] += credits;
    if (!p) extraUE.push(c);
  }
  for (const [code, s] of Object.entries(S.over)) if (!last[code] && BY_CODE[code]) {
    const p = BY_CODE[code];
    if (s === "done") cr[p.cat] += p.cr; else if (s === "now") crNow[p.cat] += p.cr;
  }
  const doneCr = Object.entries(cr).reduce((a, [k, v]) => a + Math.min(v, CATS[k].need), 0);
  const nowCr = Object.values(crNow).reduce((a, b) => a + b, 0);

  // GPA from the transcript grades (latest attempt)
  let pts = 0, hrs = 0;
  for (const c of Object.values(last)) if (c.grade in POINTS && c.cr > 0) { pts += POINTS[c.grade] * c.cr; hrs += c.cr; }
  const gpa = S.gpa ?? (hrs ? pts / hrs : null);

  return { last, status, state, cr, crNow, doneCr, nowCr, gpa, hrs, extraUE };
}

/* ---------------- render ---------------- */
let R = null;

function render() {
  R = compute();
  const has = S.taken.length || Object.keys(S.over).length;
  $("#adv-out").hidden = !has;
  $("#a-cohort").value = S.cohort;
  $("#a-now").checked = S.countNow;
  $("#a-plan").href = PLAN_PDF[S.cohort] ? FILE + PLAN_PDF[S.cohort] + "/view" : DRIVE + "1xuMoyU5-RJxxfjZBKHnf5KOqAI65LMyG";
  $("#a-old").hidden = S.cohort >= FULL_SUPPORT;
  if (!has) return;
  renderSummary(); renderTree(); renderEligible(); renderElectives();
}

function renderSummary() {
  const p = Math.round(100 * R.doneCr / TOTAL);
  const cls = R.gpa == null ? "" : R.gpa >= 3.75 ? "امتياز مع مرتبة الشرف" : R.gpa >= 3.3 ? "امتياز" : R.gpa >= 2.75 ? "جيد جداً" : R.gpa >= 2.3 ? "جيد" : R.gpa >= 2 ? "مقبول" : "تحت الملاحظة الأكاديمية";
  put("#a-stats", 
    tile(`${ar(R.doneCr)} / ${ar(TOTAL)}`, "ساعة منجزة", el("div", { class: "a-bar" }, el("i", { style: `width:${p}%` }))),
    tile(R.gpa == null ? "—" : num1(R.gpa), "المعدل التراكمي", cls ? el("small", {}, cls) : null),
    tile(ar(R.nowCr), "ساعة مسجل فيها الحين"),
    tile(ar(Math.max(0, TOTAL - R.doneCr - R.nowCr)), "ساعة باقية بعد هالفصل"));
  put("#a-cats", ...Object.entries(CATS).map(([k, c]) => {
    const d = Math.min(R.cr[k], c.need), n = Math.min(R.crNow[k], c.need - d);
    return el("div", { class: "a-cat" },
      el("div", { class: "a-cat-top" }, el("span", {}, c.name), el("b", {}, `${ar(d)} / ${ar(c.need)}`)),
      el("div", { class: "a-bar" }, el("i", { style: `width:${100 * d / c.need}%` }), el("i", { class: "now", style: `width:${100 * n / c.need}%` })));
  }));
}
const tile = (big, label, extra) => el("div", { class: "a-tile" }, el("b", {}, big), el("span", {}, label), extra);

const LABEL = { done: "منجزة", now: "مسجل فيها الحين", ready: "تقدر تسجلها", next: "تقدر تسجلها إذا نجحت في مواد هالفصل", co: "تسجلها مع متطلبها في نفس الفصل", locked: "باقي متطلب", fail: "راسب" };
const OPEN = ["ready", "next", "co"];

function renderTree() {
  const plan = planFor(S.cohort);
  const ueTaken = R.extraUE.filter(c => R.status[c.code] === "done" || R.status[c.code] === "now");
  const aeTaken = COURSES.filter(c => c.cat === "AE" && (R.status[c.code] === "done" || R.status[c.code] === "now"));
  let ui = 0, ai = 0;
  put("#a-tree", ...plan.map((sem, i) => el("div", { class: "a-sem" },
    el("h4", {}, `الفصل ${ar(i + 1)}`),
    ...sem.map(code => {
      if (code === "UE" || code === "AE") {
        const t = code === "UE" ? ueTaken[ui++] : aeTaken[ai++];
        const st = t ? (R.status[t.code] === "now" ? "now" : "done") : "slot";
        return el("button", { class: `a-node ${st}`, type: "button", "data-code": t?.code || "", onclick: () => t && BY_CODE[t.code] ? details(t.code) : code === "AE" ? $("#electives").scrollIntoView() : null },
          el("span", { class: "a-code", dir: "ltr" }, t ? t.code : code === "UE" ? "UE" : "MEIE5xxx"),
          el("span", { class: "a-name" }, t ? (BY_CODE[t.code]?.ar || t.title) : code === "UE" ? "اختياري جامعة" : "اختياري تخصص"),
          el("span", { class: "a-cr" }, `${ar(t ? (BY_CODE[t.code]?.cr ?? t.cr) : code === "UE" ? 2 : 3)} س`));
      }
      return node(code);
    }))));
}

function node(code) {
  const c = BY_CODE[code], st = R.state(code) === "locked" && R.status[code] === "fail" ? "fail" : R.state(code);
  const b = el("button", { class: `a-node ${st}`, type: "button", "data-code": code, title: LABEL[st], onclick: () => details(code) },
    el("span", { class: "a-code", dir: "ltr" }, code),
    el("span", { class: "a-name" }, c.ar),
    el("span", { class: "a-cr" }, `${ar(c.cr)} س`));
  const on = () => highlight(code), off = () => highlight(null);
  b.addEventListener("mouseenter", on); b.addEventListener("focus", on);
  b.addEventListener("mouseleave", off); b.addEventListener("blur", off);
  return b;
}

const prereqs = code => (BY_CODE[code]?.pre || []).flat().map(a => a.replace("*", "")).map(a => ALIAS[a] || a);
const unlocks = code => COURSES.filter(c => prereqs(c.code).includes(code)).map(c => c.code);

function highlight(code) {
  const tree = $("#a-tree");
  tree.classList.toggle("focus", !!code);
  const pre = code ? new Set(prereqs(code)) : new Set(), unl = code ? new Set(unlocks(code)) : new Set();
  for (const n of tree.querySelectorAll(".a-node")) {
    const k = n.dataset.code;
    n.classList.toggle("is-me", k === code);
    n.classList.toggle("is-pre", pre.has(k));
    n.classList.toggle("is-unl", unl.has(k));
  }
}

function details(code) {
  const c = BY_CODE[code], t = R.last[code], st = R.state(code);
  const preTxt = c.pre.length ? c.pre.map(g => g.map(a => `${a.replace("*", "")}${a.endsWith("*") ? " (مع)" : ""}`).join(" أو ")).join(" + ") : "ما لها متطلب";
  const un = unlocks(code);
  const site = courseByKey[code] || (code === "MEIE5193" || code === "MEIE5194" ? courseByKey["MEIE51935194"] : null);
  const set = s => { if (s) S.over[code] = s; else delete S.over[code]; save(); d.close(); render(); };
  const d = openDialog(`${c.ar}`, [
    el("p", { class: "en", dir: "ltr" }, `${code} · ${c.en} · ${c.cr} cr`),
    el("p", {}, el("b", {}, "الحالة: "), LABEL[st] || "", t?.grade ? ` · التقدير ${t.grade}` : "", t?.term ? ` · ${t.term}` : ""),
    el("p", {}, el("b", {}, "المتطلب: "), el("bdi", { dir: "ltr" }, preTxt)),
    un.length ? el("p", {}, el("b", {}, "تفتح لك: "), el("bdi", { dir: "ltr" }, un.join("، "))) : null,
    FALL_ONLY.has(code) ? el("p", { class: "dim" }, "تنطرح في فصل الخريف فقط.") : null,
    el("div", { class: "cd-foot" },
      site ? el("a", { class: "btn ghost", href: DRIVE + site.id, target: "_blank", rel: "noopener" }, "ملفات المادة") : null,
      TYPES[code] ? el("a", { class: "btn ghost", href: "exam.html#" + code }, "اختبر نفسك") : null),
    el("p", { class: "dim" }, "غيّر الحالة يدوياً لو الكشف ما فيه المادة:"),
    el("div", { class: "cd-foot" },
      el("button", { class: "btn sm", type: "button", onclick: () => set("done") }, "خلصتها"),
      el("button", { class: "btn sm ghost", type: "button", onclick: () => set("now") }, "مسجل فيها"),
      el("button", { class: "btn sm ghost", type: "button", onclick: () => set(t ? "none" : null) }, "ما أخذتها"),
      S.over[code] ? el("button", { class: "btn sm ghost", type: "button", onclick: () => set(null) }, "رجّع حسب الكشف") : null)]);
}

function renderEligible() {
  const plan = planFor(S.cohort).flat();
  const req = plan.filter(k => BY_CODE[k] && OPEN.includes(R.state(k)));
  const aeLeft = CATS.AE.need - R.cr.AE - R.crNow.AE;
  const ae = aeLeft > 0 ? COURSES.filter(c => c.cat === "AE" && OPEN.includes(R.state(c.code))).map(c => c.code) : [];
  S.pick = S.pick.filter(k => req.includes(k) || ae.includes(k));
  const row = code => {
    const c = BY_CODE[code], on = S.pick.includes(code);
    return el("label", { class: "a-elig" + (on ? " on" : "") },
      el("input", { type: "checkbox", checked: on, onchange: e => togglePick(code, e.target.checked) }),
      el("span", { class: "a-code", dir: "ltr" }, code),
      el("span", { class: "a-name" }, c.ar, R.state(code) === "co" ? el("small", {}, " · مع متطلبها") : R.state(code) === "next" ? el("small", {}, " · بعد نجاحك في مواد هالفصل") : null, FALL_ONLY.has(code) ? el("small", {}, " · الخريف فقط") : null),
      el("span", { class: "a-cr" }, `${ar(c.cr)} س`));
  };
  put("#a-elig", 
    req.length ? el("div", { class: "a-elig-list" }, ...req.map(row)) : el("p", { class: "dim" }, "ما فيه مواد إجبارية متاحة لك الحين."),
    ae.length ? el("details", { class: "a-more", open: S.pick.some(k => ae.includes(k)) },
      el("summary", {}, `اختياري التخصص المتاح لك: ${ar(ae.length)} مادة (باقي لك ${ar(aeLeft)} ساعة)`),
      el("div", { class: "a-elig-list" }, ...ae.map(row))) : null,
    CATS.UE.need - R.cr.UE - R.crNow.UE > 0 ? el("p", { class: "dim" }, `وباقي لك ${ar(CATS.UE.need - R.cr.UE - R.crNow.UE)} ساعة اختياري جامعة (أي مادة إنسانية أو اجتماعية من خارج الكلية).`) : null);
  renderPick();
}

function togglePick(code, on) {
  if (on && S.pick.length >= MAX_PICK) { toast(`أقصى شي ${ar(MAX_PICK)} مواد`); renderEligible(); return; }
  S.pick = on ? [...S.pick, code] : S.pick.filter(k => k !== code);
  save(); renderEligible();
}

function renderPick() {
  const total = S.pick.reduce((a, k) => a + BY_CODE[k].cr, 0);
  put("#a-pick", 
    el("div", { class: "a-pick-top" },
      el("strong", {}, `جدولك المقترح: ${ar(S.pick.length)} مواد، ${ar(total)} ساعة`),
      el("button", { class: "btn sm ghost", type: "button", onclick: () => print(), disabled: !S.pick.length }, "اطبع أو احفظ PDF")),
    total > 18 ? el("p", { class: "a-warn" }, "فوق ١٨ ساعة يحتاج موافقة (الحمل الزائد مربوط بمعدلك).") : null,
    total && total < 12 ? el("p", { class: "a-warn" }, "أقل من ١٢ ساعة يعتبر حمل ناقص في الفصل العادي.") : null,
    S.pick.length ? el("ol", {}, ...S.pick.map(k => el("li", {}, el("bdi", { dir: "ltr" }, k), ` ${BY_CODE[k].ar} (${ar(BY_CODE[k].cr)} س)`))) : el("p", { class: "dim" }, "اختر المواد من القائمة."));
}

function renderElectives() {
  put("#a-ae", ...COURSES.filter(c => c.cat === "AE").map(c => {
    const st = R.state(c.code);
    return el("button", { class: `a-node ${st}`, type: "button", "data-code": c.code, onclick: () => details(c.code) },
      el("span", { class: "a-code", dir: "ltr" }, c.code), el("span", { class: "a-name" }, c.ar), el("span", { class: "a-cr" }, `${ar(c.cr)} س`));
  }));
}

/* ---------------- input ---------------- */
async function readFile(file) {
  if (!file) return;
  $("#a-msg").textContent = "أقرأ الكشف في جهازك…";
  try {
    const lines = file.type === "application/pdf" || /\.pdf$/i.test(file.name) ? await pdfLines(file) : (await file.text()).split(/\r?\n/);
    use(parseTranscript(lines));
  } catch (e) {
    console.error(e);
    $("#a-msg").textContent = "ما قدرت أقرأ الملف. تأكد إنه كشف الدرجات PDF بالإنجليزي من SIS.";
  }
}

function use(r) {
  const n = r.courses.filter(c => !/^FP/.test(c.code)).length;
  if (!n) { $("#a-msg").textContent = "ما لقيت مواد في الملف. ارفع الكشف الإنجليزي (Academic Transcript) من SIS، النسخة العربية ما تنقرأ."; return; }
  S.taken = r.courses; S.gpa = r.gpa; S.over = {}; S.pick = [];
  if (r.cohort) S.cohort = Math.min(2026, Math.max(2015, r.cohort));
  save(); render();
  $("#a-msg").textContent = `قرأت ${ar(n)} مادة${r.cohort ? ` · دفعة ${yr(r.cohort)}` : ""}. الكشف ما طلع من جهازك.`;
  $("#adv-out").scrollIntoView({ behavior: "smooth" });
}

$("#a-file").addEventListener("change", e => readFile(e.target.files[0]));
const drop = $("#a-drop");
drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); readFile(e.dataTransfer.files[0]); });
$("#a-paste-go").addEventListener("click", () => use(parseTranscript($("#a-paste").value.split(/\r?\n/))));
$("#a-manual").addEventListener("click", () => { S.taken = []; S.gpa = null; S.over = { "": "none" }; save(); render(); $("#adv-out").scrollIntoView({ behavior: "smooth" }); toast("اضغط على أي مادة في الشجرة وحدد إذا خلصتها"); });
$("#a-cohort").addEventListener("change", e => { S.cohort = +e.target.value; save(); render(); });
$("#a-now").addEventListener("change", e => { S.countNow = e.target.checked; save(); render(); });
$("#a-clear").addEventListener("click", () => { localStorage.removeItem(KEY); S = { cohort: 2025, taken: [], gpa: null, over: {}, countNow: true, pick: [] }; $("#a-msg").textContent = "انمسحت بياناتك من هالجهاز."; render(); });

put("#a-cohort", ...Object.keys(PLAN_PDF).reverse().map(y => el("option", { value: y }, `دفعة ${yr(y)}`)));
mountAccountButton();
render();
