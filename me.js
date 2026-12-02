/* ميكانيك بلس — my account page */
import * as fb from "./fb.js";
import { CATS, COURSES } from "./data.js";
import { $, el, svg, ar, star, ICONS, keyOf, courseByKey, toast, openDialog, openAuth,
         mountAccountButton, computeBadges, pct } from "./ui.js";

const KIND = { message: "استفسار", files: "ملفات للإضافة", problem: "مشكلة", rating: "تقييم خاص" };
const fmtDate = ts => ts?.seconds ? new Date(ts.seconds * 1000).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "الآن";

let user = null, mStars = 0;

mountAccountButton();
$("#gate-btn").addEventListener("click", () => openAuth());

if (!fb.ready) {
  $("#gate").hidden = false;
} else {
  fb.onUser(async u => {
    user = u;
    $("#gate").hidden = !!u;
    $("#app").hidden = !u;
    if (u) await load();
  });
}

async function load() {
  $("#me-name").textContent = user.displayName || "طالب ميكانيك";
  $("#me-email").textContent = user.email || "";
  const av = $("#me-avatar");
  av.replaceChildren(user.photoURL ? el("img", { src: user.photoURL, alt: "", referrerpolicy: "no-referrer" })
    : el("span", {}, (user.displayName || user.email || "؟").trim()[0]));
  $("#verify").hidden = user.emailVerified || !user.email;

  const [progress, userDoc] = await Promise.all([fb.getAllProgress().catch(() => ({})), fb.getUserDoc().catch(() => ({}))]);
  renderCourses(progress);
  const badges = computeBadges(progress, userDoc);
  const b0 = badges[0];
  $("#st-courses").textContent = ar(Object.keys(progress).length);
  $("#st-done").textContent = ar(b0.complete);
  $("#st-ticks").textContent = ar(b0.ticks);
  $("#st-streak").textContent = ar(b0.best);
  $("#badges").replaceChildren(...badges.map(b => el("div", { class: "badge" + (b.got ? " got" : "") },
    el("span", { class: "b-ico", "aria-hidden": "true" }, b.icon),
    el("strong", {}, b.name), el("small", {}, b.desc),
    el("em", {}, b.got ? "✓ حصلت عليه" : "لسه"))));
  renderMsgs();
}

function renderCourses(progress) {
  const keys = Object.keys(progress).filter(k => courseByKey[k])
    .sort((a, b) => (progress[b].updatedAt?.seconds || 0) - (progress[a].updatedAt?.seconds || 0));
  if (!keys.length) {
    $("#my-courses").replaceChildren(el("div", { class: "empty-box" },
      el("p", {}, "ما بديت تتابع أي مادة للحين."),
      el("a", { class: "btn", href: "./#courses" }, "اختر مادة وابدأ")));
    return;
  }
  $("#my-courses").replaceChildren(...keys.map(k => {
    const c = courseByKey[k], p = progress[k], v = pct(p);
    const n = Object.values(p.done || {}).filter(Boolean).length;
    return el("article", { class: "mc" + (v === 100 ? " complete" : "") },
      el("div", { class: "mc-top" }, el("span", { class: "code" }, c.code), v === 100 ? el("span", { class: "done-badge" }, "🏅 مكتملة") : null),
      el("h3", {}, c.ar),
      el("div", { class: "bar big" }, el("span", { style: `width:${v}%` })),
      el("p", { class: "dim" }, `${ar(n)} من ${ar(p.total || 0)} أقسام — ${ar(v)}٪`),
      el("div", { class: "actions" },
        el("a", { class: "btn sm", href: `./?course=${encodeURIComponent(k)}#courses` }, "كمّل"),
        el("button", { class: "link-btn", type: "button", onclick: async () => {
          if (!confirmBox(`تشيل «${c.ar}» من موادك؟ بينحذف التقدّم اللي فيها.`)) return;
          await fb.removeCourse(k); toast("انشالت المادة من موادك."); load();
        } }, "إزالة")));
  }));
}
const confirmBox = msg => window.confirm(msg);

/* ---------- edit name ---------- */
$("#edit-name").addEventListener("click", () => {
  const inp = el("input", { type: "text", maxlength: "40", value: user.displayName || "" });
  const f = el("form", { class: "auth" }, el("div", { class: "field" }, el("label", {}, "اسمك"), inp),
    el("button", { class: "btn", type: "submit" }, "حفظ"));
  f.addEventListener("submit", async e => {
    e.preventDefault();
    try { await fb.updateName(inp.value.trim()); d.close(); toast("تم تحديث اسمك.", "ok"); load(); }
    catch { toast("ما قدرنا نحفظ الاسم.", "err"); }
  });
  const d = openDialog("تعديل الاسم", f);
});

/* ---------- private message ---------- */
function renderStarInput() {
  const box = $("#m-stars");
  box.replaceChildren(...[1, 2, 3, 4, 5].map(n => el("button", {
    type: "button", role: "radio", "aria-checked": String(n === mStars), "aria-label": `${ar(n)} من ${ar(5)}`,
    onclick: () => { mStars = n; renderStarInput(); }
  }, star(n <= mStars))));
}
$("#m-course").replaceChildren(el("option", { value: "" }, "بدون مادة محددة"),
  ...CATS.map(cat => el("optgroup", { label: cat.name },
    ...COURSES.filter(c => c.cat === cat.id).map(c => el("option", { value: keyOf(c) }, `${c.ar} — ${c.code}`)))));
renderStarInput();
$("#m-kind").addEventListener("change", () => { $("#m-stars-row").hidden = $("#m-kind").value !== "rating"; });
$("#msg-form").addEventListener("submit", async e => {
  e.preventDefault();
  const n = $("#m-note"), text = $("#m-text").value.trim(), kind = $("#m-kind").value;
  if (!text && !(kind === "rating" && mStars)) { n.className = "note err"; n.textContent = "اكتب رسالتك أول."; return; }
  if (kind === "rating" && !mStars) { n.className = "note err"; n.textContent = "اختر عدد النجوم."; return; }
  $("#m-submit").disabled = true; n.className = "note"; n.textContent = "جاري الإرسال…";
  try {
    await fb.sendMessage({ kind, course: $("#m-course").value, stars: kind === "rating" ? mStars : 0, text: text || `تقييم ${mStars}/5` });
    n.className = "note ok"; n.textContent = "وصلت رسالتك لميكانيك بلس بشكل خاص. 🔒";
    $("#m-text").value = ""; mStars = 0; renderStarInput(); renderMsgs();
  } catch (err) { console.warn(err); n.className = "note err"; n.textContent = "ما قدرنا نرسل. جرّب مرة ثانية."; }
  finally { $("#m-submit").disabled = false; }
});

async function renderMsgs() {
  let list = [];
  try { list = await fb.myMessages(); } catch (e) { console.warn(e); }
  $("#my-msgs").replaceChildren(...(list.length ? list.map(m => {
    const c = courseByKey[m.course];
    return el("li", { class: m.reply ? "has-reply" : "" },
      el("div", { class: "rh" },
        el("strong", {}, KIND[m.kind] || "رسالة"),
        c ? el("span", {}, c.ar) : null,
        m.stars ? el("span", { class: "mini-stars" }, ...[1, 2, 3, 4, 5].map(i => star(i <= m.stars))) : null,
        el("span", { class: "dim" }, fmtDate(m.createdAt))),
      el("p", { class: "pre" }, m.text),
      m.reply ? el("div", { class: "reply" }, el("strong", {}, "ردّ ميكانيك بلس:"), el("p", { class: "pre" }, m.reply))
              : el("small", { class: "dim" }, "بانتظار الرد"));
  }) : [el("li", { class: "muted" }, "ما أرسلت رسائل للحين.")]));
}
if (location.hash === "#message") setTimeout(() => $("#message")?.scrollIntoView(), 600);
