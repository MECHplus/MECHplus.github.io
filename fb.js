/* Firebase wiring: sign-in, progress, reviews, private messages */
import { firebaseConfig, ADMIN_EMAIL } from "./config.js";

const V = "10.12.2";
export const ready = !!firebaseConfig.apiKey;

let mod = null;          // loaded SDK pieces
let app, auth, db;
const listeners = new Set();
export let currentUser = null;

async function load() {
  if (mod || !ready) return mod;
  const [a, au, fs] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  mod = { ...a, ...au, ...fs };
  app = mod.initializeApp(firebaseConfig);
  auth = mod.getAuth(app);
  auth.languageCode = "ar";
  db = mod.getFirestore(app);
  mod.onAuthStateChanged(auth, async u => {
    currentUser = u;
    if (u) {
      try {
        await mod.setDoc(mod.doc(db, "users", u.uid), {
          name: u.displayName || "", email: u.email || "", lastSeen: mod.serverTimestamp()
        }, { merge: true });
      } catch (e) { console.warn(e); }
    }
    listeners.forEach(fn => fn(u));
  });
  return mod;
}

export function onUser(fn) {
  listeners.add(fn);
  if (!ready) { fn(null); return; }
  load().then(async () => { await auth.authStateReady(); fn(auth.currentUser); });
}

export const isAdmin = u => !!u && u.email === ADMIN_EMAIL && u.emailVerified;

/* ---------- auth ---------- */
const AUTH_ERRORS = {
  "auth/invalid-email": "الإيميل مكتوب غلط.",
  "auth/missing-password": "اكتب كلمة السر.",
  "auth/weak-password": "كلمة السر لازم تكون ٦ أحرف أو أكثر.",
  "auth/email-already-in-use": "هالإيميل مسجّل من قبل. سجّل دخول بدل.",
  "auth/invalid-credential": "الإيميل أو كلمة السر غلط.",
  "auth/wrong-password": "الإيميل أو كلمة السر غلط.",
  "auth/user-not-found": "ما لقينا حساب بهالإيميل.",
  "auth/too-many-requests": "محاولات كثيرة. انتظر شوي وجرّب.",
  "auth/popup-closed-by-user": "سكّرت نافذة Google قبل ما تخلص.",
  "auth/popup-blocked": "المتصفح منع نافذة Google. اسمح بالنوافذ المنبثقة وجرّب.",
  "auth/network-request-failed": "تأكد من الإنترنت وجرّب مرة ثانية."
};
export const authError = e => AUTH_ERRORS[e?.code] || "صار خطأ. جرّب مرة ثانية.";

export async function signInGoogle() {
  const m = await load();
  const p = new m.GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return m.signInWithPopup(auth, p);
}
export async function signUpEmail(name, email, pass) {
  const m = await load();
  const cred = await m.createUserWithEmailAndPassword(auth, email, pass);
  if (name) await m.updateProfile(cred.user, { displayName: name });
  try { await m.sendEmailVerification(cred.user); } catch {}
  currentUser = auth.currentUser;
  listeners.forEach(fn => fn(auth.currentUser));
  return cred;
}
export async function signInEmail(email, pass) {
  const m = await load(); return m.signInWithEmailAndPassword(auth, email, pass);
}
export async function resetPassword(email) {
  const m = await load(); return m.sendPasswordResetEmail(auth, email);
}
export async function signOut() { const m = await load(); return m.signOut(auth); }
export async function updateName(name) {
  const m = await load();
  await m.updateProfile(auth.currentUser, { displayName: name });
  await m.setDoc(m.doc(db, "users", auth.currentUser.uid), { name }, { merge: true });
}

/* ---------- progress ---------- */
// users/{uid}/progress/{courseKey} = { done: {sectionId: true}, total, updatedAt }
export async function getAllProgress() {
  const m = await load(); if (!auth.currentUser) return {};
  const snap = await m.getDocs(m.collection(db, "users", auth.currentUser.uid, "progress"));
  const out = {}; snap.forEach(d => { if (!d.id.startsWith("learn_")) out[d.id] = d.data(); }); return out;
}
/* lesson progress of the /physics/ site: ids are learn_<chapter>, kept apart from course sections */
export async function getLearnProgress() {
  const m = await load(); if (!auth.currentUser) return {};
  const snap = await m.getDocs(m.collection(db, "users", auth.currentUser.uid, "progress"));
  const out = {}; snap.forEach(d => { if (d.id.startsWith("learn_")) out[d.id.slice(6)] = d.data().done || {}; }); return out;
}
export async function getProgress(course) {
  const m = await load(); if (!auth.currentUser) return null;
  const s = await m.getDoc(m.doc(db, "users", auth.currentUser.uid, "progress", course));
  return s.exists() ? s.data() : null;
}
export async function saveProgress(course, done, total) {
  const m = await load();
  await m.setDoc(m.doc(db, "users", auth.currentUser.uid, "progress", course),
    { done, total, updatedAt: m.serverTimestamp() });
  // activity log for streaks: users/{uid}.days = [yyyy-mm-dd…]
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Muscat" });
  await m.setDoc(m.doc(db, "users", auth.currentUser.uid), { days: m.arrayUnion(day) }, { merge: true });
}
export async function removeCourse(course) {
  const m = await load();
  await m.deleteDoc(m.doc(db, "users", auth.currentUser.uid, "progress", course));
}
export async function getUserDoc() {
  const m = await load(); if (!auth.currentUser) return {};
  const s = await m.getDoc(m.doc(db, "users", auth.currentUser.uid));
  return s.exists() ? s.data() : {};
}

/* ---------- public reviews ---------- */
export async function listReviews() {
  if (!ready) return [];
  const m = await load();
  const snap = await m.getDocs(m.query(m.collection(db, "reviews"), m.orderBy("createdAt", "desc"), m.limit(500)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function postReview({ course, stars, tags, comment, name }) {
  const m = await load(); const u = auth.currentUser;
  await m.setDoc(m.doc(db, "reviews", `${u.uid}_${course}`), {
    uid: u.uid, course, stars, tags, comment, name, createdAt: m.serverTimestamp()
  });
}
export async function deleteReview(id) { const m = await load(); await m.deleteDoc(m.doc(db, "reviews", id)); }

/* ---------- private messages ---------- */
// messages/{auto} = { uid, email, name, kind: 'message'|'rating', course?, stars?, text, createdAt, reply?, repliedAt?, read }
export async function sendMessage(data) {
  const m = await load(); const u = auth.currentUser;
  await m.addDoc(m.collection(db, "messages"), {
    uid: u.uid, email: u.email || "", name: u.displayName || "",
    kind: data.kind || "message", course: data.course || "", stars: data.stars || 0,
    text: data.text, read: false, createdAt: m.serverTimestamp()
  });
}
export async function myMessages() {
  const m = await load(); const u = auth.currentUser;
  const snap = await m.getDocs(m.query(m.collection(db, "messages"), m.where("uid", "==", u.uid)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
export async function allMessages() {
  const m = await load();
  const snap = await m.getDocs(m.query(m.collection(db, "messages"), m.orderBy("createdAt", "desc"), m.limit(300)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function replyMessage(id, reply) {
  const m = await load();
  await m.updateDoc(m.doc(db, "messages", id), { reply, repliedAt: m.serverTimestamp(), read: true });
}
export async function markRead(id, read = true) {
  const m = await load(); await m.updateDoc(m.doc(db, "messages", id), { read });
}
export async function deleteMessage(id) { const m = await load(); await m.deleteDoc(m.doc(db, "messages", id)); }
export async function countUsers() {
  const m = await load();
  const s = await m.getCountFromServer(m.collection(db, "users")); return s.data().count;
}
