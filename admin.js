/* ميكانيك بلس — admin inbox (access is enforced by Firestore rules, not by this page) */
import * as fb from "./fb.js";
import { $, el, ar, star, courseByKey, toast, mountAccountButton } from "./ui.js";

const KIND = { message: "استفسار", files: "ملفات للإضافة", problem: "مشكلة", rating: "تقييم خاص" };
const fmt = ts => ts?.seconds ? new Date(ts.seconds * 1000).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }) : "";
let msgs = [], filter = "unread";

mountAccountButton();
fb.onUser(async u => {
  const ok = fb.isAdmin(u);
  $("#denied").hidden = ok; $("#app").hidden = !ok;
  if (ok) await load();
});

async function load() {
  try { msgs = await fb.allMessages(); } catch (e) { console.warn(e); toast("ما قدرنا نجيب الرسائل.", "err"); }
  const reviews = await fb.listReviews().catch(() => []);
  fb.countUsers().then(n => $("#a-users").textContent = ar(n)).catch(() => $("#a-users").textContent = "—");
  $("#a-unread").textContent = ar(msgs.filter(m => !m.read).length);
  $("#a-total").textContent = ar(msgs.length);
  $("#a-reviews").textContent = ar(reviews.length);
  renderFilters(); renderMsgs(); renderPublic(reviews);
}

function renderFilters() {
  const opts = [["unread", "غير مقروءة"], ["all", "الكل"], ["rating", "تقييمات خاصة"], ["files", "ملفات"], ["problem", "مشاكل"], ["message", "استفسارات"]];
  $("#filters").replaceChildren(...opts.map(([id, name]) => el("button", {
    class: "chip", type: "button", "aria-selected": String(filter === id), onclick: () => { filter = id; renderFilters(); renderMsgs(); }
  }, name)));
}

function renderMsgs() {
  const list = msgs.filter(m => filter === "all" ? true : filter === "unread" ? !m.read : m.kind === filter);
  $("#msgs").replaceChildren(...(list.length ? list.map(m => {
    const c = courseByKey[m.course];
    const box = el("textarea", { rows: "2", maxlength: "2000", placeholder: "اكتب ردّك…" });
    box.value = m.reply || "";
    return el("li", { class: "msg" + (m.read ? "" : " unread") },
      el("div", { class: "rh" },
        el("strong", {}, m.name || "طالب"),
        el("span", { dir: "ltr" }, m.email || ""),
        el("span", { class: "pill" }, KIND[m.kind] || m.kind),
        c ? el("span", {}, c.ar) : null,
        m.stars ? el("span", { class: "mini-stars" }, ...[1, 2, 3, 4, 5].map(i => star(i <= m.stars))) : null,
        el("span", { class: "dim" }, fmt(m.createdAt))),
      el("p", { class: "pre" }, m.text),
      el("div", { class: "reply-row" }, box,
        el("button", { class: "btn sm", type: "button", onclick: async () => {
          if (!box.value.trim()) return;
          try { await fb.replyMessage(m.id, box.value.trim()); m.reply = box.value.trim(); m.read = true; toast("انرسل الرد.", "ok"); load(); }
          catch { toast("ما انرسل الرد.", "err"); }
        } }, m.reply ? "تحديث الرد" : "رد")),
      el("div", { class: "msg-actions" },
        el("button", { class: "link-btn", type: "button", onclick: async () => { await fb.markRead(m.id, !m.read); load(); } }, m.read ? "علّمها غير مقروءة" : "علّمها مقروءة"),
        m.email ? el("a", { class: "link-btn", href: `mailto:${m.email}` }, "رد بالإيميل") : null,
        el("button", { class: "link-btn danger", type: "button", onclick: async () => {
          if (!confirm("تحذف هالرسالة نهائياً؟ ما تقدر ترجعها.")) return;
          await fb.deleteMessage(m.id); toast("انحذفت."); load();
        } }, "حذف")));
  }) : [el("li", { class: "muted" }, "ما فيه رسائل هني.")]));
}

function renderPublic(reviews) {
  $("#pub").replaceChildren(...(reviews.length ? reviews.map(r => {
    const c = courseByKey[r.course];
    return el("li", { class: "msg" },
      el("div", { class: "rh" },
        el("strong", {}, r.name || "طالب ميكانيك"),
        el("span", {}, c ? c.ar : r.course),
        el("span", { class: "mini-stars" }, ...[1, 2, 3, 4, 5].map(i => star(i <= r.stars))),
        el("span", { class: "dim" }, fmt(r.createdAt))),
      r.comment ? el("p", { class: "pre" }, r.comment) : null,
      el("div", { class: "msg-actions" }, el("button", { class: "link-btn danger", type: "button", onclick: async () => {
        if (!confirm("تحذف هالتقييم من الموقع نهائياً؟")) return;
        await fb.deleteReview(r.id); toast("انحذف التقييم."); load();
      } }, "حذف التقييم")));
  }) : [el("li", { class: "muted" }, "ما فيه تقييمات عامة للحين.")]));
}
