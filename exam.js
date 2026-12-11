/* ميكانيك بلس — اختبر نفسك */
import { DRIVE, CATS, COURSES } from "./data.js";
import { TYPES, PAPERS } from "./exams.js";
import { $, el, svg, ar, ICONS, keyOf, courseByKey, toast, openDialog, mountAccountButton, arSection } from "./ui.js";

const FILE = "https://drive.google.com/file/d/";
const pad = n => String(n).padStart(2, "0");
const clock = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const typeName = t => arSection(t);
const papersFor = (k, t) => PAPERS.filter(p => p.course === k && p.type === t);
const fieldsOf = p => p.boxes.flatMap(b => b.fields);
const store = {
  get: id => { try { return JSON.parse(localStorage.getItem("mp-exam-" + id)); } catch { return null; } },
  set: (id, v) => { try { localStorage.setItem("mp-exam-" + id, JSON.stringify(v)); } catch {} }
};

/* ---------------- picker ---------------- */
const courses = COURSES.filter(c => TYPES[keyOf(c)]);

function fillCourses() {
  const sel = $("#p-course");
  sel.replaceChildren(...CATS.map(cat => {
    const list = courses.filter(c => c.cat === cat.id);
    return list.length ? el("optgroup", { label: cat.name },
      ...list.map(c => el("option", { value: keyOf(c) }, `${c.code} · ${c.ar}${PAPERS.some(p => p.course === keyOf(c)) ? " ✦" : ""}`))) : null;
  }).filter(Boolean));
}

function fillTypes() {
  const k = $("#p-course").value;
  $("#p-type").replaceChildren(...(TYPES[k] || []).map(([t]) =>
    el("option", { value: t }, typeName(t) + (papersFor(k, t).length ? " ✦" : ""))));
  const first = (TYPES[k] || []).find(([t]) => papersFor(k, t).length);
  if (first) $("#p-type").value = first[0];
  renderPapers();
}

function renderPapers() {
  const k = $("#p-course").value, t = $("#p-type").value;
  const folder = (TYPES[k] || []).find(x => x[0] === t);
  const list = papersFor(k, t);
  const driveBtn = folder ? el("a", { class: "btn ghost", href: DRIVE + folder[1], target: "_blank", rel: "noopener" },
    svg(ICONS.drive), `كل ${typeName(t)} في الدرايف`) : null;
  $("#p-papers").replaceChildren(
    ...(list.length ? list.map(paperRow) : [el("p", { class: "ex-none" }, `${typeName(t)} في هالمادة ما انضاف للحل على الموقع للحين. تقدر تفتح الملفات في الدرايف.`)]),
    driveBtn);
}

function paperRow(p) {
  const saved = store.get(p.id), c = courseByKey[p.course];
  const state = saved?.done ? `آخر نتيجة ${ar(saved.score)} من ${ar(fieldsOf(p).length)}` : saved?.t ? "بدأته وما خلّصته" : `${ar(p.minutes)} دقيقة`;
  return el("div", { class: "ex-paper" },
    el("div", {}, el("strong", { dir: "ltr" }, `${p.term}${p.label ? " · " + p.label : ""}`),
      el("small", {}, `${c ? c.code : p.course} · ${typeName(p.type)} · ${state}`)),
    el("button", { class: "btn", type: "button", onclick: () => start(p) }, saved?.t && !saved.done ? "كمّل الحل" : "ابدأ الاختبار"));
}

function renderReady() {
  $("#ready-list").replaceChildren(...PAPERS.map(p => {
    const c = courseByKey[p.course];
    return el("article", { class: "course" },
      el("div", { class: "top-row" }, el("span", { class: "code" }, c?.code || p.course), el("span", { class: "cat" }, typeName(p.type))),
      el("h3", {}, c?.ar || p.course),
      el("p", { class: "en" }, `${p.term}${p.label ? " · " + p.label : ""}`),
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => start(p) }, "ابدأ الاختبار")));
  }));
}

/* ---------------- exam ---------------- */
let cur = null, st = null, tick = null;

function show(id) {
  for (const s of ["picker", "ready", "exam", "result"]) $("#" + s).hidden = !(id === "picker" ? s === "picker" || s === "ready" : s === id);
  scrollTo(0, 0);
}

function start(p, fresh = false) {
  cur = p;
  const saved = store.get(p.id);
  st = !fresh && saved && !saved.done ? saved : { ans: {}, t: 0, done: false };
  store.set(p.id, st);
  const c = courseByKey[p.course];
  $("#e-title").textContent = `${c?.ar || p.course} · ${typeName(p.type)} · ${p.term}`;
  $("#e-drive").href = FILE + p.drive + "/view";
  $("#e-pages").replaceChildren(...p.pages.map((src, i) => el("div", { class: "ex-page" },
    el("img", { src, alt: `صفحة ${ar(i + 1)} من الاختبار`, loading: i ? "lazy" : "eager" }),
    ...p.boxes.filter(b => b.page === i).map(answerBox))));
  status();
  show("exam");
  history.replaceState(null, "", "#" + p.id);
  clearInterval(tick);
  tick = setInterval(() => {
    st.t++; timer();
    if (st.t % 5 === 0) store.set(cur.id, st);
    if (st.t >= cur.minutes * 60) { toast("خلص الوقت، سلّمنا إجاباتك."); finish(); }
  }, 1000);
  timer();
}

function answerBox(b) {
  return el("div", { class: "ex-box", style: `top:${b.y}%` },
    el("span", { class: "ex-box-label", dir: "ltr" }, b.label),
    ...b.fields.map(f => {
      const inp = el("input", { id: "f-" + f.id, type: "text", inputmode: "decimal", dir: "ltr", autocomplete: "off",
        "aria-label": `${b.label} ${f.pre}`, placeholder: "؟" });
      inp.value = st.ans[f.id] ?? "";
      inp.addEventListener("input", () => {
        const v = inp.value.trim();
        if (v) st.ans[f.id] = v; else delete st.ans[f.id];
        store.set(cur.id, st); status();
      });
      return el("label", { class: "ex-field", dir: "ltr", for: "f-" + f.id }, el("span", {}, f.pre), inp, f.unit ? el("span", {}, f.unit) : null);
    }));
}

function status() {
  const n = fieldsOf(cur).length, a = fieldsOf(cur).filter(f => st.ans[f.id]).length;
  $("#e-status").textContent = `أجبت عن ${ar(a)} من ${ar(n)} · تم الحفظ تلقائياً`;
}
function timer() {
  const left = Math.max(0, cur.minutes * 60 - st.t);
  $("#e-timer").textContent = clock(left);
  $("#e-timer").classList.toggle("low", left < 120);
}

function askFinish() {
  const n = fieldsOf(cur).filter(f => !st.ans[f.id]).length;
  const d = openDialog("تسليم الاختبار؟", [
    el("p", {}, n ? `باقي ${ar(n)} بدون إجابة. متأكد تبغى تسلّم؟` : "جاوبت على كل المربعات."),
    el("div", { class: "cd-foot" },
      el("button", { class: "btn", type: "button", onclick: () => { d.close(); finish(); } }, "نعم، سلّم"),
      el("button", { class: "btn ghost", type: "button", onclick: () => d.close() }, "رجوع للأسئلة"))]);
}

const num = v => {
  if (v == null) return NaN;
  const s = String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫,]/g, ".").replace(/[^\d.eE+-]/g, "");
  return s ? Number(s) : NaN;
};
const isRight = (f, v) => { const x = num(v); return Number.isFinite(x) && Math.abs(x - f.answer) <= Math.abs(f.answer) * f.tol + 1e-9; };

function finish() {
  clearInterval(tick);
  const fields = fieldsOf(cur);
  const score = fields.filter(f => isRight(f, st.ans[f.id])).length;
  st = { ...st, done: true, score };
  store.set(cur.id, st);
  const p = Math.round(100 * score / fields.length), c = courseByKey[cur.course];
  $("#r-ring").style.setProperty("--p", p);
  $("#r-score").textContent = `${ar(score)} من ${ar(fields.length)}`;
  $("#r-pct").textContent = `${ar(p)}٪`;
  $("#r-head").textContent = p >= 85 ? "ممتاز، مستواك عالي" : p >= 50 ? "زين، باقي شوية مراجعة" : "تحتاج مراجعة أكثر";
  $("#r-meta").textContent = `${c?.ar || cur.course} · ${typeName(cur.type)} · ${cur.term} · الوقت ${clock(Math.min(st.t, cur.minutes * 60))}`;
  $("#r-drive").href = FILE + cur.drive + "/view";
  $("#r-list").replaceChildren(...cur.boxes.flatMap(b => b.fields.map(f => {
    const ok = isRight(f, st.ans[f.id]);
    return el("li", { class: ok ? "ok" : "bad" },
      el("span", { class: "ex-mark" }, svg(ok ? ICONS.check : ICONS.x)),
      el("strong", { dir: "ltr" }, `${b.label}: ${f.pre}`),
      el("span", {}, "إجابتك: ", el("bdi", { dir: "ltr" }, `${st.ans[f.id] || "—"} ${f.unit || ""}`)),
      el("span", {}, "الصحيح: ", el("bdi", { dir: "ltr" }, `${f.answer} ${f.unit || ""}`)));
  })));
  $("#r-solution").replaceChildren(...cur.solution.map((src, i) =>
    el("div", { class: "ex-page" }, el("img", { src, alt: `صفحة الحل ${ar(i + 1)}`, loading: "lazy" }))));
  show("result");
}

/* ---------------- wiring ---------------- */
$("#p-course").addEventListener("change", fillTypes);
$("#p-type").addEventListener("change", renderPapers);
$("#e-end").addEventListener("click", askFinish);
$("#e-end2").addEventListener("click", askFinish);
$("#r-again").addEventListener("click", () => start(cur, true));
$("#r-other").addEventListener("click", e => { e.preventDefault(); history.replaceState(null, "", "exam.html"); renderPapers(); renderReady(); show("picker"); });

mountAccountButton();
fillCourses();
renderReady();

// exam.html#MEIE4141 opens a course, exam.html#<paper id> opens a paper
const h = decodeURIComponent(location.hash.slice(1));
const hp = PAPERS.find(p => p.id === h);
const first = PAPERS[0]?.course;
$("#p-course").value = hp ? hp.course : TYPES[h] ? h : (first || courses[0] && keyOf(courses[0]));
fillTypes();
if (hp) { $("#p-type").value = hp.type; renderPapers(); const s = store.get(hp.id); if (s && !s.done && s.t) start(hp); }
