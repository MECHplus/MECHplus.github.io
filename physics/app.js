/* MECH + — step-by-step physics lessons */
import { COURSES, READY } from "./course.js";
import { SIMS } from "./sims.js";
import "./sims2.js";
import "./sims3.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $("#main"), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KEY = "mp_physics_v1";

/* ---------- text + math ---------- */
const MAC = { "\\ii": "\\hat{\\imath}", "\\jj": "\\hat{\\jmath}", "\\kk": "\\hat{k}", "\\V": "\\vec{#1}", "\\ms": "\\,\\text{m/s}", "\\mss": "\\,\\text{m/s}^2", "\\mt": "\\,\\text{m}", "\\sc": "\\,\\text{s}", "\\kg": "\\,\\text{kg}", "\\nt": "\\,\\text{N}", "\\jl": "\\,\\text{J}", "\\nm": "\\,\\text{N}\\cdot\\text{m}", "\\rs": "\\,\\text{rad/s}", "\\rss": "\\,\\text{rad/s}^2", "\\dg": "^\\circ" };
const K = (m, d) => { try { return window.katex.renderToString(m, { displayMode: d, throwOnError: false, strict: false, macros: { ...MAC } }); } catch { return `<span dir="ltr">${esc(m)}</span>`; } };
/* a display with \qquad or \;\Rightarrow\; wraps into pieces on narrow screens */
const KD = m => { const P = m.replace(/\\;\\Rightarrow\\;/g, "\\qquad{}\\Rightarrow\\ ").split(/\\qquad(?:\\qquad)?/).map(x => x.trim()).filter(Boolean); return P.length < 2 || /underbrace/.test(m) ? K(m, true) : `<span class="dsp">${P.map(x => `<span class="${x.startsWith("{}\\Rightarrow") ? "imp" : ""}">${K(x, true)}</span>`).join("")}</span>`; };
/* keep "24 m", "−9.8", "v = 0" left-to-right inside Arabic sentences */
const UN = "(?:km\\/s²|m\\/s²|km\\/h|m\\/s|rad\\/s|kg|km|cm|min|rad|rev|Hz|Pa|m|s|h|N|J|W|g)(?![A-Za-z])";
const U0 = /(?:[A-Za-z]\s=\s[−+]?\d+(?:\.\d+)?|[−+]\d+(?:\.\d+)?|\d+(?:\.\d+)?(?=°|\s(?:m|s|km|min|h|cm|N|J|W|kg|g|rad|rev|Hz|Pa)(?![A-Za-z])))(?:°|\s(?:km\/s²|m\/s²|km\/h|m\/s|rad\/s|kg|km|cm|min|rad|rev|Hz|Pa|m|s|h|N|J|W|g)(?![A-Za-z]))?/g;
/* whole expressions such as 180 − 37 = 143° stay left-to-right inside Arabic text */
const U = new RegExp(`[−+]?\\d+(?:\\.\\d+)?(?:°|\\s${UN})?(?:\\s[+−×=]\\s[−+]?\\d+(?:\\.\\d+)?(?:°|\\s${UN})?)+|${U0.source}`, "g");
const ltr = (s, on) => on ? s.split(/(<[^>]*>)/).map(p => p[0] === "<" ? p : p.replace(U, '<bdi dir="ltr">$&</bdi>')).join("") : s;
const tex = s => String(s ?? "").split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map(p => p.startsWith("$$") ? KD(p.slice(2, -2)) : p[0] === "$" && p.length > 1 ? K(p.slice(1, -1), false) : p).map((p, i) => i % 2 ? p   : ltr(p, /[\u0600-\u06FF]/.test(s) && !/<svg/.test(s))).join("");
/* long equations on phones: break at the equals signs first, then shrink */
const eqs = t => { const P = [""]; let d = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if ("{([".includes(c)) d++; else if ("})]".includes(c)) d--; if (c === "=" && !d) P.push(""); else P[P.length - 1] += c; } return P.map(x => x.trim()); };
const fit = r => $$(".katex-display", r).forEach(e => {
  if (e._h) { e.innerHTML = e._h; e._h = null; } e.style.fontSize = ""; const W = e.clientWidth, big = () => e.scrollWidth > W + 1; if (!W || !big()) return;
  if (W / e.scrollWidth < .87) { const t = $("annotation", e)?.textContent || "", P = eqs(t); if (P.length > 1 && !/\\begin|\\Rightarrow/.test(t)) { const sh = P[0].replace(/\\[a-zA-Z]+|[{}_^\s]/g, "").length < 9, L = sh ? [P[0] + "&=" + P[1], ...P.slice(2).map(x => "&=" + x)] : ["&" + P[0], ...P.slice(1).map(x => "&=" + x)]; if (L.length > 1) { const q = document.createElement("div"); q.innerHTML = K(`\\begin{aligned}${L.join("\\\\[6pt]")}\\end{aligned}`, true); e._h = e.innerHTML; e.innerHTML = q.firstChild.innerHTML; } } }
  if (big()) e.style.fontSize = Math.max(.72, W / e.scrollWidth * .985) + "em";
});
addEventListener("resize", () => fit(main));
const texNode = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) if (w.currentNode.nodeValue.includes("$")) a.push(w.currentNode); a.forEach(t => { const s = document.createElement("span"); s.innerHTML = tex(esc(t.nodeValue)); t.replaceWith(...s.childNodes); }); };

/* ---------- progress: local first, merged with the account after sign-in ----------
   P[chapter] = { "L1a": 1 (right first time / read) | 2 (after retry or solution) , _exam: best %, _last: lesson id } */
let P = {}, user = null, fb = null, saveT = {};
try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
const merge = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = k === "_exam" ? Math.max(a[k] || 0, b[k]) : k === "_last" ? (a[k] || b[k]) : a[k] ? Math.min(a[k], b[k]) : b[k]; return o; };
const total = ch => ch.lessons.reduce((s, l) => s + (l.exam ? 1 : l.steps.length), 0);
const lessonDone = (ch, l) => { const p = P[ch.id] || {}; return l.exam ? (p._exam != null ? 1 : 0) : l.steps.filter(s => p[l.id + s.id]).length; };
const chDone = ch => ch.lessons.reduce((s, l) => s + lessonDone(ch, l), 0);
const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
function mark(ch, key, val) {
  const p = (P[ch.id] ??= {}); if (key[0] !== "_" && p[key]) return; p[key] = val; store(); push(ch);
}
function push(ch) { if (!user || !fb) return; clearTimeout(saveT[ch.id]); saveT[ch.id] = setTimeout(() => fb.saveProgress("learn_" + ch.id, P[ch.id], total(ch)).catch(e => { console.warn(e); toast("لم نتمكن من حفظ تقدمك في حسابك. هو محفوظ في هذا الجهاز."); }), 900); }

/* ---------- account ---------- */
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3600); };
const ERR = { "auth/invalid-email": "البريد الإلكتروني غير صحيح.", "auth/missing-password": "اكتب كلمة المرور.", "auth/weak-password": "كلمة المرور ستة أحرف على الأقل.", "auth/email-already-in-use": "هذا البريد مسجل من قبل. سجّل الدخول به.", "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة.", "auth/wrong-password": "البريد أو كلمة المرور غير صحيحة.", "auth/user-not-found": "لا يوجد حساب بهذا البريد.", "auth/too-many-requests": "محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.", "auth/popup-closed-by-user": "أُغلقت نافذة Google قبل إتمام الدخول.", "auth/popup-blocked": "منع المتصفح نافذة Google. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.", "auth/network-request-failed": "تحقق من اتصالك بالإنترنت." };
function acct() {
  const a = $("#acct");
  if (!user) { a.innerHTML = `<button class="btn sm gold" type="button">تسجيل الدخول</button>`; a.firstChild.onclick = auth; return; }
  const nm = user.displayName || user.email || "؟";
  a.innerHTML = `<button class="ava" type="button" aria-label="حسابي" aria-expanded="false">${esc(nm.trim()[0])}</button><div class="menu" hidden><b>${esc(nm)}</b><small>تقدمك يُحفظ في حسابك</small><a href="../me.html">صفحة حسابي</a><button type="button">تسجيل الخروج</button></div>`;
  const b = $(".ava", a), m = $(".menu", a); b.onclick = e => { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute("aria-expanded", !m.hidden); }; $("button:not(.ava)", a).onclick = async () => {
    /* save first, then clear this device so the next student starts clean */
    try { for (const id of READY) if (P[id]) { clearTimeout(saveT[id]); await fb.saveProgress("learn_" + id, P[id], total(await load(id))); } } catch (e) { console.warn(e); toast("لم نتمكن من حفظ تقدمك. تحقق من الاتصال ثم أعد تسجيل الخروج."); return; }
    await fb.signOut(); P = {}; store(); route(); toast("تم تسجيل الخروج، وتقدمك محفوظ في حسابك."); };
}
document.addEventListener("click", () => { const m = $("#acct .menu"); if (m) m.hidden = true; });
function auth() {
  if (!fb) { toast("خدمة الحسابات غير متاحة الآن. تقدمك محفوظ في هذا الجهاز."); return; }
  let up = false; const d = document.createElement("dialog"); d.className = "dlg";
  d.innerHTML = `<form><button type="button" class="x" aria-label="إغلاق">×</button><h2>احفظ تقدمك</h2><p>حساب واحد لكل مواقع ميكانيك بلس. يبقى تقدمك معك على أي جهاز.</p><button type="button" class="btn ggl">المتابعة بحساب Google</button><div class="or"><span>أو بالبريد الإلكتروني</span></div><label class="nm" hidden>الاسم<input name="n" autocomplete="name" maxlength="40"></label><label>البريد الإلكتروني<input name="e" type="email" dir="ltr" autocomplete="email" required></label><label>كلمة المرور<input name="p" type="password" dir="ltr" autocomplete="current-password" required></label><p class="err" role="alert"></p><button class="btn gold go">دخول</button><div class="alt"><button type="button" class="lnk sw">ليس لديك حساب؟ أنشئ حسابًا</button><button type="button" class="lnk fg">نسيت كلمة المرور؟</button></div></form>`;
  document.body.append(d); d.showModal(); const f = $("form", d), er = $(".err", d);
  const busy = async fn => { er.textContent = ""; $$("button", d).forEach(b => (b.disabled = true)); try { await fn(); d.close(); toast("تم الدخول. تقدمك محفوظ في حسابك."); } catch (e) { console.warn(e); er.textContent = ERR[e?.code] || "حدث خطأ. أعد المحاولة."; } $$("button", d).forEach(b => (b.disabled = false)); };
  $(".x", d).onclick = () => d.close(); d.onclose = () => d.remove(); $(".ggl", d).onclick = () => busy(fb.signInGoogle);
  $(".sw", d).onclick = () => { up = !up; $(".nm", d).hidden = !up; $(".go", d).textContent = up ? "إنشاء الحساب" : "دخول"; $(".sw", d).textContent = up ? "لديك حساب؟ سجّل الدخول" : "ليس لديك حساب؟ أنشئ حسابًا"; f.p.autocomplete = up ? "new-password" : "current-password"; };
  $(".fg", d).onclick = async () => { if (!f.e.value) { er.textContent = "اكتب بريدك أولًا."; return; } try { await fb.resetPassword(f.e.value.trim()); er.textContent = "أرسلنا رابط تغيير كلمة المرور إلى بريدك."; } catch (e) { er.textContent = ERR[e?.code] || "حدث خطأ. أعد المحاولة."; } };
  f.onsubmit = e => { e.preventDefault(); busy(() => up ? fb.signUpEmail(f.n.value.trim(), f.e.value.trim(), f.p.value) : fb.signInEmail(f.e.value.trim(), f.p.value)); };
}
import("../fb.js").then(m => {
  if (!m.ready) return; fb = m;
  m.onUser(async u => {
    user = u; acct(); if (!u) return;
    try { const r = await m.getLearnProgress(); let ch = false; for (const k in r) { const n = merge(P[k], r[k]); if (JSON.stringify(n) !== JSON.stringify(P[k])) { P[k] = n; ch = true; } } store(); for (const id of READY) if (P[id]) push(await load(id)); if (ch && !$(".lesson")) route(); }
    catch (e) { console.warn(e); toast("تعذر جلب تقدمك من حسابك. نعرض المحفوظ في هذا الجهاز."); }
  });
}).catch(e => console.warn(e));

/* ---------- pages ---------- */
const cache = {}; const load = async id => (cache[id] ??= (await import(`./c/${id}.js`)).default);
const ring = (v, s = 46) => { const r = 19, c = 2 * Math.PI * r; return `<svg class="ring" width="${s}" height="${s}" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="${r}"/><circle class="v" cx="23" cy="23" r="${r}" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 23 23)"/></svg>`; };
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const go = h => { location.hash = h; };

async function home() {
  document.title = "شرح الفيزياء ١ و ٢ خطوة بخطوة | ميكانيك بلس";
  const rd = {}; for (const id of READY) { const c = await load(id); rd[id] = pct(chDone(c), total(c)); }
  const last = READY.find(id => rd[id] > 0 && rd[id] < 100), lc = last && await load(last), ll = lc && (lc.lessons.find(l => l.id === P[last]._last && lessonDone(lc, l) < (l.exam ? 1 : l.steps.length)) || lc.lessons.find(l => lessonDone(lc, l) < (l.exam ? 1 : l.steps.length)));
  main.innerHTML = `<section class="hero"><div><h1>افهم الفكرة،<br>ثم حلّ سؤال الاختبار عليها.</h1><p>شرح مقرري الفيزياء في جامعة السلطان قابوس بالعربية، مبني على سلايدات المقرر واختباراته السابقة. كل فكرة تتبعها محاكاة أو مثال، ثم سؤال من اختبار فعلي.</p>
    <div class="acts">${ll ? `<a class="btn gold" href="#${last}/${ll.id}">أكمل: ${ll.t}</a>` : `<a class="btn gold" href="#p1c3">ابدأ بأول شابتر جاهز</a>`}</div></div><div class="hs" id="hs"></div></section>
    ${Object.entries(COURSES).map(([k, c]) => `<section class="course ${k}" id="${k}"><header><span class="bign" aria-hidden="true">${c.n}</span><div><h2>${c.ar}</h2><p>${c.sub}</p><bdi class="code" dir="ltr">${c.code}</bdi></div></header>
      <ol class="chs-list">${c.chapters.map(([n, ar, en, only]) => { const id = `${k}c${n}`, r = READY.includes(id), b = `<span class="cn">${r ? ring(rd[id]) : ""}<b>${n}</b></span><span class="ct"><b>${ar}</b><small dir="ltr">${en}</small></span>${only ? `<em dir="ltr">${only}</em>` : ""}`; return `<li>${r ? `<a class="chp" href="#${id}">${b}<i class="st">${rd[id] ? rd[id] + "%" : "جاهز"}</i></a>` : `<div class="chp off">${b}<i class="st">قيد الإعداد</i></div>`}</li>`; }).join("")}</ol></section>`).join("")}`;
  heroSim($("#hs"));
}
/* signature: one ball, three graphs drawing themselves */
function heroSim(h) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, T = 5, g = 9.8, v0 = 24.5, W = 300, y = t => v0 * t - g / 2 * t * t, v = t => v0 - g * t; let t0;
  const pt = (f, lo, hi, oy, t) => { let s = ""; for (let i = 0; i <= 60 * t / T; i++) { const u = i * T / 60; s += (i ? "L" : "M") + (70 + u / T * (W - 90)).toFixed(1) + " " + (oy + 74 - (f(u) - lo) / (hi - lo) * 66).toFixed(1); } return s; };
  const draw = t => { const by = 262 - y(t) / 30.7 * 220; h.innerHTML = `<svg viewBox="0 0 ${W} 280" direction="ltr" aria-hidden="true"><path d="M8 274H54" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="${by}" r="9" fill="var(--c-x)"/>` + [["y", y, 0, 31, 4, "x"], ["v", v, -25, 25, 98, "v"], ["a", () => -9.8, -20, 20, 192, "a"]].map(([n, f, lo, hi, oy, c]) => `<path d="M70 ${oy}V${oy + 78}M70 ${lo ? oy + 41 : oy + 76}H${W - 8}" stroke="var(--line)" stroke-width="2" fill="none"/><path d="${pt(f, lo, hi, oy, t)}" stroke="var(--c-${c})" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="${W - 14}" y="${oy + 18}" text-anchor="end" font-size="19" font-style="italic" font-weight="700" fill="var(--c-${c})">${n}</text>`).join("") + `</svg>`; };
  if (still) return draw(T); const f = t => { if (!h.isConnected) return; t0 ??= t; const u = (t - t0) / 1000 % 6.4; draw(Math.min(u, T)); requestAnimationFrame(f); }; requestAnimationFrame(f);
}

async function chapter(id) {
  const ch = await load(id), c = COURSES[id.slice(0, 2)], d = chDone(ch), T = total(ch), p = P[id] || {}; document.title = `${ch.ar} | ميكانيك بلس`;
  const next = ch.lessons.find(l => lessonDone(ch, l) < (l.exam ? 1 : l.steps.length)), qs = ch.lessons.flatMap(l => l.exam ? [] : l.steps.filter(s => s.k === "q" || s.k === "num").map(s => p[l.id + s.id])).filter(Boolean), first = qs.filter(v => v === 1).length;
  main.innerHTML = `<nav class="crumb"><a href="#">الشباتر</a><span>${c.ar}</span></nav><section class="chead"><div><span class="kick" dir="ltr">Chapter ${ch.n}${(o => o ? " · " + o : "")((c.chapters.find(x => x[0] === ch.n) || [])[3])}</span><h1>${ch.ar}</h1><p class="en" dir="ltr">${ch.en}</p><p>${ch.intro}</p><a class="btn gold" href="#${id}/${(next || ch.lessons[0]).id}">${d ? next ? "أكمل: " + next.t : "راجع من البداية" : "ابدأ الدرس الأول"}</a></div>
    <dl class="stats"><div><dt>أنجزت</dt><dd>${pct(d, T)}%</dd></div><div><dt>صحيح من أول محاولة</dt><dd>${qs.length ? `<bdi dir="ltr">${first} / ${qs.length}</bdi>` : "—"}</dd></div><div><dt>أفضل نتيجة في الاختبار</dt><dd>${p._exam != null ? p._exam + "%" : "—"}</dd></div></dl></section>
    <ol class="path">${ch.lessons.map((l, i) => { const a = lessonDone(ch, l), b = l.exam ? 1 : l.steps.length, q = l.steps.filter(s => s.k === "q" || s.k === "num").length, s = l.steps.filter(s => s.k === "sim").length; return `<li class="${a >= b ? "ok" : l === next ? "now" : ""}"><a href="#${id}/${l.id}"><span class="cn">${ring(pct(a, b), 54)}<b>${a >= b ? "✓" : i + 1}</b></span><span class="ct"><b>${l.t}</b><small dir="ltr">${l.en}</small></span><span class="meta">${s ? `<i>${cnt(s, "محاكاة", "محاكاتان", "محاكيات", "محاكاة")}</i>` : ""}<i>${cnt(q, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")}</i><i>${cnt(l.min, "دقيقة", "دقيقتان", "دقائق", "دقيقة")}</i></span></a></li>`; }).join("")}</ol>
    ${user ? "" : `<p class="save">تقدمك محفوظ في هذا الجهاز فقط. <button class="lnk" type="button">سجّل الدخول</button> ليبقى معك على أي جهاز.</p>`}`;
  const b = $(".save .lnk"); if (b) b.onclick = auth;
}

/* ---------- lesson ---------- */
const TAG = { say: "شرح", sim: "محاكاة", ex: "مثال محلول", q: "سؤال", num: "سؤال حسابي", sum: "خلاصة" };
const extras = s => (s.key ? `<div class="key">${tex("$$" + s.key + "$$")}</div>` : "") + (s.after ? tex(s.after) : "") + (s.fig && s.k === "say" ? `<figure>${s.fig}</figure>` : "") + (s.warn ? `<p class="warn">${tex(s.warn)}</p>` : "");
const steps = (sol, open) => `<ol class="sol">${sol.map(([t, h], i) => `<li ${open || !i ? "" : "hidden"}><b>${tex(t)}</b><div>${tex(h)}</div></li>`).join("")}</ol>`;
const head = s => `<header><span class="tag">${TAG[s.k]}</span>${s.tag ? `<span class="from"><bdi>${s.tag}</bdi></span>` : ""}${s.t ? `<h2>${tex(s.t)}</h2>` : ""}</header>`;
const quest = s => `<div class="qt" dir="ltr">${tex(s.q)}</div>${s.fig ? `<figure>${s.fig}</figure>` : ""}`;
const opts = s => `<div class="opts${s.o.every(o => o.length < 4) ? " fg" : ""}" dir="ltr">${s.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><b>${"abcdef"[i]}</b><span>${tex(o)}</span></button>`).join("")}</div>`;
function body(s) {
  if (s.k === "say") return head(s) + tex(s.h) + extras(s);
  if (s.k === "sim") return head(s) + tex(s.h) + `<div class="simhost" data-sim="${s.sim}"></div>`;
  if (s.k === "ex") return head(s) + quest(s) + (s.idea ? `<div class="idea"><b>فكرة السؤال</b>${tex(s.idea)}</div>` : "") + `<p class="think">فكّر في الخطوة الأولى قبل أن تفتحها.</p><div class="exsol" hidden>${steps(s.sol)}</div><button class="btn ghost more" type="button">افتح الخطوة الأولى</button>` + (s.warn ? `<p class="warn">${tex(s.warn)}</p>` : "");
  if (s.k === "q") return head(s) + quest(s) + opts(s) + `<p class="fb" role="status"></p><div class="ans" hidden>${tex(s.sol)}</div>`;
  if (s.k === "num") return head(s) + quest(s) + (s.note ? `<p class="note">${tex(s.note)}</p>` : "") + nums(s) + `<div class="acts"><button class="btn gold chk" type="button">صحّح</button><button class="btn ghost hint" type="button">ساعدني بخطوة</button><button class="lnk show" type="button">اعرض الحل كاملًا</button></div><p class="fb" role="status"></p><div class="ans" hidden>${s.idea ? `<div class="idea"><b>فكرة السؤال</b>${tex(s.idea)}</div>` : ""}${steps(s.sol)}</div>`;
  return head(s) + `<ul class="pts">${s.items.map(x => `<li>${tex(x)}</li>`).join("")}</ul>`;
}
const toNum = s => { s = String(s).trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[−–]/g, "-").replace(/\s/g, "").replace(/٬/g, "").replace(/[٫]/g, ".").replace(/^(-?\d{1,3}),(\d{3})$/, "$1$2").replace(",", ".").replace(/[×x*]10\^?/i, "e"); return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? +s : NaN; };
function judge(p, raw) { const x = toNum(raw), v = p.v, tol = p.tol || .025; if (isNaN(x)) return ["bad", "اكتب رقمًا"]; const r = (a, b) => (b === 0 ? Math.abs(a) : Math.abs(a - b) / Math.abs(b)); if (r(x, v) <= tol) return ["ok", "صحيح"]; if (v && r(-x, v) <= tol) return ["near", "الرقم صحيح، راجع الإشارة"]; if (v && [1e3, 1e-3, 3.6, 1 / 3.6, 60, 1 / 60].some(k => r(x * k, v) <= tol)) return ["near", "راجع الوحدة"]; if (r(x, v) <= .06) return ["near", "قريب، راجع التقريب"]; return ["bad", "غير صحيح"]; }
const nums = s => `<div class="nums" dir="ltr">${s.parts.map((p, i) => `<label><span>${tex(p.l)}</span><span class="in"><input inputmode="text" autocomplete="off" data-i="${i}" aria-label="${p.l.replace(/\$/g, "")}"><em>${p.u}</em></span><small dir="rtl"></small></label>`).join("")}</div>`;
const need = s => s.k === "q" || s.k === "num";
/* every question points back to the explanation that teaches its idea */
const refOf = (ch, L, s) => { const r = ch.refs?.[L.id + s.id]; if (/^L\d/.test(r || "")) { const l = ch.lessons.find(x => x.id === r); return { t: l.t, href: `#${ch.id}/${r}` }; } const i = L.steps.indexOf(s), x = r ? L.steps.find(y => y.id === r) : L.steps.slice(0, i).reverse().find(y => y.k === "say"); return x && { t: x.t, id: x.id }; };
const refHtml = r => !r ? "" : r.href ? `<a class="rf" href="${r.href}">راجع درس: ${tex(r.t)}</a>` : `<button class="rf" type="button" data-to="${r.id}">راجع الشرح: ${tex(r.t)}</button>`;
function jumpBack(c) { $(".back")?.remove(); const b = document.createElement("button"); b.type = "button"; b.className = "back btn gold"; b.textContent = "رجوع إلى السؤال"; b.onclick = () => { b.remove(); c.scrollIntoView({ block: "start" }); }; document.body.append(b); }

async function lesson(id, lid) {
  const ch = await load(id), li = ch.lessons.findIndex(l => l.id === lid), L = ch.lessons[li]; if (!L) return go(id);
  document.title = `${L.t} | ميكانيك بلس`; mark(ch, "_last", lid); if (L.exam) return exam(ch, L);
  const p = () => P[id] || {}, N = L.steps.length, nx = ch.lessons[li + 1]; let shown = 0;
  main.innerHTML = `<article class="lesson"><nav class="crumb"><a href="#">الشباتر</a><a href="#${id}">${ch.ar}</a></nav><h1>${L.t}</h1><p class="en" dir="ltr">${L.en}</p><div class="steps"></div><div class="foot"></div></article>`;
  const box = $(".steps"), foot = $(".foot"), bar = $(".lbar"); bar.hidden = false;
  const prog = () => { bar.firstElementChild.style.width = pct(lessonDone(ch, L), N) + "%"; };
  const footer = () => {
    prog(); const s = L.steps[shown - 1], done = p()[lid + s.id];
    if (shown < N) { foot.innerHTML = `<button class="btn big ${need(s) && !done ? "ghost" : "gold"}" type="button">${need(s) && !done ? "تخطَّ الآن" : "تابع"}</button><span dir="ltr">${shown} / ${N}</span>`; $("button", foot).onclick = () => { if (!need(s)) mark(ch, lid + s.id, 1); add(true); }; }
    else { const miss = L.steps.filter(x => need(x) && !p()[lid + x.id]).length; foot.innerHTML = `<div class="end"><b>${miss ? `بقي ${miss === 1 ? "سؤال واحد لم تحله" : miss === 2 ? "سؤالان لم تحلهما" : miss + " أسئلة لم تحلها"}` : "أكملت الدرس"}</b><div class="acts">${miss ? `<button class="btn ghost bk" type="button">ارجع إلى أولها</button>` : ""}<a class="btn gold" href="#${nx ? id + "/" + nx.id : id}">${nx ? "التالي: " + nx.t : "رجوع إلى الشابتر"}</a></div></div>`; const b = $(".bk", foot); if (b) b.onclick = () => $("#st-" + L.steps.find(x => need(x) && !p()[lid + x.id]).id).scrollIntoView({ block: "start" }); }
  };
  const add = scroll => { const s = L.steps[shown++], c = document.createElement("section"); c.className = `step k-${s.k}`; c.id = "st-" + s.id; c.innerHTML = body(s) + (need(s) ? refHtml(refOf(ch, L, s)) : ""); box.append(c); wire(c, s); const rf = $("button.rf", c); if (rf) rf.onclick = () => { const e = $("#st-" + rf.dataset.to); e.scrollIntoView({ block: "start" }); e.classList.remove("hit"); void e.offsetWidth; e.classList.add("hit"); jumpBack(c); }; fit(c); if (s.k === "sum") mark(ch, lid + s.id, 1); footer(); if (scroll) requestAnimationFrame(() => c.scrollIntoView({ block: "start" })); };
  const solved = (c, s, v) => { mark(ch, lid + s.id, v); c.classList.add("done"); footer(); };
  function wire(c, s) {
    const prev = p()[lid + s.id];
    if (s.k === "sim") { const h = $(".simhost", c); h.addEventListener("tex", () => texNode(h)); SIMS[s.sim](h); texNode(h); }
    if (s.k === "ex") { const b = $(".more", c), w = $(".exsol", c), I = $$("li", w); let k = 0; const nxt = () => { w.hidden = false; $(".think", c)?.remove(); I[k].hidden = false; fit(I[k++]); if (k >= I.length) b.remove(); else b.textContent = "الخطوة التالية"; }; b.onclick = nxt; if (prev) while (k < I.length) nxt(); }
    if (s.k === "q") {
      let tries = 0; const F = $(".fb", c), A = $(".ans", c), B = $$(".opt", c), fin = i => { B.forEach(b => (b.disabled = true)); B[s.c].classList.add("ok"); A.hidden = false; fit(A); };
      if (prev) { fin(); c.classList.add("done"); }
      B.forEach((b, i) => b.onclick = () => { if (i === s.c) { fin(); F.className = "fb ok"; F.textContent = tries ? "صحيح." : "صحيح من أول محاولة."; solved(c, s, tries ? 2 : 1); } else { tries++; b.disabled = true; b.classList.add("no"); F.className = "fb no"; F.innerHTML = tex(s.why[i]); if (tries >= Math.min(3, s.o.length - 1)) { fin(); F.textContent = "هذا هو الجواب الصحيح. اقرأ الحل ثم تابع."; solved(c, s, 2); } } });
    }
    if (s.k === "num") {
      let tries = 0; const F = $(".fb", c), A = $(".ans", c), I = $$("input", c), sh = $(".show", c), ck = $(".chk", c);
      const hb = $(".hint", c), SI = $$(".sol > li", A); let hk = 0;
      const fin = () => { A.hidden = false; SI.forEach(x => (x.hidden = false)); fit(A); sh.remove(); hb.remove(); };
      hb.onclick = () => { A.hidden = false; SI[hk].hidden = false; fit(SI[hk++]); if (hk >= SI.length) { fin(); solved(c, s, 2); } else { tries++; hb.textContent = "الخطوة التالية"; } };
      if (prev) { fin(); c.classList.add("done"); I.forEach((x, i) => (x.placeholder = String(+s.parts[i].v.toPrecision(3)))); }
      ck.onclick = () => { let ok = 0; I.forEach((x, i) => { const [k, m] = judge(s.parts[i], x.value), l = x.closest("label"); l.className = k; $("small", l).textContent = m; if (k === "ok") ok++; }); if (ok === I.length) { F.className = "fb ok"; F.textContent = tries ? "كل النواتج صحيحة." : "كل النواتج صحيحة من أول محاولة."; if (sh.isConnected) fin(); solved(c, s, tries ? 2 : 1); } else { tries++; F.className = "fb no"; F.textContent = `${ok} من ${I.length} صحيحة. راجع المعلّم وأعد المحاولة، أو اطلب خطوة من الحل.`; } };
      sh.onclick = () => { fin(); F.className = "fb"; F.textContent = ""; solved(c, s, 2); }; I.forEach(x => x.addEventListener("keydown", e => { if (e.key === "Enter") ck.click(); }));
    }
  }
  /* reopen everything already completed */
  const seen = L.steps.reduce((m, s, i) => (p()[lid + s.id] ? i + 1 : m), 0); L.steps.slice(0, seen).forEach(s => { if (!need(s) && !p()[lid + s.id]) mark(ch, lid + s.id, 1); }); do add(false); while (shown < Math.min(N, seen + (seen ? 1 : 0)));
  if (seen && seen < N) requestAnimationFrame(() => box.lastElementChild.scrollIntoView({ block: "start" })); else scrollTo(0, 0);
}

/* ---------- exam ---------- */
function exam(ch, L) {
  const id = ch.id, best = P[id]?._exam; $(".lbar").hidden = true; let t0 = Date.now(), tm;
  main.innerHTML = `<article class="lesson exam"><nav class="crumb"><a href="#">الشباتر</a><a href="#${id}">${ch.ar}</a></nav><h1>${L.t}</h1><p>${L.steps.length} أسئلة في ${L.min} دقيقة، وتظهر الحلول بعد التسليم. استعمل $g = 9.8\\ \\text{m/s}^2$.${best != null ? ` أفضل نتيجة لك <b>${best}%</b>.` : ""}</p><div class="steps">${L.steps.map((s, i) => `<section class="step k-q" data-i="${i}"><header><span class="tag">سؤال ${i + 1}</span><span class="from"><bdi>${s.tag}</bdi></span></header>${quest(s)}${s.k === "num" ? nums(s) : opts(s)}<div class="ans" hidden>${s.k === "num" ? steps(s.sol, 1) : tex(s.sol)}</div></section>`).join("")}</div><div class="foot exf"><span class="tmr" dir="ltr"></span><button class="btn big gold" type="button">سلّم الاختبار</button></div></article>`;
  texNode($(".exam > p")); fit(main); scrollTo(0, 0); const pick = {}, T = $(".tmr"), F = $(".exf"), tick = () => { if (!T.isConnected) return clearInterval(tm); const s = L.min * 60 - Math.floor((Date.now() - t0) / 1000), a = Math.abs(s); T.textContent = (s < 0 ? "−" : "") + Math.floor(a / 60) + ":" + String(a % 60).padStart(2, "0"); T.classList.toggle("late", s < 0); }; tick(); tm = setInterval(tick, 1000);
  $$(".step", main).forEach(c => $$(".opt", c).forEach((b, i) => b.onclick = () => { pick[c.dataset.i] = i; $$(".opt", c).forEach(x => x.classList.toggle("sel", x === b)); c.classList.remove("miss"); }));
  $$(".step input", main).forEach(x => x.oninput = () => { const c = x.closest(".step"), v = $$("input", c).map(q => q.value.trim()); pick[c.dataset.i] = v.some(Boolean) ? v : null; c.classList.remove("miss"); });
  let warned = false; $("button", F).onclick = () => {
    const miss = L.steps.map((_, i) => i).filter(i => pick[i] == null); if (miss.length && !warned) { warned = true; miss.forEach(i => $(`.step[data-i="${i}"]`).classList.add("miss")); toast(`بقي ${cnt(miss.length, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")} دون إجابة. اضغط «سلّم الاختبار» مرة أخرى للتسليم كما هو.`); $(`.step[data-i="${miss[0]}"]`).scrollIntoView({ block: "start" }); return; }
    clearInterval(tm); let ok = 0; L.steps.forEach((s, i) => { const c = $(`.step[data-i="${i}"]`), B = $$(".opt", c), nu = s.k === "num", js = nu && s.parts.map((q, j) => judge(q, (pick[i] || [])[j] || "")), r = nu ? js.every(q => q[0] === "ok") : pick[i] === s.c; if (r) ok++; c.classList.remove("miss"); c.classList.add(r ? "done" : "wrong"); if (nu) $$("input", c).forEach((x, j) => { const l = x.closest("label"); x.disabled = true; l.className = js[j][0]; $("small", l).textContent = js[j][0] === "ok" ? "صحيح" : pick[i] ? js[j][1] : ""; }); else { B.forEach(b => (b.disabled = true)); B[s.c].classList.add("ok"); if (!r && pick[i] != null) B[pick[i]].classList.add("no"); } $(".ans", c).hidden = false; if (!r) c.insertAdjacentHTML("beforeend", refHtml(refOf(ch, L, s))); fit(c); });
    const v = pct(ok, L.steps.length); mark(ch, "_exam", Math.max(P[id]?._exam || 0, v)); F.innerHTML = `<div class="end"><b>نتيجتك <bdi dir="ltr">${ok} / ${L.steps.length}</bdi></b><p>${v >= 80 ? "مستوى ممتاز. راجع ما أخطأت فيه ثم انتقل إلى الشابتر التالي." : v >= 50 ? "أساسك جيد. ارجع إلى دروس الأسئلة التي أخطأت فيها ثم أعد الاختبار." : "ارجع إلى الدروس وحل أسئلتها، ثم أعد الاختبار."}</p><div class="acts"><button class="btn ghost" type="button">أعد الاختبار</button><a class="btn gold" href="#${id}">رجوع إلى الشابتر</a></div></div>`; $("button", F).onclick = () => exam(ch, L); F.scrollIntoView({ block: "end" });
  };
}

/* ---------- router ---------- */
async function route() {
  $(".lbar").hidden = true; $(".back")?.remove(); const [a, b] = decodeURIComponent(location.hash.slice(1)).split("/");
  try { const h = location.hash; if (READY.includes(a)) { await load(a); if (location.hash !== h) return; } /* a newer click wins */
    if (READY.includes(a)) await (b ? lesson(a, b) : chapter(a)); else await home(); } catch (e) { console.error(e); main.innerHTML = `<p class="loading">تعذر فتح الصفحة. تحقق من الاتصال ثم <a href="#" onclick="location.reload()">أعد التحميل</a>.</p>`; }
  if (!b) { const t = COURSES[a] && $("#" + a); t ? t.scrollIntoView() : scrollTo(0, 0); }
}
acct(); addEventListener("hashchange", route);
if (window.katex || document.readyState === "complete") route(); else addEventListener("load", route, { once: true });
