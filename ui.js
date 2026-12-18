/* Shared UI: helpers, header account button, sign-in dialog, course sections, achievements */
import * as fb from "./fb.js";
import { driveApiKey } from "./config.js";
import { COURSES } from "./data.js";

export const $ = (s, el = document) => el.querySelector(s);
export const ar = n => Number(n).toLocaleString("ar-EG");
export const arDec = n => Number(n).toLocaleString("ar-EG", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const keyOf = c => c.code.replace(/[\s/]/g, "");
export const courseByKey = Object.fromEntries(COURSES.map(c => [keyOf(c), c]));

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
export function svg(markup) {
  const t = document.createElement("template"); t.innerHTML = markup.trim(); return t.content.firstChild;
}
export const STAR_PATH = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z";
export const star = on => svg(`<svg class="star ${on ? "on" : "off"}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`);
export const ICONS = {
  drive: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17v.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  lab: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  google: '<svg viewBox="0 0 48 48" class="g"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
};

/* ---------- toast ---------- */
export function toast(msg, kind = "") {
  let t = $("#toast");
  if (!t) { t = el("div", { id: "toast", role: "status" }); document.body.append(t); }
  t.textContent = msg; t.className = "show " + kind;
  clearTimeout(t._h); t._h = setTimeout(() => t.className = "", 3200);
}

/* ---------- dialog helper ---------- */
export function openDialog(title, body, { wide = false, onClose } = {}) {
  const d = el("dialog", { class: "dlg" + (wide ? " wide" : "") },
    el("div", { class: "dlg-head" },
      el("h3", {}, title),
      el("button", { class: "icon-btn", type: "button", "aria-label": "إغلاق", onclick: () => d.close() }, svg(ICONS.x))),
    el("div", { class: "dlg-body" }, body));
  d.addEventListener("close", () => { d.remove(); onClose?.(); });
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal();
  return d;
}

/* ---------- sign-in dialog ---------- */
export function openAuth(reason = "") {
  if (!fb.ready) { toast("الحسابات بتتفعّل قريباً إن شاء الله."); return; }
  let mode = "in";
  const note = el("p", { class: "note", role: "status" });
  const nameIn = el("input", { type: "text", id: "a-name", autocomplete: "name", maxlength: "40", placeholder: "اسمك" });
  const emailIn = el("input", { type: "email", id: "a-email", autocomplete: "email", dir: "ltr", placeholder: "name@example.com" });
  const passIn = el("input", { type: "password", id: "a-pass", autocomplete: "current-password", dir: "ltr", placeholder: "••••••" });
  const nameRow = el("div", { class: "field", hidden: true }, el("label", { for: "a-name" }, "الاسم"), nameIn);
  const submit = el("button", { class: "btn", type: "submit" }, "دخول");
  const switchBtn = el("button", { class: "link-btn", type: "button" }, "ما عندك حساب؟ سوِّ حساب جديد");
  const forgot = el("button", { class: "link-btn", type: "button" }, "نسيت كلمة السر؟");

  const setMode = m => {
    mode = m;
    nameRow.hidden = m !== "up";
    submit.textContent = m === "up" ? "إنشاء الحساب" : "دخول";
    switchBtn.textContent = m === "up" ? "عندك حساب؟ سجّل دخول" : "ما عندك حساب؟ سوِّ حساب جديد";
    passIn.autocomplete = m === "up" ? "new-password" : "current-password";
    forgot.hidden = m === "up"; note.textContent = "";
  };
  switchBtn.onclick = () => setMode(mode === "in" ? "up" : "in");

  const busy = async (fn) => {
    note.className = "note"; note.textContent = "لحظة…";
    [...form.querySelectorAll("button")].forEach(b => b.disabled = true);
    try { await fn(); d.close(); toast("أهلاً فيك في ميكانيك بلس 👋", "ok"); }
    catch (e) { console.warn(e); note.className = "note err"; note.textContent = fb.authError(e); }
    finally { [...form.querySelectorAll("button")].forEach(b => b.disabled = false); }
  };

  forgot.onclick = async () => {
    if (!emailIn.value) { note.className = "note err"; note.textContent = "اكتب إيميلك أول، بعدين اضغط نسيت كلمة السر."; return; }
    try { await fb.resetPassword(emailIn.value.trim()); note.className = "note ok"; note.textContent = "أرسلنا لك رابط تغيير كلمة السر على الإيميل."; }
    catch (e) { note.className = "note err"; note.textContent = fb.authError(e); }
  };

  const form = el("form", { class: "auth", novalidate: true },
    reason ? el("p", { class: "auth-reason" }, reason) : null,
    el("button", { class: "btn google", type: "button", onclick: () => busy(fb.signInGoogle) }, svg(ICONS.google), "المتابعة بحساب Google"),
    el("div", { class: "or" }, el("span", {}, "أو بالإيميل")),
    nameRow,
    el("div", { class: "field" }, el("label", { for: "a-email" }, "الإيميل"), emailIn),
    el("div", { class: "field" }, el("label", { for: "a-pass" }, "كلمة السر"), passIn),
    submit, note,
    el("div", { class: "auth-links" }, switchBtn, forgot));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const email = emailIn.value.trim(), pass = passIn.value;
    if (mode === "up") busy(() => fb.signUpEmail(nameIn.value.trim(), email, pass));
    else busy(() => fb.signInEmail(email, pass));
  });
  const d = openDialog("حسابك في ميكانيك بلس", form);
}

/* ---------- header account button ---------- */
export function mountAccountButton() {
  const slot = $("#account-slot"); if (!slot) return;
  const render = u => {
    if (!u) {
      slot.replaceChildren(el("button", { class: "btn sm", type: "button", onclick: () => openAuth() }, svg(ICONS.user), "دخول"));
      return;
    }
    const first = (u.displayName || u.email || "؟").trim();
    const menu = el("div", { class: "menu", hidden: true },
      el("div", { class: "menu-who" }, el("strong", {}, u.displayName || "طالب ميكانيك"), el("small", { dir: "ltr" }, u.email || "")),
      el("a", { href: "me.html" }, "حسابي وتقدّمي"),
      el("a", { href: "me.html#message" }, "رسالة خاصة لميكانيك بلس"),
      fb.isAdmin(u) ? el("a", { href: "admin.html" }, "صندوق الرسائل (للإدارة)") : null,
      el("button", { type: "button", onclick: async () => { await fb.signOut(); toast("سجّلت خروج."); if (/me|admin/.test(location.pathname)) location.href = "./"; } }, "تسجيل خروج"));
    const btn = el("button", { class: "avatar", type: "button", "aria-haspopup": "true", "aria-label": "حسابي",
      onclick: e => { e.stopPropagation(); menu.hidden = !menu.hidden; } },
      u.photoURL ? el("img", { src: u.photoURL, alt: "", referrerpolicy: "no-referrer" }) : el("span", {}, first[0]));
    document.addEventListener("click", () => menu.hidden = true);
    slot.replaceChildren(el("div", { class: "acct" }, btn, menu));
  };
  if (!fb.ready) { render(null); return; }
  fb.onUser(render);
}

/* ---------- course sections from Drive ---------- */
const SKIP = /^(about the material|course outline|book)$/i;
const ORDER = [/^quiz/i, /self study|active learning|diagnostic/i, /^mid/i, /^final$/i, /assign|homework|hw/i, /^lab/i, /tutorial/i, /explanation|lecture|record/i, /summar/i, /formula/i, /slides/i];
const rank = n => { const i = ORDER.findIndex(r => r.test(n)); return i < 0 ? ORDER.length : i; };
const AR_NAMES = [[/^quiz\s*(\d+)/i, "كويز $1"], [/^midterm/i, "الميد"], [/^final$/i, "الفاينل"], [/^tutorial/i, "التوتوريال"], [/^lab$/i, "اللاب"],
  [/^slides/i, "السلايدات"], [/explanation of the material/i, "شرح المادة"], [/formula sheet for midterm/i, "ورقة القوانين للميد"],
  [/formula sheet for final/i, "ورقة القوانين للفاينل"], [/summar/i, "الملخصات"], [/assignment/i, "الواجبات"]];
export const arSection = n => { for (const [r, t] of AR_NAMES) if (r.test(n)) return n.replace(r, t).trim(); return n; };

export async function courseSections(course) {
  const key = "mp-sec-" + course.id;
  try { const c = JSON.parse(sessionStorage.getItem(key)); if (c) return c; } catch {}
  if (!driveApiKey) return null;
  const q = encodeURIComponent(`'${course.id}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`);
  const r = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=100&key=${driveApiKey}`);
  if (!r.ok) throw new Error("drive " + r.status);
  const files = (await r.json()).files || [];
  const list = files.filter(f => !SKIP.test(f.name.trim()))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, "en", { numeric: true }))
    .map(f => ({ id: f.id, name: f.name.trim() }));
  try { sessionStorage.setItem(key, JSON.stringify(list)); } catch {}
  return list;
}

/* ---------- achievements ---------- */
export function computeBadges(progress, userDoc) {
  const vals = Object.values(progress);
  const ticks = vals.reduce((s, p) => s + Object.values(p.done || {}).filter(Boolean).length, 0);
  const complete = vals.filter(p => p.total && Object.values(p.done || {}).filter(Boolean).length >= p.total).length;
  const days = (userDoc.days || []).slice().sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    const t = new Date(d + "T00:00:00Z").getTime();
    run = prev != null && t - prev === 864e5 ? run + 1 : 1; best = Math.max(best, run); prev = t;
  }
  return [
    { id: "first", name: "أول خطوة", desc: "خلّصت أول قسم", got: ticks >= 1, icon: "🚀" },
    { id: "t10", name: "مجتهد", desc: "خلّصت ١٠ أقسام", got: ticks >= 10, icon: "📚" },
    { id: "t50", name: "ماكينة", desc: "خلّصت ٥٠ قسم", got: ticks >= 50, icon: "⚙️" },
    { id: "c1", name: "أول مادة", desc: "كمّلت مادة كاملة", got: complete >= 1, icon: "🏅" },
    { id: "c3", name: "ثلاثية", desc: "كمّلت ٣ مواد", got: complete >= 3, icon: "🥉" },
    { id: "c10", name: "مهندس المستقبل", desc: "كمّلت ١٠ مواد", got: complete >= 10, icon: "🏆" },
    { id: "s3", name: "ثابت", desc: "ذاكرت ٣ أيام ورا بعض", got: best >= 3, icon: "🔥" },
    { id: "s7", name: "أسبوع كامل", desc: "ذاكرت ٧ أيام ورا بعض", got: best >= 7, icon: "💎" }
  ].map(b => ({ ...b, ticks, complete, best }));
}
export const pct = p => p && p.total ? Math.round(100 * Object.values(p.done || {}).filter(Boolean).length / p.total) : 0;
