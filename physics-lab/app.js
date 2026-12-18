(() => {
const LANG = document.documentElement.lang === "en" ? "en" : "ar";
const AR = LANG === "ar";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = (ar, en) => (AR ? ar : en);
const pick = v => (Array.isArray(v) ? (AR ? v[0] : v[1]) : v);
const DATA = window.LAB.courses;

const UI = {
  title: T("فاينل لاب الفيزياء", "Physics Lab Final"),
  intro: T("كل ما تحتاجه لاختبار اللاب فاينل في مادتي الفيزياء الهندسية: شرح مبسط لكل تجربة، ومحاكاة تفاعلية تتخيل بها التجربة، وأسئلة الاختبارات السابقة، وأسئلة متوقعة، وقوالب إكسل جاهزة.",
           "Everything you need for the lab final of both Engineering Physics courses: a clear explanation of every experiment, an interactive simulation, past exam questions, expected questions and ready Excel templates."),
  choose: T("اختر المادة", "Choose your course"),
  open: T("ادخل", "Open"),
  exps: T("التجارب", "Experiments"),
  explain: T("الشرح", "Explanation"), sim: T("المحاكاة", "Simulation"), qs: T("الأسئلة", "Questions"), files: T("الملفات والروابط", "Files & links"),
  aim: T("فكرة التجربة", "The main idea"), theory: T("النظرية باختصار", "Theory in brief"), fx: T("القوانين", "Key formulas"), steps: T("خطوات العمل", "Procedure"),
  all: T("الكل", "All"), past: T("اختبارات سابقة", "Past exams"), sheet: T("ورقة الإجابة", "Answer sheet"), exp: T("متوقعة", "Expected"), drill: T("تمارين قراءة", "Reading drills"),
  show: T("عرض الإجابة", "Show answer"), hide: T("إخفاء الإجابة", "Hide answer"), model: T("نموذج الإجابة", "Model answer"),
  count: n => T(`${n} سؤال`, `${n} questions`),
  excel: T("تحميل ملف الإكسل الجاهز", "Download the Excel template"),
  excelNote: T("الملف فيه بيانات مثال، وأعمدة الحساب والجراف وخط الاتجاه جاهزة. ضع قراءاتك في الخانات الصفراء وتتحدث النتائج تلقائيًا.",
               "The file has sample data with ready formula columns, chart and trendline. Put your readings in the yellow cells and the results update automatically."),
  pdf: T("ملخص التجربة PDF (مجلد التجربة في الدرايف)", "Experiment summary PDF (Drive folder)"),
  summary: T("الملخص الكامل للاب فاينل PDF", "Full lab-final summary PDF"),
  drive: T("مجلد المادة في الدرايف", "Course Drive folder"),
  home: T("الرئيسية", "Home"),
  right: T("✅ إجابة صحيحة", "✅ Correct"), wrong: T("❌ خطأ، حاول مرة أخرى", "❌ Wrong, try again"),
  solve: T("حلّ بنفسك واكتب النواتج النهائية", "Solve it yourself and type the final results"), res: T("الناتج", "Result"),
  check: T("صحّح", "Check"), clr: T("امسح", "Clear"), first: T("اكتب إجابتك أولًا.", "Type your answer first."), allok: T("كل النواتج صحيحة 👏", "All results are correct 👏"),
  some: (a, b) => T(`${a} من ${b} صحيحة. يمكنك فتح «عرض الإجابة» ومقارنة خطواتك.`, `${a} of ${b} correct. Open “Show answer” to compare your steps.`),
  g: { ok: T("✅ صحيح", "✅ Correct"), close: T("🟡 قريب جدًا، راجع التقريب", "🟡 Very close, check rounding"), unit: T("🔁 الرقم صحيح لكن الوحدة مختلفة", "🔁 Right number, different unit"), sign: T("± الرقم صحيح لكن الإشارة خاطئة", "± Right number, wrong sign"), bad: T("❌ خطأ، حاول مرة أخرى", "❌ Wrong, try again"), nan: T("⚠️ اكتب الناتج بالأرقام", "⚠️ Type a number") },
  xltab: T("بياناتك وملف الإكسل", "Your data & Excel"),
  feat: [[T("شرح مختصر", "Short explanation"), T("الفكرة والقوانين والخطوات", "Idea, formulas and procedure")],
         [T("محاكاة تفاعلية", "Interactive simulation"), T("غيّر القيم وشاهد النتيجة", "Change values and watch the result")],
         [T("أسئلة سابقة ومتوقعة", "Past & expected questions"), T("مع الحل النموذجي لكل سؤال", "With a model answer for each")],
         [T("قوالب إكسل", "Excel templates"), T("للتجارب التي فيها جراف", "For every graph experiment")]],
};
const KIND = { past: UI.past, sheet: UI.sheet, exp: UI.exp, drill: UI.drill };

// ---------- KaTeX
function tex(s) {
  if (!s) return "";
  if (!window.katex) return s;
  return s.replace(/\$([^$]+)\$/g, (_, m) => { try { return katex.renderToString(m, { throwOnError: false }); } catch (e) { return m; } });
}
function texDisplay(s) { try { return katex.renderToString(s, { throwOnError: false, displayMode: true }); } catch (e) { return s; } }

const hasXL = (ck, ex) => !!(window.DATALAB && window.DATALAB.specs[`${ck}_exp${ex.n}`]);
// ---------- views
const main = $("#main");
function home() {
  document.title = `${UI.title} | ${T("ميكانيك بلس", "MECH +")}`;
  main.innerHTML = `<section class="wrap home">
    <div class="hero"><span class="kicker"><b>PHYSICS LAB</b> ${T("الاختبار النهائي للمختبر", "Lab final exam")}</span>
    <h1>${UI.title}</h1><p>${UI.intro}</p></div>
    <div class="feat">${UI.feat.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>
    <h2 style="margin-top:22px">${UI.choose}</h2>
    <div class="cgrid">${Object.entries(DATA).map(([k, c]) => `<a class="ccard" href="#${k}">
      <div class="codes"><b>${c.code}</b><b>${c.alt}</b></div>
      <h2>${AR ? c.ar : c.en}</h2><p class="en" dir="ltr">${c.en}</p>
      <ol>${c.exps.map(e => `<li>${AR ? e.ar : e.en}</li>`).join("")}</ol>
      <span class="btn go">${UI.open} ←</span></a>`).join("")}</div></section>`;
  if (!AR) $$(".go", main).forEach(b => (b.textContent = UI.open + " →"));
}

function course(ck, n, sec) {
  const c = DATA[ck]; c.key = ck; const ex = c.exps.find(e => e.n == n) || c.exps[0];
  document.title = `${AR ? ex.ar : ex.en} · ${c.code} | ${T("ميكانيك بلس", "MECH +")}`;
  sec = sec || "explain";
  main.innerHTML = `<div class="wrap">
    <div class="crumb"><a href="#">${UI.home}</a> › <b>${AR ? c.ar : c.en}</b> <span class="qtag">${c.code} · ${c.alt}</span></div>
    <nav class="etabs" role="tablist">${c.exps.map(e => `<button class="etab" role="tab" data-n="${e.n}" aria-selected="${e.n == ex.n}"><b>${e.n}</b>${AR ? e.ar : e.en}</button>`).join("")}</nav>
    <div class="ehead"><h2>${T("التجربة", "Experiment")} ${ex.n}: ${AR ? ex.ar : ex.en}<small class="en" dir="ltr">${ex.en}</small></h2></div>
    <div class="stabs">${[["explain", UI.explain], ["sim", UI.sim], ...(hasXL(ck, ex) ? [["excel", UI.xltab]] : []), ["qs", `${UI.qs} (${ex.qs.length})`], ["files", UI.files]].map(([k, t]) => `<button class="chip" data-s="${k}" aria-pressed="${k === sec}">${t}</button>`).join("")}</div>
    <section class="sec" id="s-explain"></section><section class="sec" id="s-sim"></section><section class="sec" id="s-excel"></section><section class="sec" id="s-qs"></section><section class="sec" id="s-files"></section>
  </div>`;
  $(".etabs", main).addEventListener("click", e => { const b = e.target.closest(".etab"); if (b) location.hash = `${ck}-${b.dataset.n}-${curSec()}`; });
  $(".stabs", main).addEventListener("click", e => { const b = e.target.closest(".chip"); if (b) location.hash = `${ck}-${ex.n}-${b.dataset.s}`; });
  const sel = $(`.etab[aria-selected=true]`, main); if (sel) sel.scrollIntoView({ block: "nearest", inline: "center" });
  renderExplain(ex); renderSim(ck, ex); renderQs(ex); renderFiles(c, ex);
  if (hasXL(ck, ex)) { $("#s-excel").innerHTML = `<div class="card"><h3>${UI.xltab}</h3><div class="xlhost"></div></div>`; window.DATALAB.mount($("#s-excel .xlhost"), `${ck}_exp${ex.n}`, { AR, T }); }
  $$(".sec", main).forEach(s => s.classList.toggle("on", s.id === "s-" + sec));
  function curSec() { const b = $(".stabs .chip[aria-pressed=true]", main); return b ? b.dataset.s : "explain"; }
}

function renderExplain(ex) {
  const steps = AR ? ex.steps[0] : ex.steps[1];
  $("#s-explain").innerHTML = `<div class="two">
    <div class="card"><h3>${UI.aim}</h3><p>${tex(pick(ex.aim))}</p><h3 style="margin-top:12px">${UI.theory}</h3>
      <ul class="pts">${ex.theory.map(t => `<li>${tex(pick(t))}</li>`).join("")}</ul></div>
    <div style="display:grid;gap:16px;align-content:start">
      <div class="card"><h3>${UI.fx}</h3><div class="fx">${ex.formulas.map(f => `<div>${texDisplay(f)}</div>`).join("")}</div></div>
      <div class="card"><h3>${UI.steps}</h3><ol class="ol2">${steps.map(s => `<li>${tex(s)}</li>`).join("")}</ol></div>
    </div></div>`;
}

function renderSim(ck, ex) {
  const box = $("#s-sim");
  const fn = window.SIMS && window.SIMS[ex.sim];
  box.innerHTML = `<div class="card"><h3>${UI.sim}: ${AR ? ex.ar : ex.en}</h3><div class="simhost"></div></div>`;
  if (fn) fn($(".simhost", box), { AR, T, tex });
}

function renderQs(ex) {
  const box = $("#s-qs");
  const kinds = ["all", ...["past", "sheet", "exp", "drill"].filter(k => ex.qs.some(q => q.k === k))];
  box.innerHTML = `<div class="qf">${kinds.map((k, i) => `<button class="chip" data-k="${k}" aria-pressed="${i === 0}">${k === "all" ? UI.all : KIND[k]} (${k === "all" ? ex.qs.length : ex.qs.filter(q => q.k === k).length})</button>`).join("")}</div>
    <div class="qlist">${ex.qs.map((q, i) => qcard(q, i)).join("")}</div>`;
  $(".qf", box).addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".qf .chip", box).forEach(c => c.setAttribute("aria-pressed", c === b));
    $$(".qc", box).forEach(c => (c.style.display = b.dataset.k === "all" || c.dataset.k === b.dataset.k ? "" : "none"));
  });
  box.addEventListener("click", e => {
    const card = e.target.closest(".qc"); if (!card) return;
    const li = e.target.closest(".opts li");
    if (li && !card.classList.contains("solved")) {
      const c = +card.dataset.c, i = $$(".opts li", card).indexOf(li), msg = $(".qmsg", card);
      if (i === c) {
        li.classList.add("right"); card.classList.add("solved"); msg.className = "qmsg ok-t"; msg.textContent = UI.right;
        reveal(card); celebrate();
      } else {
        li.classList.remove("wrong"); void li.offsetWidth; li.classList.add("wrong");
        msg.className = "qmsg bad-t"; msg.textContent = UI.wrong;
      }
    }
    if (e.target.closest(".show")) {
      const open = card.classList.toggle("open");
      e.target.closest(".show").textContent = open ? UI.hide : UI.show;
      if (open) markRight(card);
    }
    const go = e.target.closest("[data-s]");
    if (go) {
      const self = go.closest(".self"), T2 = JSON.parse(self.dataset.t);
      if (go.dataset.s === "clr") { $$("input", self).forEach(x => (x.value = "")); $$(".sf", self).forEach(f => (f.className = "sf")); $$(".sm", self).forEach(m => (m.textContent = "")); $(".sres2", self).textContent = ""; return; }
      let ok = 0, filled = 0;
      $$("input", self).forEach(inp => {
        const t = T2[+inp.dataset.i], g = grade(t, inp.value), f = inp.closest(".sf");
        f.className = "sf " + g; $(".sm", f).textContent = g === "empty" ? "" : UI.g[g];
        if (g !== "empty") filled++; if (g === "ok" || g === "close") ok++;
      });
      const r = $(".sres2", self);
      if (!filled) { r.textContent = UI.first; return; }
      if (ok === T2.length) { r.innerHTML = `<b>${UI.allok}</b>`; card.classList.add("solved"); reveal(card); celebrate(); }
      else r.innerHTML = `<b>${UI.some(ok, T2.length)}</b>`;
    }
  });
  box.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches(".self input")) { e.preventDefault(); $("[data-s=go]", e.target.closest(".self")).click(); } });
  function markRight(card) { const c = +card.dataset.c; $$(".opts li", card).forEach((x, i) => { if (i === c) x.classList.add("right"); }); }
  function reveal(card) { card.classList.add("open"); const b = $(".show", card); if (b) b.textContent = UI.hide; markRight(card); }
}
function normNum(s) {
  s = String(s).trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".").replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/[×xX*]10\^?/g, "e").replace(/,/g, ".");
  const m = s.match(/^[+\-]?(\d+\.?\d*|\.\d+)(e[+\-]?\d+)?/i); return m ? Number(m[0]) : NaN;
}
function grade(t, raw) {
  if (!String(raw).trim()) return "empty"; const x = normNum(raw); if (isNaN(x)) return "nan"; const v = t.v;
  const rel = (a, b) => (b === 0 ? (Math.abs(a) < 5e-4 ? 0 : 1) : Math.abs(a - b) / Math.abs(b));
  const r = rel(x, v); if (r <= 0.02) return "ok"; if (r <= 0.05) return "close";
  for (const f of [1e3, 1e-3, 1e6, 1e-6, 100, 0.01]) if (rel(x * f, v) <= 0.02) return "unit";
  if (rel(-x, v) <= 0.02) return "sign"; return "bad";
}
function targets(blocks) {
  const out = [];
  blocks.forEach(h => {
    const re = /<b>(.*?)<\/b>/g; let m;
    while ((m = re.exec(h)) && out.length < 4) {
      const txt = m[1].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
      if (/±|×\s*10|\(/.test(txt)) continue;
      const mm = txt.match(/^([−\-]?\d[\d,]*\.?\d*(?:e[+\-]?\d+)?)\s*(.*)$/i); if (!mm) continue;
      const v = Number(mm[1].replace(/,/g, "").replace("−", "-")); if (!isFinite(v)) continue;
      let pre = h.slice(0, m.index).split(/<br\s*\/?>|,|;|\n/).pop().replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
      let lab = pre.split("=")[0].replace(/[→←]/g, "").trim(); if (!lab || lab.length > 22) lab = "";
      out.push({ h: lab, u: mm[2].trim(), v });
    }
  });
  return out;
}
function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const o = document.createElement("div"); o.className = "cele"; o.setAttribute("aria-hidden", "true");
  const cols = ["#E6A23C", "#C0522B", "#3D6A9E", "#5E8C61", "#F2D28B"]; let bits = "";
  for (let i = 0; i < 36; i++) { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 180; bits += `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;background:${cols[i % 5]};animation-delay:${(Math.random() * 0.12).toFixed(2)}s"></i>`; }
  o.innerHTML = `<div class="cbox"><img src="${$(".brand img").getAttribute("src")}" alt=""><b>${T("أحسنت!", "Well done!")}</b><span>${T("ميكانيك بلس", "Mechanic Plus")} <bdi dir="ltr">MECH +</bdi></span>${bits}</div>`;
  document.body.appendChild(o); setTimeout(() => o.classList.add("out"), 1700); setTimeout(() => o.remove(), 2200);
}
function selfBox(q, blocks) {
  if (q.o) return "";
  const T2 = targets(blocks); if (!T2.length) return "";
  return `<div class="self" data-t='${JSON.stringify(T2).replace(/'/g, "&#39;")}'><p class="hint" style="margin-top:0">${UI.solve}</p><div class="sgrid">${T2.map((t, i) => `<label class="sf"><span class="sh"><bdi dir="ltr">${t.h || UI.res + " " + (i + 1)}</bdi></span><span class="sin"><input type="text" autocomplete="off" dir="ltr" data-i="${i}">${t.u ? `<b dir="ltr">${t.u}</b>` : ""}</span><span class="sm"></span></label>`).join("")}</div><div class="acts"><button class="btn gold" type="button" data-s="go">${UI.check}</button><button class="btn ghost" type="button" data-s="clr">${UI.clr}</button></div><div class="sres2"></div></div>`;
}
function qcard(q, i) {
  const text = !AR && q.te ? q.te : q.t;
  const isen = !/[\u0600-\u06FF]/.test(text.replace(/<[^>]+>/g, ""));
  const blocks = !AR && q.be ? q.be : q.ba;
  const opts = q.o ? `<ol class="opts${q.o.some(o => o.length > 38) ? " one" : ""}">${q.o.map((o, j) => `<li><span class="ol">${"abcdefgh"[j]}</span><span>${o}</span></li>`).join("")}</ol>` : "";
  const right = q.o && q.c != null ? `<p><b>${"abcdefgh"[q.c]}) ${q.o[q.c]}</b></p>` : "";
  const fix = h => (AR ? h : h.replace(/src="img\//g, 'src="../img/'));
  return fix(`<article class="qc" data-k="${q.k}" data-c="${q.c ?? -1}">
    <div class="qh"><span class="qn">Q${i + 1}</span><span class="qtag">${q.tag}</span><span class="qk">${KIND[q.k]}</span></div>
    <div class="qt" ${isen ? 'dir="ltr"' : ""}>${tex(text)}</div>${opts}
    <div class="qmsg"></div>${selfBox(q, blocks)}
    <div class="qact"><button class="btn ghost show" type="button">${UI.show}</button></div>
    <div class="qa"><div class="at">✔ ${UI.model}</div>${right}${blocks.join("")}${(AR ? q.ar : q.en) ? `<p>${tex(AR ? q.ar : q.en)}</p>` : ""}</div></article>`);
}

function renderFiles(c, ex) {
  const links = (ex.links || []).map(l => `<a class="btn ghost" href="${l[2]}" target="_blank" rel="noopener">${AR ? l[0] : l[1]}</a>`).join("");
  $("#s-files").innerHTML = `<div class="two">
    <div class="card"><h3>${T("ملف الإكسل", "Excel file")}</h3>${hasXL(c.key, ex) ? `<p>${T("أدخل بياناتك في قسم «بياناتك وملف الإكسل» وحمّل الملف بالجراف وورقة الخطوات.", "Enter your data in “Your data & Excel” and download the file with the chart and the Steps sheet.")}</p><a class="btn gold" href="#${c.key}-${ex.n}-excel">${UI.xltab}</a>` : `<p class="empty2">${T("هذه التجربة لا تحتاج جرافًا في الإكسل؛ ركّز على قراءة الشاشة في المحاكاة وتمارين القراءة.", "This experiment has no Excel graph; focus on screen reading in the simulation and the reading drills.")}</p>`}</div>
    <div class="card"><h3>${T("الملخصات والروابط", "Summaries & links")}</h3><div class="dl">
      <a class="btn" href="https://drive.google.com/drive/folders/${ex.folder}" target="_blank" rel="noopener">${UI.pdf}</a>
      <a class="btn ghost" href="${c.summary}" target="_blank" rel="noopener">${UI.summary}</a>
      <a class="btn ghost" href="${c.drive}" target="_blank" rel="noopener">${UI.drive}</a>${links}</div></div></div>`;
}

// ---------- router
let CUR = "";
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^(p1|p2)(?:-(\d+))?(?:-(\w+))?$/);
  if (!m) { CUR = ""; home(); window.scrollTo({ top: 0 }); return; }
  const id = m[1] + "-" + (m[2] || 1), sec = m[3] || "explain";
  if (id === CUR && $("#s-" + sec)) {
    $$(".sec", main).forEach(s => s.classList.toggle("on", s.id === "s-" + sec));
    $$(".stabs .chip", main).forEach(b => b.setAttribute("aria-pressed", b.dataset.s === sec));
    return;
  }
  CUR = id; course(m[1], m[2] || 1, sec); window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", route);
$$(".lang").forEach(a => a.addEventListener("click", () => { a.href = a.getAttribute("href").split("#")[0] + location.hash; }));
let tries = 0;
function boot() { if ((!window.katex && tries++ < 60) || !window.SIMS || !window.DATALAB) return setTimeout(boot, 60); route(); if (!window.katex) waitTex(); }
function waitTex() { if (window.katex) { CUR = ""; return route(); } setTimeout(waitTex, 300); }
boot();
})();
