/* MECH + — Numerical Methods (MEIE4183), step by step */
import { PARTS, ALL, READY, DRIVE } from "./course.js";
import { SIMS } from "./sims.js";
import { run, found } from "./mat.js";
import { axes, poly, dot, line, svg, C } from "./draw.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $("#main"), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KEY = "mp_numerical_v1", DK = "mp_numerical_drafts";

/* ---------- text + math ---------- */
const MAC = {};
const K = (m, d) => { try { return window.katex.renderToString(m, { displayMode: d, throwOnError: false, strict: false, macros: { ...MAC } }); } catch { return `<span dir="ltr">${esc(m)}</span>`; } };
/* a display with \qquad or \;\Rightarrow\; wraps into pieces on narrow screens */
const KD = m => { const P = m.replace(/\\;\\Rightarrow\\;/g, "\\qquad{}\\Rightarrow\\ ").split(/\\qquad(?:\\qquad)?/).map(x => x.trim()).filter(Boolean); return P.length < 2 || /underbrace/.test(m) ? K(m, true) : `<span class="dsp">${P.map(x => `<span class="${x.startsWith("{}\\Rightarrow") ? "imp" : ""}">${K(x, true)}</span>`).join("")}</span>`; };
/* keep "24 m", "−9.8", "v = 0" left-to-right inside Arabic sentences */
const UN = "(?:km\\/s²|m\\/s²|km\\/h|m\\/s|rad\\/s|kg|km|cm|min|rad|rev|Hz|Pa|m|s|h|N|J|W|g)(?![A-Za-z])";
const U0 = /(?:[A-Za-z]\s=\s[−+]?\d+(?:\.\d+)?|[−+]\d+(?:\.\d+)?|\d+(?:\.\d+)?(?=[°%]|\s(?:m|s|km|min|h|cm|N|J|W|kg|g|rad|rev|Hz|Pa)(?![A-Za-z])))(?:[°%]|\s(?:km\/s²|m\/s²|km\/h|m\/s|rad\/s|kg|km|cm|min|rad|rev|Hz|Pa|m|s|h|N|J|W|g)(?![A-Za-z]))?/g;
/* whole expressions such as 180 − 37 = 143° stay left-to-right inside Arabic text */
const U = new RegExp(`[−+]?\\d+(?:\\.\\d+)?(?:[°%]|\\s${UN})?(?:\\s[+−×=]\\s[−+]?\\d+(?:\\.\\d+)?(?:[°%]|\\s${UN})?)+|${U0.source}`, "g");
/* inside Arabic text: 1/3 becomes a stacked fraction, 3×1 keeps its order. Code, screens and tables are left alone */
const FR = /(^|[^\w.\/])(\d{1,2}|h|dy)\/(\d{1,2}|dt|dx)(?![\w\/])/g, MU = /\d+(?:\.\d+)?(?:[×÷]\d+(?:\.\d+)?)+/g;
const ltr = (s, on) => { if (!on) return s; let skip = 0; return s.split(/(<[^>]*>)/).map(p => { if (p[0] === "<") { if (/^<(code|pre|table|bdi|kbd|span class="lcd")/.test(p)) skip++; else if (skip && /^<\/(code|pre|table|bdi|kbd|span)/.test(p)) skip--; return p; } if (skip) return p; const f = []; return p.replace(FR, (m, a, n, d) => { f.push(K(`\\frac{${n}}{${d}}`, false)); return `${a}\u0001${f.length - 1}\u0002`; }).split(/(\u0001\d+\u0002)/).map(q => q[0] === "\u0001" ? f[+q.slice(1, -1)] : q.replace(MU, '<bdi dir="ltr">$&</bdi>').replace(U, (m, i, w) => /\d/.test(m) ? `<bdi dir="ltr">${m}</bdi>` : m)).join(""); }).join(""); };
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
const merge = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = k.startsWith("_exam") ? Math.max(a[k] || 0, b[k]) : k === "_last" ? (a[k] || b[k]) : a[k] ? Math.min(a[k], b[k]) : b[k]; return o; };
const xk = l => "_exam" + (l.key || "");
const total = ch => ch.lessons.reduce((s, l) => s + (l.exam ? 1 : l.steps.length), 0);
const lessonDone = (ch, l) => { const p = P[ch.id] || {}; return l.exam ? (p[xk(l)] != null ? 1 : 0) : l.steps.filter(s => p[l.id + s.id]).length; };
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
    try { const r = await m.getLearnProgress(); let ch = false; for (const k of READY) { if (!r[k]) continue; const n = merge(P[k], r[k]); if (JSON.stringify(n) !== JSON.stringify(P[k])) { P[k] = n; ch = true; } } store(); for (const id of READY) if (P[id]) push(await load(id)); if (ch && !$(".lesson")) route(); }
    catch (e) { console.warn(e); toast("تعذر جلب تقدمك من حسابك. نعرض المحفوظ في هذا الجهاز."); }
  });
}).catch(e => console.warn(e));

/* ---------- pages ---------- */
const cache = {}; /* options appear in a new order on every visit, so the answer is remembered and not its place */
const mix = s => { if (s.k !== "q") return s; const p = s.o.map((_, i) => i); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return { ...s, o: p.map(i => s.o[i]), why: s.why && s.why.length ? p.map(i => s.why[i]) : s.why, c: p.indexOf(s.c) }; };
const load = async id => (cache[id] ??= await import(`./c/${id}.js`).then(({ default: c }) => ({ ...c, id, lessons: c.lessons.map(l => ({ ...l, steps: l.steps.map(mix) })) })));
const ring = (v, s = 46) => { const r = 19, c = 2 * Math.PI * r; return `<svg class="ring" width="${s}" height="${s}" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="${r}"/><circle class="v" cx="23" cy="23" r="${r}" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 23 23)"/></svg>`; };
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const go = h => { location.hash = h; };
/* first ~150 characters of a question, never cutting a word or a formula */
const cutq = t => { if (t.length <= 150) return t; let c = t.slice(0, 150); if ((c.match(/\$/g) || []).length % 2) c = c.slice(0, c.lastIndexOf("$")); return c.slice(0, Math.max(c.lastIndexOf(" "), c.lastIndexOf("$") + 1)).trim() + "…"; };
const meta = id => ALL.find(c => c[0] === id);
const lastOf = async () => { for (const id of READY) { const p = P[id]; if (!p?._last) continue; const c = await load(id), d = chDone(c); if (d && d < total(c)) return [c, c.lessons.find(l => l.id === p._last && lessonDone(c, l) < (l.exam ? 1 : l.steps.length)) || c.lessons.find(l => lessonDone(c, l) < (l.exam ? 1 : l.steps.length))]; } };

async function home() {
  document.title = "شرح Numerical Methods | MEIE4183 | ميكانيك بلس";
  const rd = {}; let D = 0, TT = 0; await Promise.all(READY.map(async id => { const c = await load(id), a = chDone(c), b = total(c); rd[id] = pct(a, b); D += a; TT += b; })); const last = await lastOf();
  const card = ([id, n, ar, en]) => `<li><a class="chp" href="#${id}"><span class="cn">${ring(rd[id])}<b>${n}</b></span><span class="ct"><b>${ar}</b><small dir="ltr">${en}</small></span><i class="st">${rd[id] ? rd[id] + "%" : "ابدأ"}</i></a></li>`;
  main.innerHTML = `<section class="hero"><div><h1>افهم الطريقة،<br>ثم سابق الوقت.</h1><p class="crs" dir="ltr">Numerical Methods for Engineers | MEIE4183</p><p>المنهج كاملًا بالعربية: كل نقطة بعدها مثال أو سؤال اختبار فعلي، مع محاكاة، وخطوات الحاسبة، وكود MATLAB تكتبه وتشغّله هنا.</p>
    <div class="acts">${last ? `<a class="btn gold" href="#${last[0].id}/${last[1].id}">أكمل: ${last[1].t}</a>` : `<a class="btn gold" href="#n3">ابدأ من شابتر 3</a>`}<a class="btn ghost" href="#n21">شباتر الفاينل</a><a class="btn ghost" href="#bank">بنك الأسئلة</a></div>${D ? `<div class="all"><i style="width:${pct(D, TT)}%"></i></div><small class="allt">أنجزت ${pct(D, TT)}% من المنهج</small>` : ""}</div><div class="hs" id="hs"></div></section>
    ${Object.entries(PARTS).map(([k, p]) => `<section class="course" id="p-${k}"><header><div><h2>${p.ar}</h2><p>${p.sub}</p></div></header>${p.tools ? `<ol class="tools">${p.chapters.map(([id, n, ar, en]) => `<li><a href="#${id}"><span class="ti" aria-hidden="true">${TI[id]}</span><b>${ar}</b><small dir="ltr">${en}</small><i class="st">${rd[id] ? rd[id] + "%" : "ابدأ"}</i></a></li>`).join("")}</ol>` : `<ol class="chs-list">${p.chapters.map(card).join("")}</ol>`}</section>`).join("")}`;
  heroSim($("#hs"));
}
const TI = {
  nc: `<svg viewBox="0 0 64 64"><rect x="12" y="4" width="40" height="56" rx="7" fill="var(--ink)"/><rect x="18" y="11" width="28" height="12" rx="2.5" fill="#CFE0C3"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${18 + c * 10}" y="${30 + r * 9}" width="8" height="6" rx="2" fill="${r === 2 && c === 2 ? "#E6B85C" : "var(--paper)"}"/>`).join("")).join("")}</svg>`,
  nm: `<svg viewBox="0 0 64 64"><rect x="4" y="10" width="56" height="44" rx="7" fill="var(--ink)"/><path d="M12 24h18M18 33h24M18 42h16" stroke="#E6B85C" stroke-width="4" stroke-linecap="round"/><path d="M36 24h14" stroke="var(--paper)" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`,
  nf: `<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="23" fill="var(--ink)"/><path d="M26 5h12M32 5v8" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M32 22v14l9 7" stroke="#E6B85C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
};
/* signature: Newton's tangents walk in to the root, and the root is the hub of the MECH + gear */
function heroSim(h) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, fn = x => .42 * x * x + .75 * x, d = x => .84 * x + .75, X = x => 118 + x * 74, Y = y => 176 - y * 42; let P = [], x = 2.75; for (let i = 0; i < 4; i++) { P.push(x); x = x - fn(x) / d(x); } let c = ""; for (let i = 0; i <= 60; i++) { const u = -1.3 + i * 4.3 / 60; c += (i ? "L" : "M") + X(u).toFixed(1) + " " + Y(fn(u)).toFixed(1); }
  const draw = n => { h.innerHTML = `<svg viewBox="0 0 360 300" direction="ltr" aria-hidden="true"><path d="M8 176H350" stroke="var(--ink)" stroke-width="2.4"/><path d="${c}" fill="none" stroke="var(--c-x)" stroke-width="5" stroke-linecap="round"/>${P.slice(0, n).map((p, i) => { const q = p - fn(p) / d(p), on = i === n - 1; return `<path d="M${X(p)} 176V${Y(fn(p))}" stroke="var(--steel)" stroke-width="1.8" stroke-dasharray="4 5"/><path d="M${X(p + .25)} ${Y(fn(p) + .25 * d(p))}L${X(q)} 176" stroke="${on ? "var(--c-a)" : "var(--gold)"}" stroke-width="${on ? 4 : 2.4}" stroke-linecap="round"/><circle cx="${X(p)}" cy="${Y(fn(p))}" r="7" fill="var(--c-a)"/>`; }).join("")}</svg><img class="gear" src="../assets/gear.png" alt="شعار ميكانيك بلس">`; };
  if (still) return draw(4); let n = 0; const t = () => { if (!h.isConnected) return; const g = $(".gear", h); n = n % 5 + 1; const s = document.createElement("div"); const old = h.innerHTML; draw(Math.min(n, 4)); if (g) $(".gear", h).replaceWith(g); setTimeout(t, n === 5 ? 1900 : 1100); }; t();
}

async function chapter(id) {
  const ch = await load(id), [, n, ar, en] = meta(id), d = chDone(ch), T = total(ch), p = P[id] || {}; document.title = `${ar} | ميكانيك بلس`;
  const next = ch.lessons.find(l => lessonDone(ch, l) < (l.exam ? 1 : l.steps.length)), qs = ch.lessons.flatMap(l => l.exam ? [] : l.steps.filter(need).map(s => p[l.id + s.id])).filter(Boolean), first = qs.filter(v => v === 1).length, bt = ch.lessons.flatMap(l => l.exam ? [] : l.steps.filter(s => s.min).map(s => p["_b" + l.id + s.id])).filter(Boolean).length;
  main.innerHTML = `<nav class="crumb"><a href="#">الشباتر</a><span>${ar}</span></nav><section class="chead"><div>${typeof n === "number" ? `<span class="kick" dir="ltr">Chapter ${n}</span>` : ""}<h1>${ar}</h1><p class="en" dir="ltr">${en}</p><p>${tex(ch.intro)}</p><a class="btn gold" href="#${id}/${(next || ch.lessons[0]).id}">${d ? next ? "أكمل: " + tex(next.t) : "راجع من البداية" : "ابدأ الدرس الأول"}</a></div>
    <dl class="stats"><div><dt>أنجزت</dt><dd>${pct(d, T)}%</dd></div><div><dt>صحيح من أول محاولة</dt><dd>${qs.length ? `<bdi dir="ltr">${first} / ${qs.length}</bdi>` : "—"}</dd></div><div><dt>أسئلة حللتها بالمؤقت</dt><dd>${bt || "—"}</dd></div>${ch.lessons.some(l => l.exam) ? `<div><dt>أفضل نتيجة في الاختبار</dt><dd>${p._exam != null ? p._exam + "%" : "—"}</dd></div>` : ""}</dl></section>
    <ol class="path">${ch.lessons.map((l, i) => { const a = lessonDone(ch, l), b = l.exam ? 1 : l.steps.length, q = l.steps.filter(s => need(s) || s.k === "ex").length, s = l.steps.filter(s => s.k === "sim").length; return `<li class="${a >= b ? "ok" : l === next ? "now" : ""}"><a href="#${id}/${l.id}"><span class="cn">${ring(pct(a, b), 54)}<b>${a >= b ? "✓" : i + 1}</b></span><span class="ct"><b>${tex(l.t)}</b><small dir="ltr">${l.en}</small></span><span class="meta">${s ? `<i>${cnt(s, "محاكاة", "محاكاتان", "محاكيات", "محاكاة")}</i>` : ""}<i>${cnt(q, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")}</i><i>${cnt(l.min, "دقيقة", "دقيقتان", "دقائق", "دقيقة")}</i></span></a></li>`; }).join("")}</ol>
    ${user ? "" : `<p class="save">تقدمك محفوظ في هذا الجهاز فقط. <button class="lnk" type="button">سجّل الدخول</button> ليبقى معك على أي جهاز.</p>`}`;
  const b = $(".save .lnk"); if (b) b.onclick = auth;
}

/* ---------- question bank: every exam question on the site, by term and type ---------- */
async function bank() {
  document.title = "بنك الأسئلة | ميكانيك بلس"; const Q = []; for (const id of READY) { const c = await load(id); c.lessons.filter(l => !l.big).forEach(l => l.steps.forEach(s => { if (s.tag && /\d\d|Final/.test(s.tag) && !/سلايد|متوقع/.test(s.tag)) Q.push({ id, l, s }); })); }
  const kinds = [["الكل", /./], ["فاينل", /Final/], ["ميد", /Mid|Test/], ["كوز", /Quiz/]], src = [["كل المصادر", /./], ["MEIE4183", /^(?!CIVL|PNGE|MATH)/], ["السيفيل", /CIVL/], ["البترول", /PNGE/], ["الرياضيات", /MATH/]]; let a = 0, b = 0;
  main.innerHTML = `<nav class="crumb"><a href="#">الشباتر</a><span>بنك الأسئلة</span></nav><section class="chead one"><div><h1>بنك أسئلة الاختبارات</h1><p>كل سؤال سابق موجود في الدروس، مرتبًا بالشابتر. اضغط السؤال ليفتح في مكانه من الدرس مع مؤقته وحله.</p></div></section><div class="filt"></div><div class="bk"></div>`;
  const draw = () => { $(".filt").innerHTML = [kinds, src].map((L, k) => `<div class="seg">${L.map((x, i) => `<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${(k ? b : a) === i}">${x[0]}</button>`).join("")}</div>`).join(""); $$(".filt button").forEach(e => e.onclick = () => { e.dataset.k === "0" ? a = +e.dataset.i : b = +e.dataset.i; draw(); }); const R = Q.filter(q => kinds[a][1].test(q.s.tag) && src[b][1].test(q.s.tag)); $(".bk").innerHTML = R.length ? READY.map(id => { const L = R.filter(q => q.id === id); if (!L.length) return ""; const m = meta(id); return `<h2>${typeof m[1] === "number" ? "شابتر " + m[1] + ": " : ""}${m[2]}</h2><ul>${L.map(({ l, s }) => { const done = P[id]?.[l.id + s.id]; return `<li><a href="#${id}/${l.id}/${s.id}"><span class="from"><bdi>${s.tag}</bdi></span><span class="bq" dir="ltr">${esc(cutq(s.q.replace(/<[^>]*>/g, " ").replace(/\$\$/g, "$").replace(/\$[^$]*\$/g, m => m.length < 60 ? m : "…").replace(/\s+/g, " ")))}</span><i>${done ? "✓" : s.min ? s.min + " د" : ""}</i></a></li>`; }).join("")}</ul>`; }).join("") : `<p class="loading">لا توجد أسئلة بهذا الاختيار.</p>`; $$(".bq").forEach(texNode); }; draw(); scrollTo(0, 0);
}

/* ---------- timer: target time, more minutes when it runs out, best time kept ---------- */
const mmss = s => { s = Math.max(0, Math.round(s)); return `<bdi dir="ltr">${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}</bdi>`; };
const addBox = (msg, on, extra = "") => { const b = document.createElement("div"); b.className = "more-t"; b.setAttribute("role", "alert"); b.innerHTML = `<b>${msg}</b><div class="acts">${[1, 5, 10].map(m => `<button type="button" class="btn sm ghost" data-m="${m}">أضف ${cnt(m, "دقيقة", "دقيقتين", "دقائق", "دقيقة")}</button>`).join("")}${extra}</div>`; $$("[data-m]", b).forEach(x => x.onclick = () => { b.remove(); on(+x.dataset.m); }); return b; };
function timer(c, s, key, ch, o = {}) {
  if (!s.min) return { stop() { } }; const w = document.createElement("div"); w.className = "timer"; c.querySelector("header").after(w); let t0 = 0, lim = s.min * 60, add = 0, tm, on = false, box = null; const best = () => P[ch.id]?.["_b" + key];
  const idle = () => { w.className = "timer"; w.innerHTML = `<span class="tt">الوقت المستهدف ${mmss(lim)}${best() ? ` · أفضل وقت لك ${mmss(best())}` : ""}</span><button type="button" class="btn sm ink">ابدأ الوقت</button>`; $("button", w).onclick = start; };
  const tick = () => { if (!c.isConnected) return clearInterval(tm); const u = (Date.now() - t0) / 1000, r = lim + add - u, z = $("b", w); z.innerHTML = mmss(Math.abs(r)); w.classList.toggle("hot", r < 60); $("i", w).style.width = clampP(100 * r / (lim + add)) + "%"; if (r <= 0 && !box) { w.classList.add("over"); box = addBox("انتهى الوقت. هل تحتاج وقتًا إضافيًا؟", m => { add = u - lim + m * 60; if (add < 0) add = m * 60; box = null; w.classList.remove("over"); tick(); }, `<button type="button" class="lnk" data-s>اعرض الحل</button>`); $("[data-s]", box).onclick = () => { box.remove(); (o.reveal || (() => { }))(); }; w.after(box); } };
  const start = () => { on = true; t0 = Date.now(); add = 0; w.className = "timer run"; w.innerHTML = `<b dir="ltr"></b><span class="tb"><i></i></span><button type="button" class="btn sm ghost">${o.done ? "انتهيت" : "إيقاف"}</button>`; $("button", w).onclick = () => o.done ? (stop(true), o.done()) : (clearInterval(tm), on = false, box?.remove(), box = null, idle()); tick(); tm = setInterval(tick, 500); };
  const stop = ok => { if (!on) return; on = false; clearInterval(tm); box?.remove(); box = null; const u = (Date.now() - t0) / 1000, b0 = best(); w.className = "timer end"; if (!ok) { idle(); return; } if (!b0 || u < b0) mark(ch, "_b" + key, Math.round(u)); const tg = lim * .7; w.innerHTML = `<span class="tt">${u <= lim ? `أنهيته في ${mmss(u)} من ${mmss(lim)}.` : `أخذت ${mmss(u)}، والمستهدف ${mmss(lim)}.`} ${b0 && u < b0 ? `<b>رقم جديد</b>، كان ${mmss(b0)}. ` : ""}${u <= tg ? "سرعة ممتازة لوقت الاختبار." : `حاول أن تحله في ${mmss(Math.min(tg, u * .8))}${s.fast ? " بطريقة الحاسبة المكتوبة في الأسفل" : " بتخزين القيم في الحاسبة"}.`}</span>${o.again ? `<button type="button" class="btn sm ghost">أعده بسرعة أكبر</button>` : ""}`; const g = $("button", w); if (g) g.onclick = o.again; };
  idle(); return { stop, start, get on() { return on; } };
}
const clampP = v => Math.max(0, Math.min(100, v));

/* ---------- MATLAB blocks ---------- */
const HL = s => esc(s).replace(/(%.*$)|('(?:[^'\n]|'')*')|\b(for|while|if|elseif|else|end|break|function)\b|\b(\d+\.?\d*(?:e-?\d+)?)\b/g, (m, c, q, k, n) => c ? `<i class="c">${m}</i>` : q ? `<i class="q">${m}</i>` : k ? `<i class="k">${m}</i>` : `<i class="n">${m}</i>`);
const outBox = r => { let h = ""; if (r.out.trim()) h += `<pre class="out" dir="ltr">${esc(r.out.replace(/^\n+|\s+$/g, ""))}</pre>`; if (r.fig && r.fig.L.length) { const L = r.fig.L.map(l => ({ x: l.x.length > 400 ? l.x.filter((_, i) => i % Math.ceil(l.x.length / 400) === 0) : l.x, y: l.y.length > 400 ? l.y.filter((_, i) => i % Math.ceil(l.y.length / 400) === 0) : l.y, s: l.s })), X = L.flatMap(l => l.x), Y = L.flatMap(l => l.y).concat(r.fig.y).filter(isFinite), rg = a => { let lo = Math.min(...a), hi = Math.max(...a); if (lo === hi) { lo--; hi++; } return [lo, hi]; }, x = rg(X), y = rg(Y), tk = ([a, b]) => Array.from({ length: 5 }, (_, i) => +(a + (b - a) * i / 4).toPrecision(3)), A = axes({ w: 560, h: 280, x, y, xt: tk(x), yt: tk(y), xl: (r.fig.xlabel || "").slice(0, 14), yl: r.fig.ylabel || "", xtb: 1 }); h += `<figure>${svg(A.w, A.h, A.body + r.fig.y.map(v => line(A.X(x[0]), A.Y(v), A.X(x[1]), A.Y(v), C.dim, 1.6, 'stroke-dasharray="5 5"')).join("") + L.map((l, i) => { const p = l.x.map((v, j) => [v, l.y[j]]), c = [C.x, C.a, C.v][i % 3]; return poly(A, p, c) + (/[o*.]/.test(l.s) ? p.map(q => dot(A, ...q, c, 4)).join("") : ""); }).join(""))}</figure>`; } if (r.err) h += `<p class="merr"><b>خطأ في السطر ${r.err.line}</b>${esc(r.err.msg)}</p>`; return h || `<p class="note">اشتغل الكود دون إخراج. أضف disp أو fprintf لترى النتيجة.</p>`; };
const srcOf = L => L.map(l => l[0]).join("\n");
const codeView = L => `<ol class="cod" dir="ltr">${L.map((l, i) => `<li data-i="${i}" class="${l[1] ? "has" : ""}"><code>${HL(l[0]) || " "}</code></li>`).join("")}</ol>`;
let drafts = {}; try { drafts = JSON.parse(localStorage.getItem(DK)) || {}; } catch { }
const saveDraft = (k, v) => { drafts[k] = v; try { localStorage.setItem(DK, JSON.stringify(drafts)); } catch { } };
const SYM = ["=", "(", ")", ";", "'", ",", "*", "/", "^", ".", ":", "[", "]", "@", "%", "+", "-", "<", ">", "~", "_"];
const editor = (v = "", id = "") => `<div class="ed" dir="ltr"><div class="gut" aria-hidden="true"></div><textarea id="${id}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="محرر MATLAB" wrap="off">${esc(v)}</textarea></div><div class="sym" dir="ltr">${SYM.map(c => `<button type="button" tabindex="-1">${esc(c)}</button>`).join("")}<button type="button" tabindex="-1" data-tab>⇥</button></div>`;
function wireEd(c, key) {
  const t = $(".ed textarea", c), g = $(".gut", c), sz = () => { const n = t.value.split("\n").length; g.innerHTML = Array.from({ length: Math.max(n, 6) }, (_, i) => i + 1).join("<br>"); t.style.height = Math.max(n, 6) * 25 + 26 + "px"; }; const ins = s => { t.setRangeText(s, t.selectionStart, t.selectionEnd, "end"); t.dispatchEvent(new Event("input")); };
  t.addEventListener("input", () => { sz(); if (key) saveDraft(key, t.value); }); t.addEventListener("scroll", () => (g.scrollTop = t.scrollTop));
  t.addEventListener("keydown", e => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); ins("    "); } if (e.key === "Enter") { const L = t.value.slice(0, t.selectionStart).split("\n").pop(), sp = (L.match(/^\s*/)[0]) + (/^\s*(for|while|if|elseif|else)\b/.test(L) && !/\bend\s*;?\s*$/.test(L) ? "    " : ""); if (sp) { e.preventDefault(); ins("\n" + sp); } } });
  $$(".sym button", c).forEach(b => { b.addEventListener("pointerdown", e => e.preventDefault()); b.onclick = () => { t.focus(); ins(b.hasAttribute("data-tab") ? "    " : b.textContent); }; }); sz(); return t;
}
const clean = s => s.replace(/%.*$/gm, "").replace(/\.\.\.\s*\n/g, "").replace(/\s+/g, "");

/* ---------- every question knows the step that explains its idea ---------- */
const seeL = (ch, k, tab) => ch.see?.[k] ? ` <a class="see" href="#${ch.see[k]}"${tab ? ' target="_blank"' : ""}>ارجع إلى شرح الفكرة</a>` : "";
addEventListener("click", e => { const a = e.target.closest?.("a.see"); if (!a || a.target) return; const [i, l, t] = a.getAttribute("href").slice(1).split("/"), h = location.hash.slice(1).split("/"), el = $("#st-" + t); if (i !== h[0] || l !== h[1] || !el) return; e.preventDefault(); el.scrollIntoView({ block: "start" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); });

/* ---------- lesson ---------- */
const TAG = { say: "شرح", sim: "محاكاة", ex: "سؤال محلول", q: "سؤال", num: "سؤال حسابي", cal: "الحاسبة fx-991ES PLUS", code: "كود MATLAB", write: "اكتب الكود", fill: "أكمل الكود", sum: "خلاصة" };
const extras = s => (s.key ? `<div class="key">${tex("$$" + s.key + "$$")}</div>` : "") + (s.after ? tex(s.after) : "") + (s.fig && s.k === "say" ? `<figure>${s.fig}</figure>` : "") + (s.warn ? `<p class="warn">${tex(s.warn)}</p>` : "");
const steps = (sol, open) => `<ol class="sol">${sol.map(([t, h], i) => `<li ${open || !i ? "" : "hidden"}><b>${tex(t)}</b><div>${tex(h)}</div></li>`).join("")}</ol>`;
const head = s => `<header><span class="tag">${TAG[s.k]}</span>${s.tag ? `<span class="from"><bdi>${s.tag}</bdi></span>` : ""}${s.t ? `<h2>${tex(s.t)}</h2>` : ""}</header>`;
const quest = s => `<div class="qt" dir="ltr">${tex(s.q)}</div>${s.fig ? `<figure>${s.fig}</figure>` : ""}`;
const opts = s => `<div class="opts" dir="ltr">${s.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><b>${"abcdef"[i]}</b><span>${tex(o)}</span></button>`).join("")}</div>`;
const idea = s => s.idea ? `<div class="idea"><b>فكرة السؤال</b>${tex(s.idea)}</div>` : "";
const fast = s => s.fast ? `<div class="fast"><b>أسرع بالحاسبة</b>${tex(s.fast)}</div>` : "";
function body(s) {
  if (s.k === "say") return head(s) + tex(s.h) + extras(s);
  if (s.k === "sim") return head(s) + tex(s.h) + `<div class="simhost" data-sim="${s.sim}"></div>`;
  if (s.k === "cal") return head(s) + tex(s.h) + `<ol class="cal">${s.rows.map(([k, l, n]) => `<li><div class="ck">${k}</div>${l ? `<div class="lcd" dir="ltr">${l}</div>` : ""}${n ? `<p>${tex(n)}</p>` : ""}</li>`).join("")}</ol>` + extras(s);
  if (s.k === "ex") return head(s) + quest(s) + `<div class="exb">${idea(s)}<p class="think">${s.min ? "حلّه على ورقة أولًا، ثم قارن خطوة بخطوة." : "فكّر في الخطوة الأولى قبل أن تفتحها."}</p><div class="exsol" hidden>${steps(s.sol)}</div><button class="btn ghost more" type="button">افتح الخطوة الأولى</button><div class="after" hidden>${fast(s)}</div></div>` + (s.warn ? `<p class="warn">${tex(s.warn)}</p>` : "");
  if (s.k === "q") return head(s) + quest(s) + opts(s) + `<p class="fb" role="status"></p><div class="ans" hidden>${tex(s.sol)}</div>`;
  if (s.k === "num") return head(s) + quest(s) + (s.note ? `<p class="note">${tex(s.note)}</p>` : "") + `<div class="nums" dir="ltr">${s.parts.map((p, i) => `<label><span>${tex(p.l)}</span><span class="in"><input inputmode="text" autocomplete="off" data-i="${i}" aria-label="${esc(p.l.replace(/\$/g, ""))}"><em>${p.u}</em></span><small dir="rtl"></small></label>`).join("")}</div><div class="acts"><button class="btn gold chk" type="button">صحّح</button><button class="btn ghost hint" type="button">ساعدني بخطوة</button><button class="lnk show" type="button">اعرض الحل كاملًا</button></div><p class="fb" role="status"></p><div class="ans" hidden>${idea(s)}${steps(s.sol)}<div class="after" hidden>${fast(s)}</div></div>`;
  if (s.k === "code") return head(s) + tex(s.h) + codeView(s.lines) + `<div class="cn-note"></div><div class="acts"><button class="btn gold nl" type="button">اشرح السطر التالي</button><button class="btn ghost rn" type="button">شغّل الكود</button><button class="lnk edt" type="button">عدّل وجرّب</button></div><div class="edh" hidden>${editor(srcOf(s.lines))}<div class="acts"><button class="btn sm gold re" type="button">شغّل تعديلي</button><button class="lnk rs" type="button">ارجع للأصل</button></div></div><div class="outh"></div>` + extras(s);
  if (s.k === "write") return head(s) + quest(s) + `<p class="note">اكتبه من ذاكرتك كما في ورقة الاختبار. لا يلزم أن يطابق الحل حرفيًا: نشغّل كودك ونفحص الناتج والأجزاء الأساسية.</p>${editor(drafts[s._k] || "")}<div class="acts"><button class="btn gold gr" type="button">شغّل وصحّح</button><button class="lnk show" type="button">اعرض الكود الكامل</button></div><p class="fb" role="status"></p><ul class="chks"></ul><div class="outh"></div><div class="ans" hidden><b>الكود النموذجي</b>${codeView(s.ref)}${s.after ? tex(s.after) : ""}</div>`;
  if (s.k === "fill") { let i = 0; return head(s) + quest(s) + `<pre class="fil" dir="ltr">${s.src.split("\n").map(l => l.split(/(\{\{.*?\}\})/).map(p => p.startsWith("{{") ? `<input data-i="${i++}" size="${Math.max(5, p.slice(2, -2).split("|")[0].length + 1)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="فراغ ${i}">` : HL(p)).join("")).join("\n")}</pre><div class="acts"><button class="btn gold chk" type="button">صحّح</button><button class="lnk show" type="button">اعرض الإجابات</button></div><p class="fb" role="status"></p><div class="outh"></div><div class="ans" hidden>${s.sol ? tex(s.sol) : ""}</div>`; }
  return head(s) + `<ul class="pts">${s.items.map(x => `<li>${tex(x)}</li>`).join("")}</ul>`;
}
const toNum = s => { s = String(s).trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[−–]/g, "-").replace(/[\s%]/g, "").replace(/٬/g, "").replace(/[٫]/g, ".").replace(",", ".").replace(/[×x*]10\^?/i, "e"); const q = /^(-?\d+\.?\d*)\/(\d+\.?\d*)$/.exec(s); if (q) return q[1] / q[2]; return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? +s : NaN; };
function judge(p, raw) { const x = toNum(raw), v = p.v, tol = p.tol || .01; if (isNaN(x)) return ["bad", "اكتب رقمًا"]; const r = (a, b) => (b === 0 ? Math.abs(a) : Math.abs(a - b) / Math.abs(b)); if (r(x, v) <= tol) return ["ok", "صحيح"]; if (v && r(-x, v) <= tol) return ["near", "الرقم صحيح، راجع الإشارة"]; if (v && (r(x * 100, v) <= tol || r(x / 100, v) <= tol)) return ["near", "راجع الضرب في 100"]; if (r(x, v) <= .05) return ["near", "قريب، راجع التقريب"]; return ["bad", "غير صحيح"]; }
const need = s => ["q", "num", "write", "fill"].includes(s.k);

async function lesson(id, lid, sid) {
  const ch = await load(id), li = ch.lessons.findIndex(l => l.id === lid), L = ch.lessons[li]; if (!L) return go(id); const ar = meta(id)[2];
  document.title = `${L.t} | ميكانيك بلس`; mark(ch, "_last", lid); if (L.exam) return exam(ch, L);
  const p = () => P[id] || {}, N = L.steps.length, nx = ch.lessons[li + 1]; let shown = 0;
  main.innerHTML = `<article class="lesson"><nav class="crumb"><a href="#">الشباتر</a><a href="#${id}">${ar}</a></nav><h1>${tex(L.t)}</h1><p class="en" dir="ltr">${L.en}</p>${L.big ? `<div class="bigt"></div>` : ""}<div class="steps"></div><div class="foot"></div></article>`;
  const box = $(".steps"), foot = $(".foot"), bar = $(".lbar"); bar.hidden = false;
  const prog = () => { bar.firstElementChild.style.width = pct(lessonDone(ch, L), N) + "%"; };
  const footer = () => {
    prog(); const s = L.steps[shown - 1], done = p()[lid + s.id];
    if (shown < N) { foot.innerHTML = `<button class="btn big ${need(s) && !done ? "ghost" : "gold"}" type="button">${need(s) && !done ? "تخطَّ الآن" : "تابع"}</button><span dir="ltr">${shown} / ${N}</span>`; $("button", foot).onclick = () => { if (!need(s)) mark(ch, lid + s.id, 1); add(true); }; }
    else { if (!need(s)) mark(ch, lid + s.id, 1); const miss = L.steps.filter(x => need(x) && !p()[lid + x.id]).length; foot.innerHTML = `<div class="end"><b>${miss ? `بقي ${miss === 1 ? "سؤال واحد لم تحله" : miss === 2 ? "سؤالان لم تحلهما" : miss + " أسئلة لم تحلها"}` : "أكملت الدرس"}</b><div class="acts">${miss ? `<button class="btn ghost bk" type="button">ارجع إلى أولها</button>` : ""}<a class="btn gold" href="#${nx ? id + "/" + nx.id : id}">${nx ? "التالي: " + tex(nx.t) : "رجوع إلى الشابتر"}</a></div></div>`; const b = $(".bk", foot); if (b) b.onclick = () => $("#st-" + L.steps.find(x => need(x) && !p()[lid + x.id]).id).scrollIntoView({ block: "start" }); prog(); }
  };
  const make = (s, again) => { s._k = id + lid + s.id; const c = document.createElement("section"); c.className = `step k-${s.k}`; c.id = "st-" + s.id; c.innerHTML = body(s); return c; };
  const add = scroll => { const s = L.steps[shown++], c = make(s); box.append(c); wire(c, s); fit(c); if (s.k === "sum") mark(ch, lid + s.id, 1); footer(); if (scroll) requestAnimationFrame(() => c.scrollIntoView({ block: "start" })); };
  const solved = (c, s, v) => { mark(ch, lid + s.id, v); c.classList.add("done"); footer(); };
  function wire(c, s, fresh) {
    const prev = !fresh && p()[lid + s.id], key = lid + s.id, again = () => { const n = make(s); c.replaceWith(n); wire(n, s, true); fit(n); n.scrollIntoView({ block: "start" }); $(".timer button", n)?.click(); };
    let Tm = { stop() { } };
    if (s.k === "sim") { const h = $(".simhost", c); h.addEventListener("tex", () => { texNode(h); fit(h); }); SIMS[s.sim](h); texNode(h); }
    if (s.k === "ex") {
      const b = $(".more", c), w = $(".exsol", c), I = $$(".sol > li", w), af = $(".after", c); let k = 0; const nxt = () => { w.hidden = false; $(".think", c)?.remove(); I[k].hidden = false; fit(I[k++]); if (k >= I.length) { b.remove(); af.hidden = false; fit(af); } else b.textContent = "الخطوة التالية"; };
      b.onclick = () => { nxt(); }; if (prev) while (k < I.length) nxt(); Tm = timer(c, s, key, ch, { done: () => { while (k < I.length) nxt(); mark(ch, key, 1); }, reveal: () => { while (k < I.length) nxt(); }, again: () => again() });
    }
    if (s.k === "q") {
      let tries = 0; const F = $(".fb", c), A = $(".ans", c), B = $$(".opt", c), fin = () => { B.forEach(b => (b.disabled = true)); B[s.c].classList.add("ok"); A.hidden = false; fit(A); };
      if (prev) { fin(); c.classList.add("done"); }
      Tm = timer(c, s, key, ch, { reveal: () => { fin(); solved(c, s, 2); }, again });
      B.forEach((b, i) => b.onclick = () => { if (i === s.c) { fin(); F.className = "fb ok"; F.textContent = tries ? "صحيح." : "صحيح من أول محاولة."; Tm.stop(true); solved(c, s, tries ? 2 : 1); } else { tries++; b.disabled = true; b.classList.add("no"); F.className = "fb no"; F.innerHTML = tex((s.why || [])[i] || "ليست هذه. راجع الفكرة وأعد المحاولة.") + seeL(ch, lid + s.id); fit(F); if (tries >= Math.min(3, s.o.length - 1)) { fin(); F.innerHTML = "هذا هو الجواب الصحيح. اقرأ الحل ثم تابع." + seeL(ch, lid + s.id); Tm.stop(false); solved(c, s, 2); } } });
    }
    if (s.k === "num") {
      let tries = 0; const F = $(".fb", c), A = $(".ans", c), I = $$(".nums input", c), sh = $(".show", c), ck = $(".chk", c), hb = $(".hint", c), SI = $$(".sol > li", A); let hk = 0;
      const fin = () => { A.hidden = false; SI.forEach(x => (x.hidden = false)); $(".after", A).hidden = false; fit(A); sh.remove(); hb.remove(); };
      hb.onclick = () => { A.hidden = false; SI[hk].hidden = false; fit(SI[hk++]); if (hk >= SI.length) { fin(); Tm.stop(false); solved(c, s, 2); } else { tries++; hb.textContent = "الخطوة التالية"; } };
      if (prev) { fin(); c.classList.add("done"); I.forEach((x, i) => (x.placeholder = String(+s.parts[i].v.toPrecision(5)))); }
      Tm = timer(c, s, key, ch, { reveal: () => { fin(); solved(c, s, 2); }, again });
      ck.onclick = () => { let ok = 0; I.forEach((x, i) => { const [k, m] = judge(s.parts[i], x.value), l = x.closest("label"); l.className = k; $("small", l).textContent = m; if (k === "ok") ok++; }); if (ok === I.length) { F.className = "fb ok"; F.textContent = tries ? "كل النواتج صحيحة." : "كل النواتج صحيحة من أول محاولة."; if (sh.isConnected) fin(); Tm.stop(true); solved(c, s, tries ? 2 : 1); } else { tries++; F.className = "fb no"; F.innerHTML = `${ok} من ${I.length} صحيحة. راجع المعلّم وأعد المحاولة، أو اطلب خطوة من الحل.` + seeL(ch, lid + s.id); } };
      sh.onclick = () => { fin(); F.className = "fb"; F.textContent = ""; Tm.stop(false); solved(c, s, 2); }; I.forEach(x => x.addEventListener("keydown", e => { if (e.key === "Enter") ck.click(); }));
    }
    if (s.k === "code") {
      const V = $$(":scope > .cod li", c), nt = $(".cn-note", c), O = $(".outh", c); let k = -1; const show = i => { V.forEach((x, j) => x.classList.toggle("on", j === i)); k = i; nt.innerHTML = `<p>${tex(s.lines[i][1])}</p>`; fit(nt); V[i].after(nt); if (!s.lines.slice(i + 1).some(l => l[1])) $(".nl", c).textContent = "من أول سطر"; else $(".nl", c).textContent = "اشرح السطر التالي"; };
      V.forEach((x, i) => { if (s.lines[i][1]) x.onclick = () => show(i); }); $(".nl", c).onclick = () => { let i = s.lines.findIndex((l, j) => j > k && l[1]); if (i < 0) i = s.lines.findIndex(l => l[1]); show(i); const r = V[i].getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 160) V[i].scrollIntoView({ block: "center" }); }; $(".rn", c).onclick = () => { O.innerHTML = outBox(run(srcOf(s.lines))); };
      const H = $(".edh", c); let t = null; $(".edt", c).onclick = () => { H.hidden = !H.hidden; t ??= wireEd(H); t.dispatchEvent(new Event("input")); }; $(".re", c).onclick = () => { O.innerHTML = outBox(run(t.value)); O.scrollIntoView({ block: "nearest" }); }; $(".rs", c).onclick = () => { t.value = srcOf(s.lines); t.dispatchEvent(new Event("input")); };
    }
    if (s.k === "write") {
      const t = wireEd(c, s._k), F = $(".fb", c), A = $(".ans", c), O = $(".outh", c), Q = $(".chks", c), sh = $(".show", c); let tries = 0; const fin = () => { A.hidden = false; sh.remove(); }; if (prev) { fin(); c.classList.add("done"); }
      Tm = timer(c, s, key, ch, { reveal: () => { fin(); solved(c, s, 2); }, again });
      $(".gr", c).onclick = () => { if (!t.value.trim()) { F.className = "fb no"; F.textContent = "ابدأ بكتابة أول سطر: تعريف الدالة والمعطيات."; return; } const r = run(t.value), z = clean(t.value), R = s.checks.map(([l, re]) => [l, re.test(z)]), ex = [].concat(s.expect ?? []).map(v => found(r, v, 5e-4)), okv = !r.err && ex.every(Boolean); if (ex.length) R.push([`الناتج الصحيح يظهر أو محفوظ في متغير`, okv]); Q.innerHTML = R.map(([l, k]) => `<li class="${k ? "y" : "n"}">${tex(l)}</li>`).join(""); O.innerHTML = outBox(r); const all = okv && R.every(x => x[1]); if (all || okv && R.filter(x => !x[1]).length <= 1) { F.className = "fb ok"; F.textContent = all ? "الكود يعمل ويعطي الناتج الصحيح." : "الناتج صحيح. قارن الجزء الناقص بالكود النموذجي."; if (sh.isConnected) fin(); Tm.stop(true); solved(c, s, tries ? 2 : 1); } else { tries++; F.className = "fb no"; F.textContent = r.err ? `الكود توقف عند السطر ${r.err.line}. صحّحه ثم أعد التشغيل.` : "الكود يعمل، لكن الناتج أو أحد الأجزاء ناقص. راجع القائمة."; } };
      sh.onclick = () => { fin(); Tm.stop(false); solved(c, s, 2); };
    }
    if (s.k === "fill") {
      const I = $$(".fil input", c), K0 = [...s.src.matchAll(/\{\{(.*?)\}\}/g)].map(m => m[1].split("|")), F = $(".fb", c), A = $(".ans", c), O = $(".outh", c); let tries = 0, j = 0; const full = () => { j = 0; return s.src.replace(/\{\{.*?\}\}/g, () => K0[j++][0]); }, nz = v => v.replace(/\s/g, "").replace(/;$/, "").replace(/[’`]/g, "'"); const fin = () => { I.forEach((x, i) => { x.value = K0[i][0]; x.className = "ok"; }); A.hidden = false; O.innerHTML = outBox(run(full())); $(".show", c)?.remove(); }; if (prev) { fin(); c.classList.add("done"); }
      Tm = timer(c, s, key, ch, { reveal: () => { fin(); solved(c, s, 2); }, again });
      $(".chk", c).onclick = () => { let ok = 0; I.forEach((x, i) => { const k = K0[i].some(a => nz(a) === nz(x.value)); x.className = k ? "ok" : "no"; if (k) ok++; }); if (ok === I.length) { F.className = "fb ok"; F.textContent = "كل الفراغات صحيحة. هذا ناتج تشغيل الكود."; const v = I.map(x => x.value); fin(); I.forEach((x, i) => (x.value = v[i])); Tm.stop(true); solved(c, s, tries ? 2 : 1); } else { tries++; F.className = "fb no"; F.textContent = `${ok} من ${I.length} صحيحة.`; } }; $(".show", c).onclick = () => { fin(); Tm.stop(false); solved(c, s, 2); };
    }
  }
  if (L.big) { const w = $(".bigt"), fake = { min: L.big, fast: null }; const h = document.createElement("header"); w.append(h); timer(w, fake, lid + "_all", ch, { done: () => toast("سُجّل وقتك. راجع حلول الأسئلة الآن.") }); }
  /* reopen what is already completed; a bank link opens up to its question */
  const tgt = sid ? L.steps.findIndex(s => s.id === sid) : -1, seen = L.steps.reduce((m, s, i) => (p()[lid + s.id] ? i + 1 : m), 0); const upTo = L.big ? N : Math.max(tgt + 1, Math.min(N, seen + (seen ? 1 : 0))); do add(false); while (shown < upTo);
  if (tgt >= 0) requestAnimationFrame(() => $("#st-" + sid).scrollIntoView({ block: "start" })); else if (seen && seen < N && !L.big) requestAnimationFrame(() => box.lastElementChild.scrollIntoView({ block: "start" })); else scrollTo(0, 0);
}

/* ---------- chapter test ---------- */
function exam(ch, L) {
  const id = ch.id, best = P[id]?.[xk(L)]; $(".lbar").hidden = true; let t0 = 0, tm, add = 0, box = null, pick = {};
  main.innerHTML = `<article class="lesson exam"><nav class="crumb"><a href="#">الشباتر</a><a href="#${id}">${meta(id)[2]}</a></nav><h1>${L.t}</h1><p>${cnt(L.steps.length, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")} في ${cnt(L.min, "دقيقة", "دقيقتين", "دقائق", "دقيقة")}، وتظهر الحلول بعد التسليم.${best != null ? ` أفضل نتيجة لك <b>${best}%</b>.` : ""}</p><button class="btn gold big go" type="button">ابدأ الاختبار</button><div class="steps" hidden>${L.steps.map((s, i) => `<section class="step k-q" data-i="${i}"><header><span class="tag">سؤال ${i + 1}</span>${s.tag ? `<span class="from"><bdi>${s.tag}</bdi></span>` : ""}</header>${quest(s)}${opts(s)}<div class="ans" hidden>${tex(s.sol)}</div></section>`).join("")}</div><div class="foot exf" hidden><span class="tmr" dir="ltr"></span><button class="btn big gold" type="button">سلّم الاختبار</button></div></article>`; scrollTo(0, 0);
  const T = $(".tmr"), F = $(".exf"), tick = () => { if (!T.isConnected) return clearInterval(tm); const u = (Date.now() - t0) / 1000, r = L.min * 60 + add - u; T.innerHTML = mmss(r); T.classList.toggle("late", r < 60); if (r <= 0 && !box) { box = addBox("انتهى وقت الاختبار. هل تحتاج وقتًا إضافيًا؟", m => { add = u - L.min * 60 + m * 60; box = null; tick(); }, `<button type="button" class="btn sm gold" data-s>سلّم الآن</button>`); $("[data-s]", box).onclick = () => submit(true); F.prepend(box); } };
  $(".go").onclick = e => { e.target.remove(); $(".exam .steps").hidden = false; F.hidden = false; fit(main); t0 = Date.now(); tick(); tm = setInterval(tick, 500); };
  $$(".step", main).forEach(c => $$(".opt", c).forEach((b, i) => b.onclick = () => { pick[c.dataset.i] = i; $$(".opt", c).forEach(x => x.classList.toggle("sel", x === b)); c.classList.remove("miss"); }));
  let warned = false; const submit = force => {
    const miss = L.steps.map((_, i) => i).filter(i => pick[i] == null); if (miss.length && !warned && !force) { warned = true; miss.forEach(i => $(`.step[data-i="${i}"]`).classList.add("miss")); toast(`بقي ${cnt(miss.length, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")} دون إجابة. اضغط «سلّم الاختبار» مرة أخرى للتسليم كما هو.`); $(`.step[data-i="${miss[0]}"]`).scrollIntoView({ block: "start" }); return; }
    clearInterval(tm); const u = (Date.now() - t0) / 1000; let ok = 0; L.steps.forEach((s, i) => { const c = $(`.step[data-i="${i}"]`), B = $$(".opt", c), r = pick[i] === s.c; if (r) ok++; c.classList.remove("miss"); c.classList.add(r ? "done" : "wrong"); B.forEach(b => (b.disabled = true)); B[s.c].classList.add("ok"); if (!r && pick[i] != null) B[pick[i]].classList.add("no"); if (!r) $(".ans", c).insertAdjacentHTML("beforeend", `<p>${seeL(ch, L.id + s.id, true)}</p>`); $(".ans", c).hidden = false; fit(c); });
    const v = pct(ok, L.steps.length); mark(ch, xk(L), Math.max(P[id]?.[xk(L)] || 0, v)); F.innerHTML = `<div class="end"><b>نتيجتك <bdi dir="ltr">${ok} / ${L.steps.length}</bdi> في ${mmss(u)}</b><p>${v >= 80 ? u > L.min * 60 * .7 ? `نتيجة ممتازة. الهدف التالي: نفس النتيجة في أقل من ${mmss(L.min * 60 * .7)}.` : "نتيجة ووقت ممتازان. انتقل إلى الشابتر التالي." : v >= 50 ? "أساسك جيد. ارجع إلى دروس الأسئلة التي أخطأت فيها ثم أعد الاختبار." : "ارجع إلى الدروس وحل أسئلتها، ثم أعد الاختبار."}</p><div class="acts"><button class="btn ghost" type="button">أعد الاختبار</button><a class="btn gold" href="#${id}">رجوع إلى الشابتر</a></div></div>`; $("button", F).onclick = () => exam(ch, L); F.scrollIntoView({ block: "end" });
  }; F.lastElementChild.onclick = () => submit(false);
}

/* ---------- router ---------- */
async function route() {
  $(".lbar").hidden = true; const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split("/");
  try { if (READY.includes(a)) await (b ? lesson(a, b, c) : chapter(a)); else if (a === "bank") await bank(); else await home(); } catch (e) { console.error(e); main.innerHTML = `<p class="loading">تعذر فتح الصفحة. تحقق من الاتصال ثم <a href="#" onclick="location.reload()">أعد التحميل</a>.</p>`; }
  if (!b) { const t = a.startsWith("p-") && $("#" + a); t ? t.scrollIntoView() : scrollTo(0, 0); }
}
acct(); addEventListener("hashchange", route);
if (window.katex || document.readyState === "complete") route(); else addEventListener("load", route, { once: true });
