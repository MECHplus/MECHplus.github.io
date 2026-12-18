/* ميكانيك بلس — home page */
import * as fb from "./fb.js";
import { DRIVE, CATS, COURSES, EXTRAS, TAGS } from "./data.js";
import { $, el, svg, ar, arDec, star, ICONS, keyOf, courseByKey, toast, openDialog, openAuth,
         mountAccountButton, courseSections, arSection, pct } from "./ui.js";

const norm = s => String(s).toLowerCase().replace(/\s+/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

let user = null;
let openedFromLink = false;
let progress = {};     // courseKey -> {done,total}
let reviews = [];      // public reviews

function statsFor(code) {
  const list = reviews.filter(r => r.course === code);
  if (!list.length) return null;
  return { avg: list.reduce((s, r) => s + r.stars, 0) / list.length, n: list.length };
}

/* ---------------- courses ---------------- */
let activeCat = "all";

function renderChips() {
  const all = [{ id: "all", name: "الكل" }, ...CATS];
  if (user) all.splice(1, 0, { id: "mine", name: "موادي" });
  $("#chips").replaceChildren(...all.map(c => {
    const n = c.id === "all" ? COURSES.length : c.id === "mine" ? Object.keys(progress).length : COURSES.filter(x => x.cat === c.id).length;
    return el("button", {
      class: "chip" + (c.id === "mine" ? " mine" : ""), role: "tab", type: "button", "aria-selected": String(c.id === activeCat),
      onclick: () => { activeCat = c.id; renderChips(); renderGrid(); }
    }, c.name, el("span", { class: "n" }, ar(n)));
  }));
}

function renderGrid() {
  const q = norm($("#q").value);
  const list = COURSES.filter(c =>
    (activeCat === "all" || (activeCat === "mine" ? progress[keyOf(c)] : c.cat === activeCat)) &&
    (!q || norm(c.code + c.en + c.ar).includes(q)));
  $("#grid").replaceChildren(...list.map(courseCard));
  const empty = $("#empty");
  empty.hidden = list.length > 0;
  empty.textContent = activeCat === "mine" ? "ما أضفت مواد للحين. افتح أي مادة وعلّم على الأقسام اللي خلصتها." : "ما لقينا مادة بهالاسم. جرّب الرمز مثل MEIE3141.";
}

function courseCard(c) {
  const k = keyOf(c), st = statsFor(k), p = progress[k];
  const catName = CATS.find(x => x.id === c.cat).name;
  return el("article", { class: "course" },
    el("div", { class: "top-row" },
      el("span", { class: "code" }, c.code),
      st ? el("span", { class: "mini-stars", title: "متوسط التقييم" }, star(true), arDec(st.avg), el("span", {}, `(${ar(st.n)})`))
         : el("span", { class: "cat" }, catName)),
    el("h3", {}, c.ar),
    el("p", { class: "en" }, c.en),
    p ? el("div", { class: "bar", title: `${ar(pct(p))}٪` }, el("span", { style: `width:${pct(p)}%` }), el("em", {}, `${ar(pct(p))}٪`)) : null,
    el("div", { class: "actions" },
      el("button", { class: "btn", type: "button", onclick: () => openCourse(c) }, svg(ICONS.check), p ? "تقدّمي" : "افتح المادة"),
      el("a", { class: "btn ghost", href: DRIVE + c.id, target: "_blank", rel: "noopener" }, svg(ICONS.drive), "الدرايف"))
  );
}

/* ---------------- course dialog: sections + progress ---------------- */
async function openCourse(c) {
  const k = keyOf(c);
  const head = el("div", { class: "cd-head" },
    el("span", { class: "code" }, c.code), el("p", { class: "en" }, c.en));
  const barBox = el("div");
  const listBox = el("div", { class: "sections" }, el("p", { class: "muted" }, "جاري تحميل أقسام المادة…"));
  const foot = el("div", { class: "cd-foot" },
    el("a", { class: "btn", href: DRIVE + c.id, target: "_blank", rel: "noopener" }, svg(ICONS.drive), "افتح المادة في الدرايف"),
    el("a", { class: "btn ghost", href: "exam.html#" + k }, svg(ICONS.check), "اختبر نفسك"),
    el("button", { class: "btn ghost", type: "button", onclick: () => { d.close(); pickToRate(c); } }, svg(ICONS.star), "قيّم المادة"));
  const d = openDialog(c.ar, [head, barBox, listBox, foot], { wide: true, onClose: () => { renderGrid(); renderChips(); } });

  let sections;
  try { sections = await courseSections(c); } catch (e) { console.warn(e); sections = null; }
  if (!sections || !sections.length) {
    listBox.replaceChildren(el("p", { class: "muted" }, sections ? "ما فيه أقسام في هالمادة للحين." : "ما قدرنا نجيب الأقسام الحين. افتح المادة في الدرايف."));
    return;
  }
  let done = { ...(progress[k]?.done || {}) };
  const total = sections.length;
  const drawBar = () => {
    const n = sections.filter(s => done[s.id]).length, v = Math.round(100 * n / total);
    barBox.replaceChildren(
      user ? el("div", { class: "cd-progress" },
        el("div", { class: "bar big" }, el("span", { style: `width:${v}%` })),
        el("strong", {}, `${ar(n)} من ${ar(total)} — ${ar(v)}٪`),
        v === 100 ? el("span", { class: "done-badge" }, "🏅 كمّلت المادة!") : null)
      : el("div", { class: "signin-hint" }, svg(ICONS.lock),
          el("span", {}, "سجّل دخول عشان تعلّم على الأقسام اللي خلصتها وتتابع تقدّمك."),
          el("button", { class: "btn sm", type: "button", onclick: () => { d.close(); openAuth("سجّل دخول عشان نحفظ تقدّمك في المواد."); } }, "دخول")));
  };
  let saveTimer;
  const save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await fb.saveProgress(k, done, total);
        progress[k] = { done, total };
      } catch (e) { console.warn(e); toast("ما انحفظ التقدّم. تأكد من الإنترنت.", "err"); }
    }, 500);
  };
  listBox.replaceChildren(...sections.map(s => {
    const cb = el("input", { type: "checkbox", id: "s-" + s.id, disabled: !user });
    cb.checked = !!done[s.id];
    cb.addEventListener("change", () => {
      if (cb.checked) done[s.id] = true; else delete done[s.id];
      row.classList.toggle("is-done", cb.checked); drawBar(); save();
    });
    const row = el("div", { class: "sec" + (done[s.id] ? " is-done" : "") },
      el("label", { for: "s-" + s.id }, cb, el("span", { class: "tick" }, svg(ICONS.check)),
        el("span", { class: "sec-name" }, arSection(s.name), arSection(s.name) !== s.name ? el("small", { dir: "ltr" }, s.name) : null)),
      el("a", { href: DRIVE + s.id, target: "_blank", rel: "noopener", class: "sec-open", "aria-label": "افتح " + s.name }, svg(ICONS.drive)));
    return row;
  }));
  drawBar();
}

function renderExtras() {
  $("#extras").replaceChildren(...EXTRAS.map(([name, id, ico]) =>
    el("a", /\//.test(id) ? { class: "extra", href: id } : { class: "extra", href: DRIVE + id, target: "_blank", rel: "noopener" }, svg(ICONS[ico] || ICONS.drive), name)));
}

/* ---------------- rating form ---------------- */
let chosenStars = 0;
const chosenTags = new Set();
const STAR_WORDS = ["", "ضعيفة", "مقبولة", "جيدة", "ممتازة", "رهيبة"];

function renderStarInput() {
  const box = $("#r-stars");
  const paint = k => [...box.children].forEach((b, i) => b.firstChild.setAttribute("class", "star " + (i < k ? "on" : "off")));
  box.replaceChildren(...[1, 2, 3, 4, 5].map(n => el("button", {
    type: "button", role: "radio", "aria-checked": String(n === chosenStars),
    "aria-label": `${ar(n)} من ${ar(5)} — ${STAR_WORDS[n]}`, title: STAR_WORDS[n],
    onclick: () => { chosenStars = n; renderStarInput(); },
    onmouseenter: () => paint(n), onmouseleave: () => paint(chosenStars)
  }, star(n <= chosenStars))));
}

function renderForm() {
  const sel = $("#r-course");
  sel.replaceChildren(el("option", { value: "" }, "اختر المادة…"),
    ...CATS.map(cat => el("optgroup", { label: cat.name },
      ...COURSES.filter(c => c.cat === cat.id).map(c => el("option", { value: keyOf(c) }, `${c.ar} — ${c.code}`)))));
  $("#r-tags").replaceChildren(...TAGS.map(t => el("button", {
    class: "tag-btn", type: "button", "aria-pressed": String(chosenTags.has(t)),
    onclick: e => { chosenTags.has(t) ? chosenTags.delete(t) : chosenTags.add(t); e.currentTarget.setAttribute("aria-pressed", String(chosenTags.has(t))); }
  }, t)));
  renderStarInput();
}

function syncPrivacy() {
  const priv = $("#r-private").checked;
  $("#r-name-row").hidden = priv;
  $("#r-submit").textContent = priv ? "إرسال التقييم الخاص" : "نشر التقييم";
  $("#r-privacy-hint").textContent = priv
    ? "🔒 تقييمك يوصل لميكانيك بلس بس، وما يظهر لأحد."
    : "🌍 تقييمك بيظهر في صفحة التقييمات (باسمك لو كتبته).";
}

function pickToRate(c) {
  $("#r-course").value = keyOf(c);
  $("#ratings").scrollIntoView();
  setTimeout(() => $("#r-stars button")?.focus({ preventScroll: true }), 400);
}

function note(msg, kind = "") { const n = $("#r-note"); n.textContent = msg; n.className = "note " + kind; }

async function submitRating(e) {
  e.preventDefault();
  const course = $("#r-course").value;
  if (!course) return note("اختر المادة أول.", "err");
  if (!chosenStars) return note("اختر عدد النجوم.", "err");
  if (!fb.ready) return note("التقييمات بتتفعّل قريباً إن شاء الله.", "err");
  if (!user) { openAuth("سجّل دخول عشان ترسل تقييمك. نطلب الدخول عشان نمنع التقييمات الوهمية."); return; }

  const priv = $("#r-private").checked;
  const comment = $("#r-comment").value.trim();
  const btn = $("#r-submit"); btn.disabled = true; note("جاري الإرسال…");
  try {
    if (priv) {
      const c = courseByKey[course];
      await fb.sendMessage({ kind: "rating", course, stars: chosenStars,
        text: [comment, chosenTags.size ? "— " + [...chosenTags].join("، ") : ""].filter(Boolean).join("\n") || `تقييم ${chosenStars}/5 لمادة ${c.ar}` });
      note("وصل تقييمك الخاص لميكانيك بلس. شكراً لك! 🔒", "ok");
    } else {
      const entry = { course, stars: chosenStars, tags: [...chosenTags], comment, name: $("#r-name").value.trim() };
      await fb.postReview(entry);
      reviews = reviews.filter(r => r.id !== `${user.uid}_${course}`);
      reviews.unshift({ ...entry, id: `${user.uid}_${course}`, uid: user.uid, createdAt: { seconds: Date.now() / 1000 } });
      note("نُشر تقييمك، شكراً لك! 🌟 (لو قيّمت نفس المادة مرة ثانية، يتحدّث تقييمك القديم)", "ok");
    }
    $("#r-comment").value = ""; chosenStars = 0; chosenTags.clear();
    renderForm(); renderBoard(); renderGrid();
  } catch (err) {
    console.warn(err); note("ما قدرنا نرسل التقييم. تأكد من الإنترنت وجرّب مرة ثانية.", "err");
  } finally { btn.disabled = false; }
}

function renderBoard() {
  const ranked = COURSES.map(c => ({ c, s: statsFor(keyOf(c)) }))
    .filter(x => x.s).sort((a, b) => b.s.avg - a.s.avg || b.s.n - a.s.n).slice(0, 5);
  $("#top-list").replaceChildren(...(ranked.length ? ranked.map((x, i) =>
    el("li", {},
      el("span", { class: "rank" }, ar(i + 1)),
      el("span", { class: "nm" }, x.c.ar, el("small", {}, x.c.code)),
      el("span", { class: "mini-stars" }, star(true), arDec(x.s.avg), el("span", {}, `(${ar(x.s.n)})`))))
    : [el("li", { class: "muted" }, "ما فيه تقييمات للحين. كن أول واحد يقيّم!")]));

  const recent = reviews.filter(r => r.comment || (r.tags || []).length).slice(0, 6);
  $("#reviews").replaceChildren(...(recent.length ? recent.map(r => {
    const c = courseByKey[r.course];
    return el("li", {},
      el("div", { class: "rh" },
        el("strong", {}, r.name || "طالب ميكانيك"),
        el("span", {}, c ? c.ar : r.course),
        el("span", { class: "mini-stars" }, ...[1, 2, 3, 4, 5].map(n => star(n <= r.stars)))),
      r.comment ? el("p", {}, r.comment) : null,
      (r.tags || []).length ? el("div", { class: "rt" }, ...r.tags.map(t => el("span", {}, t))) : null);
  }) : [el("li", { class: "muted" }, "الآراء بتظهر هني.")]));
}

/* ---------------- init ---------------- */
$("#stat-courses").textContent = ar(COURSES.length);
mountAccountButton();
renderChips(); renderGrid(); renderExtras(); renderForm(); renderBoard(); syncPrivacy();
$("#r-private").addEventListener("change", syncPrivacy);
$("#cta-btn").addEventListener("click", () => openAuth());
$("#rate-form").addEventListener("submit", submitRating);
$("#q").addEventListener("input", () => {
  if ($("#q").value && activeCat !== "all") { activeCat = "all"; renderChips(); }
  renderGrid();
});

fb.onUser(async u => {
  user = u;
  progress = u ? await fb.getAllProgress().catch(() => ({})) : {};
  if (!u && activeCat === "mine") activeCat = "all";
  renderChips(); renderGrid();
  $("#me-cta").hidden = !!u;
  const want = new URLSearchParams(location.search).get("course");
  if (want && courseByKey[want] && !openedFromLink) { openedFromLink = true; openCourse(courseByKey[want]); }
});
fb.listReviews().then(r => { reviews = r; renderBoard(); renderGrid(); }).catch(e => console.warn(e));
