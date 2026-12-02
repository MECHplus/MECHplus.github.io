/* ميكانيك بلس — site script */

/* ------------------------------------------------------------------
   Ratings backend (Google Form + published Google Sheet).
   Fill these in once the form exists. Until then the rating form
   shows but tells visitors ratings open soon.
------------------------------------------------------------------- */
const RATINGS = {
  formAction: "",            // https://docs.google.com/forms/d/e/<id>/formResponse
  fields: {                  // entry ids of each form question
    course: "", stars: "", tags: "", comment: "", name: ""
  },
  sheetCsv: ""               // File ▸ Share ▸ Publish to web ▸ CSV link of the responses sheet
};

const DRIVE = "https://drive.google.com/drive/folders/";
const ROOT_FOLDER = "1gjd3x6PrF3bBU_Q9Xf9uvHq4oztCAnyt";

const CATS = [
  { id: "sci",    name: "الرياضيات والعلوم" },
  { id: "mech",   name: "الميكانيكا والمواد" },
  { id: "thermo", name: "الحراريات والموائع" },
  { id: "design", name: "التصميم والتصنيع" },
  { id: "ctrl",   name: "الأنظمة والتحكم" },
  { id: "proj",   name: "المشاريع والتدريب" },
  { id: "gen",    name: "متطلبات عامة ولغة" }
];

const COURSES = [
  // الرياضيات والعلوم
  ["MATH2107", "Calculus I", "تفاضل وتكامل ١", "sci", "14M5X-3K8Z6S1t5nx4EEolz812BEG08uc"],
  ["MATH2109", "Calculus II", "تفاضل وتكامل ٢", "sci", "1gpqLWmBCmeWCM-IEzIvu-T9OuQBAWcKp"],
  ["MATH3171", "Linear Algebra and Multivariate Calculus for Engineers", "الجبر الخطي والتفاضل متعدد المتغيرات", "sci", "1AEtFTJAgoutnvJhLftb8OAHPJlaTtBXb"],
  ["MATH4174", "Differential Equations for Engineers", "المعادلات التفاضلية", "sci", "15L9XXHccLNz6PVvHTDHEGKZyXB6xbjPT"],
  ["PHYS2107", "Physics for Engineering I", "فيزياء هندسية ١", "sci", "101G2K2Ur5OIYXv5UuyVbY2npVctICprc"],
  ["PHYS2108", "Physics for Engineering II", "فيزياء هندسية ٢", "sci", "13IUs6hwsGd4yngxT-_3fyBMiIiU1o4iy"],
  ["CHEM1071", "General Chemistry for Engineering", "الكيمياء العامة", "sci", "1-NegJRyygxB3WQAwe1UsXdrpLT5uOkUy"],
  ["COMP2002", "Introduction to Computer Programming for Engineers", "مقدمة في البرمجة", "sci", "1DswO2BwYGfnWRK0XUzKiDnpthecoaCV7"],
  ["MEIE3281", "Probability and Statistics for Engineers", "الاحتمالات والإحصاء", "sci", "1PP8VC8Mz13HhhrMJI42b9W2XoJM-eCZc"],
  ["MEIE4183", "Numerical Methods for Engineers", "الطرق العددية", "sci", "1zDP9dDH4XOP7ljjgKh4JrHWf6yzaqWWP"],
  // الميكانيكا والمواد
  ["MEIE3100", "Engineering Mechanics", "الميكانيكا الهندسية", "mech", "1lOFqqpNpp8UYbfgiHdphpBJ7iPbSzHuE"],
  ["MEIE3102", "Solid Mechanics", "ميكانيكا المواد الصلبة", "mech", "1kEqjZezHi4kfDb7CtAosol6VL8dtDHLY"],
  ["MEIE3162", "Materials Science and Engineering", "علم وهندسة المواد", "mech", "183I7rGo4WKljcfusfO3VrldgDSpyRcxe"],
  ["MEIE3122", "Machine Dynamics", "ديناميكا الآلات", "mech", "1330ETD2U2PzY8DMwLIpbtJqOdeaKuFnr"],
  ["MEIE4104", "Design of Machine Elements", "تصميم عناصر الآلات", "mech", "1A7D2eybNNb0Z-t-_gZ9TzdHcK_uWHTGw"],
  ["MEIE4163", "Modern Materials and Manufacture", "المواد الحديثة وتصنيعها", "mech", "1vP6J7TqRiq3-S3Bjm26cXrUdk48brt84"],
  ["MEIE5165", "Introduction to Fracture Mechanics", "مقدمة في ميكانيكا الكسر", "mech", "1_ZuqY1mbejchgiJbX7pqVA2kMoTUzgIH"],
  ["MEIE5162", "Corrosion Engineering", "هندسة التآكل", "mech", "14NOlJf5_PSpEs6t9DYu8jGOps8FdRnOB"],
  // الحراريات والموائع
  ["MEIE3141", "Thermodynamics I", "الديناميكا الحرارية ١", "thermo", "1dc-Yqe4VUdPuezndceT45nMuOaFxMlYO"],
  ["MEIE3142", "Thermodynamics II", "الديناميكا الحرارية ٢", "thermo", "1hJoph51h410L9kwff8jWj7hoX4g5NFpo"],
  ["MEIE4141", "Fluid Mechanics", "ميكانيكا الموائع", "thermo", "1YyBZsjWUzxtEt5AfxEKVvNB5rOdvzHzm"],
  ["MEIE4144", "Heat Transfer", "انتقال الحرارة", "thermo", "1zrzW1YAVqEIow-f9GQTRs0icoR3_4kYG"],
  ["MEIE5145", "Design of Thermal Systems", "تصميم الأنظمة الحرارية", "thermo", "1Sxcgwb0cT52jSW3TodaADOQpMU0i7iQX"],
  ["MEIE5169", "Fundamentals of Sustainable Engineering", "أساسيات الهندسة المستدامة", "thermo", "19LxqP7QkwX2iUeetoCR3TmwKhZUBm_qV"],
  // التصميم والتصنيع
  ["MEIE3103", "Engineering Tools and Graphics", "الأدوات والرسم الهندسي", "design", "1qg_2TRPTamZQD4w4-N-clfFsBU6RCr7l"],
  ["MEIE3109", "Product Design", "تصميم المنتجات", "design", "1akahLhwNut2Bp2LmMV3Ecj2O_xsf3arA"],
  ["MEIE4162", "Manufacturing Processes", "عمليات التصنيع", "design", "1-P06nUIJsiKkeSOWhk-U4Fg-OelZFKwC"],
  ["MEIE5264", "CAD/CAM", "التصميم والتصنيع بالحاسوب", "design", "1ls39SpR58WYiuMHNMttSdnezBqf8nUn8"],
  ["MEIE5149", "Capstone Design", "مشروع التصميم الختامي", "design", "1RjskhZlvellcfm1qTXxkM6fcZiDtWMUV"],
  // الأنظمة والتحكم
  ["MEIE3181", "Electromechanical Systems", "الأنظمة الكهروميكانيكية", "ctrl", "1lYvNeAT6DKP4Tsn2bN0Xf00AMfMfhtaU"],
  ["MEIE4122", "Engineering Systems and Control", "الأنظمة الهندسية والتحكم", "ctrl", "1dp4Mmj_ALQJGtiY4lNTdvIIrpRxAcvDz"],
  ["MEIE4123", "Control Systems Design", "تصميم أنظمة التحكم", "ctrl", "1c9iJdlqy6lIJBWXKp1ks1ODPfRUR4Q2e"],
  ["MEIE4126", "Instrumentation and Measurements", "الأجهزة والقياسات", "ctrl", "151gp21RkEImo3yEqRDna4eWeEUCMryEq"],
  ["MEIE4188", "Data Analytics in Engineering", "تحليل البيانات الهندسية", "ctrl", "1DW87XGASS3xRg2bRTrNmzVKyZLjkB6uQ"],
  // المشاريع والتدريب
  ["MEIE5193 / 5194", "Project I & Project II", "مشروع التخرج ١ و ٢", "proj", "1yKUOo7qJpZXv9UWY8dHMpTdp5ThSPw2Q"],
  ["ENGR4007", "Industrial Training", "التدريب الصناعي", "proj", "1ZmJhbgDK79f5jj_NSB5vLc6QN1zmQjCG"],
  // متطلبات عامة ولغة
  ["ENGR1501", "Introduction to Engineering", "مقدمة في الهندسة", "gen", "1vf3pj6wnzQomr0yEXuSLvRPSFn9bzQ2s"],
  ["ENGR1600", "Workshop I", "الورش ١", "gen", "1y5PhvOmWG-s7tRQAVz_9Ry-LL3oZVGIA"],
  ["LANC2160", "English for Engineering I", "الإنجليزية للهندسة ١", "gen", "1N06Z_W6Zl4jWHbrv0rru-tAZppFcpPV8"],
  ["LANC2161", "English for Engineering II", "الإنجليزية للهندسة ٢", "gen", "1cEDN6PdVlTvMSAM7Mq7daoIt1kLhRmvW"],
  ["MEIE4285", "Engineering Economics", "الاقتصاد الهندسي", "gen", "1gAGjhZ6DByoeN0K_PJyza3SXEsMmZ1me"],
  ["MEIE5288", "Innovation and Entrepreneurship", "الابتكار وريادة الأعمال", "gen", "1c-MMplw6rB7gAcFr-bAK0ntLwbKx_SgK"],
  ["ISLM1020", "Human Rights in Islam", "حقوق الإنسان في الإسلام", "gen", "1nTbgxD5crCMQT5cXRszSYwmWhfqUoEDF"],
  ["SOCY1005", "Oman: State and Human", "عمان الدولة والإنسان", "gen", "1fnrL8B8y2rAzfG1RYtnQwgs-lOP-m_1k"]
].map(([code, en, ar, cat, id]) => ({ code, en, ar, cat, id }));

const EXTRAS = [
  ["الخطط الدراسية", "1xuMoyU5-RJxxfjZBKHnf5KOqAI65LMyG", "plan"],
  ["تقويم ميكانيك بلس والمخطط الأسبوعي", "1tLhSjuT96lmdTdp54yoRRCVjS4Ibqbjm", "cal"],
  ["دليل الفصل الصيفي", "1i6QGA3HMPFZQpr-9qrx6yPt9GACD_A-3", "sun"],
  ["حول قسم الميكانيك", "1hp-uP2GJVNHugIMo6LydcHkSDnYchCsO", "info"],
  ["مُساعد ميكانيك بلس", "1XG3x8xhRNfkpp_Af3flQ5h9YDggbn3wn", "help"],
  ["الدرايف كامل", ROOT_FOLDER, "drive"]
];

const TAGS = ["الاختبارات السابقة", "الملخصات", "الحلول", "التسجيلات", "الترتيب", "سهولة الوصول"];

/* ------------------------------------------------------------------ */
const $ = (s, el = document) => el.querySelector(s);
const ar = n => Number(n).toLocaleString("ar-EG");
const arDec = n => Number(n).toLocaleString("ar-EG", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const norm = s => String(s).toLowerCase().replace(/\s+/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const keyOf = c => c.code.replace(/\s/g, "");
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
function svg(markup) {
  const t = document.createElement("template");
  t.innerHTML = markup.trim();
  return t.content.firstChild;
}
const STAR_PATH = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z";
const star = on => svg(`<svg class="star ${on ? "on" : "off"}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`);
const ICONS = {
  drive: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17v.5"/></svg>'
};

/* ---------------- ratings data ---------------- */
let reviews = [];   // {course, stars, tags[], comment, name, time}

function statsFor(code) {
  const list = reviews.filter(r => r.course === code);
  if (!list.length) return null;
  return { avg: list.reduce((s, r) => s + r.stars, 0) / list.length, n: list.length };
}

function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (ch !== "\r") cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

async function loadReviews() {
  if (!RATINGS.sheetCsv) return;
  try {
    const res = await fetch(RATINGS.sheetCsv + (RATINGS.sheetCsv.includes("?") ? "&" : "?") + "t=" + Date.now());
    const rows = parseCSV(await res.text());
    const head = rows.shift().map(h => h.trim().toLowerCase());
    const col = name => head.findIndex(h => h.includes(name));
    const c = { time: 0, course: col("course"), stars: col("stars"), tags: col("tags"), comment: col("comment"), name: col("name"), hidden: col("hide") };
    reviews = rows.map(r => ({
      time: r[c.time],
      course: (r[c.course] || "").replace(/\s/g, ""),
      stars: Math.max(1, Math.min(5, parseInt(r[c.stars], 10) || 0)),
      tags: c.tags >= 0 && r[c.tags] ? r[c.tags].split(/\s*[,،]\s*/).filter(Boolean) : [],
      comment: c.comment >= 0 ? (r[c.comment] || "").trim() : "",
      name: c.name >= 0 ? (r[c.name] || "").trim() : "",
      hidden: c.hidden >= 0 && String(r[c.hidden] || "").trim() !== ""
    })).filter(r => r.course && r.stars && !r.hidden);
  } catch (e) { console.warn("ratings load failed", e); }
}

/* ---------------- courses ---------------- */
let activeCat = "all";

function renderChips() {
  const box = $("#chips");
  const all = [{ id: "all", name: "الكل" }, ...CATS];
  box.replaceChildren(...all.map(c => {
    const n = c.id === "all" ? COURSES.length : COURSES.filter(x => x.cat === c.id).length;
    return el("button", {
      class: "chip", role: "tab", type: "button", "aria-selected": String(c.id === activeCat),
      onclick: () => { activeCat = c.id; renderChips(); renderGrid(); }
    }, c.name, el("span", { class: "n" }, ar(n)));
  }));
}

function renderGrid() {
  const q = norm($("#q").value);
  const list = COURSES.filter(c =>
    (activeCat === "all" || c.cat === activeCat) &&
    (!q || norm(c.code + c.en + c.ar).includes(q)));
  $("#grid").replaceChildren(...list.map(courseCard));
  $("#empty").hidden = list.length > 0;
}

function courseCard(c) {
  const st = statsFor(keyOf(c));
  const catName = CATS.find(x => x.id === c.cat).name;
  return el("article", { class: "course" },
    el("div", { class: "top-row" },
      el("span", { class: "code" }, c.code),
      st ? el("span", { class: "mini-stars", title: "متوسط التقييم" }, star(true), arDec(st.avg), el("span", {}, `(${ar(st.n)})`))
         : el("span", { class: "cat" }, catName)),
    el("h3", {}, c.ar),
    el("p", { class: "en" }, c.en),
    el("div", { class: "actions" },
      el("a", { class: "btn", href: DRIVE + c.id, target: "_blank", rel: "noopener" }, svg(ICONS.drive), "الملفات"),
      el("button", { class: "btn ghost", type: "button", onclick: () => pickToRate(c) }, svg(ICONS.star), "قيّم"))
  );
}

function renderExtras() {
  $("#extras").replaceChildren(...EXTRAS.map(([name, id, ico]) =>
    el("a", { class: "extra", href: DRIVE + id, target: "_blank", rel: "noopener" }, svg(ICONS[ico] || ICONS.drive), name)));
}

/* ---------------- rating form ---------------- */
let chosenStars = 0;
const chosenTags = new Set();
const STAR_WORDS = ["", "ضعيفة", "مقبولة", "جيدة", "ممتازة", "رهيبة"];

function renderStarInput() {
  const box = $("#r-stars");
  box.replaceChildren(...[1, 2, 3, 4, 5].map(n => {
    const b = el("button", {
      type: "button", role: "radio", "aria-checked": String(n === chosenStars),
      "aria-label": `${ar(n)} من ${ar(5)} — ${STAR_WORDS[n]}`, title: STAR_WORDS[n],
      onclick: () => { chosenStars = n; renderStarInput(); },
      onmouseenter: () => paint(n), onmouseleave: () => paint(chosenStars)
    }, star(n <= chosenStars));
    return b;
  }));
  function paint(k) { [...box.children].forEach((b, i) => b.firstChild.setAttribute("class", "star " + (i < k ? "on" : "off"))); }
}

function renderForm() {
  const sel = $("#r-course");
  sel.replaceChildren(el("option", { value: "" }, "اختر المادة…"),
    ...CATS.map(cat => el("optgroup", { label: cat.name },
      ...COURSES.filter(c => c.cat === cat.id).map(c => el("option", { value: keyOf(c) }, `${c.ar} — ${c.code}`)))));
  $("#r-tags").replaceChildren(...TAGS.map(t => el("button", {
    class: "tag-btn", type: "button", "aria-pressed": "false",
    onclick: e => { chosenTags.has(t) ? chosenTags.delete(t) : chosenTags.add(t); e.currentTarget.setAttribute("aria-pressed", String(chosenTags.has(t))); }
  }, t)));
  renderStarInput();
  $("#rate-form").addEventListener("submit", submitRating);
}

function pickToRate(c) {
  $("#r-course").value = keyOf(c);
  $("#ratings").scrollIntoView();
  setTimeout(() => $("#r-stars button")?.focus({ preventScroll: true }), 400);
}

function note(msg, kind = "") { const n = $("#r-note"); n.textContent = msg; n.className = "note " + kind; }

function alreadyRated(code) { try { return localStorage.getItem("mp-rated-" + code) === "1"; } catch { return false; } }
function markRated(code) { try { localStorage.setItem("mp-rated-" + code, "1"); } catch {} }

async function submitRating(e) {
  e.preventDefault();
  const course = $("#r-course").value;
  if (!course) return note("اختر المادة أول.", "err");
  if (!chosenStars) return note("اختر عدد النجوم.", "err");
  if (!RATINGS.formAction) return note("التقييمات بتتفعّل قريباً إن شاء الله.", "err");
  if (alreadyRated(course)) return note("قيّمت هالمادة من قبل. شكراً لك!", "err");

  const f = RATINGS.fields, body = new FormData();
  const entry = { course, stars: String(chosenStars), tags: [...chosenTags].join("، "),
                  comment: $("#r-comment").value.trim(), name: $("#r-name").value.trim() };
  for (const k in entry) if (f[k] && entry[k]) body.append(f[k], entry[k]);

  const btn = $("#r-submit"); btn.disabled = true; note("جاري الإرسال…");
  try {
    await fetch(RATINGS.formAction, { method: "POST", mode: "no-cors", body });
    markRated(course);
    reviews.unshift({ ...entry, stars: chosenStars, tags: [...chosenTags], time: new Date().toISOString() });
    note("وصل تقييمك، شكراً لك! 🌟", "ok");
    $("#rate-form").reset(); chosenStars = 0; chosenTags.clear();
    renderForm(); renderBoard(); renderGrid();
  } catch {
    note("ما قدرنا نرسل التقييم. تأكد من الإنترنت وجرّب مرة ثانية.", "err");
  } finally { btn.disabled = false; }
}

function renderBoard() {
  const byCode = Object.fromEntries(COURSES.map(c => [keyOf(c), c]));
  const ranked = COURSES.map(c => ({ c, s: statsFor(keyOf(c)) }))
    .filter(x => x.s).sort((a, b) => b.s.avg - a.s.avg || b.s.n - a.s.n).slice(0, 5);
  $("#top-list").replaceChildren(...(ranked.length ? ranked.map((x, i) =>
    el("li", {},
      el("span", { class: "rank" }, ar(i + 1)),
      el("span", { class: "nm" }, x.c.ar, el("small", {}, x.c.code)),
      el("span", { class: "mini-stars" }, star(true), arDec(x.s.avg), el("span", {}, `(${ar(x.s.n)})`))))
    : [el("li", { class: "muted" }, "ما فيه تقييمات للحين. كن أول واحد يقيّم!")]));

  const recent = reviews.filter(r => r.comment || r.tags.length).sort((a, b) => String(b.time).localeCompare(String(a.time))).slice(0, 6);
  $("#reviews").replaceChildren(...(recent.length ? recent.map(r => {
    const c = byCode[r.course];
    return el("li", {},
      el("div", { class: "rh" },
        el("strong", {}, r.name || "طالب ميكانيك"),
        el("span", {}, c ? c.ar : r.course),
        el("span", { class: "mini-stars" }, ...[1, 2, 3, 4, 5].map(n => star(n <= r.stars)))),
      r.comment ? el("p", {}, r.comment) : null,
      r.tags.length ? el("div", { class: "rt" }, ...r.tags.map(t => el("span", {}, t))) : null);
  }) : [el("li", { class: "muted" }, "الآراء بتظهر هني.")]));
}

/* ---------------- init ---------------- */
$("#stat-courses").textContent = ar(COURSES.length);
renderChips(); renderGrid(); renderExtras(); renderForm(); renderBoard();
$("#q").addEventListener("input", () => {
  if ($("#q").value && activeCat !== "all") { activeCat = "all"; renderChips(); }
  renderGrid();
});
loadReviews().then(() => { renderBoard(); renderGrid(); });
