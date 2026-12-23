/* MECH + — a small MATLAB interpreter for the course scripts: runs student code in the browser.
   run(src) → { out, vars, fig, err:{msg,line} } */
const mk = (r, c, d) => ({ M: 1, r, c, d: d || new Array(r * c).fill(0) });
const isM = v => v && v.M === 1, isS = v => typeof v === "string", isF = v => v && v.F === 1;
const box = v => isM(v) ? v : typeof v === "number" ? mk(1, 1, [v]) : isS(v) ? mk(1, v.length, [...v].map(c => c.charCodeAt(0))) : bad("لا يمكن استعمال هذه القيمة في عملية حسابية");
const un = m => isM(m) && m.r === 1 && m.c === 1 && !m.b ? m.d[0] : m;
const num = v => { const m = box(v); if (!m.d.length) bad("القيمة فارغة []، وتوقّعنا رقمًا"); return m.d[0]; };
class MErr extends Error { }
const bad = m => { throw new MErr(m); };
const col = m => { const o = []; for (let j = 0; j < m.c; j++) for (let i = 0; i < m.r; i++) o.push(m.d[i * m.c + j]); return o; };
const T = m => { m = box(m); const o = mk(m.c, m.r); for (let i = 0; i < m.r; i++) for (let j = 0; j < m.c; j++) o.d[j * m.r + i] = m.d[i * m.c + j]; return o; };

/* ---------- tokens ---------- */
const KW = new Set(["for", "while", "if", "elseif", "else", "end", "break", "continue", "function", "return"]);
const OPS = ["...", ".^'", "==", "~=", "!=", "<=", ">=", "&&", "||", ".*", "./", ".^", ".\\", ".'", "+", "-", "*", "/", "\\", "^", "'", "(", ")", "[", "]", ",", ";", ":", "=", "<", ">", "&", "|", "~", "!", "@", "{", "}"];
function lex(src) {
  const out = [], st = []; let i = 0, line = 1; const S = src.replace(/\r/g, "").replace(/[‘’`´]/g, "'").replace(/[−–]/g, "-").replace(/×/g, "*");
  const push = (t, v, sp) => out.push({ t, v, line, sp });
  while (i < S.length) {
    let sp = false; while (S[i] === " " || S[i] === "\t" || S[i] === "\u00a0") { i++; sp = true; }
    if (out.length) out[out.length - 1].sa = sp || S[i] === "\n" || i >= S.length;
    const c = S[i]; if (c === undefined) break;
    if (c === "%") { while (i < S.length && S[i] !== "\n") i++; continue; }
    if (S.startsWith("...", i)) { while (i < S.length && S[i] !== "\n") i++; i++; line++; continue; }
    if (c === "\n") { const top = st[st.length - 1]; if (top === "[") push("op", ";", sp); else if (!top) push("nl", "\n", sp); i++; line++; continue; }
    let m = /^(\d+(\.(?![*\/^\\'])\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(S.slice(i, i + 40));
    if (m) { push("num", +m[0], sp); i += m[0].length; continue; }
    m = /^[A-Za-z]\w*/.exec(S.slice(i, i + 64));
    if (m) { const k = KW.has(m[0]) && !(m[0] === "end" && st.length); push(k ? "kw" : "id", m[0], sp); i += m[0].length; continue; }
    if (c === "'" || c === '"') {
      const p = out[out.length - 1], tr = c === "'" && p && (p.t === "num" || p.t === "id" || (p.t === "op" && [")", "]", "'", ".'", "}"].includes(p.v))) && !(sp && st[st.length - 1] === "[");
      if (!tr) { let j = i + 1, s = ""; for (; ; j++) { if (j >= S.length || S[j] === "\n") { const e = new MErr("النص مفتوح ولم يُغلق بعلامة '"); e.line = line; throw e; } if (S[j] === c) { if (S[j + 1] === c) { s += c; j++; } else break; } else s += S[j]; } push("str", s, sp); i = j + 1; continue; }
    }
    const o = OPS.find(o => S.startsWith(o, i)); if (!o) { const e = new MErr(`رمز غير معروف في MATLAB: ${c}`); e.line = line; throw e; }
    if ("([{".includes(o)) st.push(o); if (")]}".includes(o)) st.pop();
    push("op", o, sp); i += o.length;
  }
  push("nl", "\n", false); push("eof", "", false); return out;
}

/* ---------- parser ---------- */
const CMD = new Set(["clc", "clear", "close", "clearvars", "hold", "grid", "format", "figure", "axis", "more", "warning"]);
function parse(src) {
  const K = lex(src); let p = 0, mat = 0; const fns = {};
  const at = v => K[p].t !== "str" && K[p].t !== "num" && K[p].v === v, eat = v => at(v) && K[p++], fail = m => { const e = new MErr(m); e.line = K[p].line; throw e; };
  const need = v => eat(v) || fail(K[p].t === "nl" || K[p].t === "eof" ? `ينقص ${v} في هذا السطر` : `توقّعنا ${v} قبل ${K[p].v}`);
  const bin = (next, ops) => () => { let a = next(); while (K[p].t === "op" && ops.includes(K[p].v)) { if (mat && (K[p].v === "+" || K[p].v === "-") && K[p].sp && !K[p].sa) break; const o = K[p++].v; a = { k: "bin", o, a, b: next() }; } return a; };
  const expr = () => oror();
  const post = () => {
    let a = prim();
    for (; ;) {
      if (at("(") && K[p].t === "op" && !(mat && K[p].sp)) { p++; const s = mat; mat = 0; const A = []; if (!at(")")) do { if (at(":") && (K[p + 1].v === "," || K[p + 1].v === ")")) { p++; A.push({ k: "all" }); } else A.push(expr()); } while (eat(",")); need(")"); mat = s; a = { k: "call", f: a, A }; }
      else if (K[p].t === "op" && (K[p].v === "'" || K[p].v === ".'") && !(mat && K[p].sp)) { p++; a = { k: "tr", a }; }
      else return a;
    }
  };
  const pow = () => { let a = post(); while (K[p].t === "op" && (K[p].v === "^" || K[p].v === ".^")) { const o = K[p++].v; let s = 0, n = 0; while (at("-") || at("+") || at("~")) { if (K[p].v === "-") s ^= 1; if (K[p].v === "~") n = 1; p++; } let b = post(); if (n) b = { k: "not", a: b }; if (s) b = { k: "neg", a: b }; a = { k: "bin", o, a, b }; } return a; };
  const unary = () => { if (K[p].t === "op") { if (at("-")) { p++; return { k: "neg", a: unary() }; } if (at("+")) { p++; return unary(); } if (at("~") || at("!")) { p++; return { k: "not", a: unary() }; } } return pow(); };
  const mul = bin(unary, ["*", "/", ".*", "./", "\\", ".\\"]), add = bin(mul, ["+", "-"]);
  const range = () => { let a = add(); if (at(":") && K[p].t === "op") { p++; const b = add(); if (at(":")) { p++; return { k: "rng", a, s: b, b: add() }; } return { k: "rng", a, b }; } return a; };
  const cmp = bin(range, ["==", "~=", "!=", "<", ">", "<=", ">="]), and = bin(cmp, ["&"]), or = bin(and, ["|"]), aa = bin(or, ["&&"]), oror = bin(aa, ["||"]);
  function prim() {
    const t = K[p];
    if (t.t === "num") { p++; return { k: "num", v: t.v }; } if (t.t === "str") { p++; return { k: "str", v: t.v }; }
    if (t.t === "id") { p++; return t.v === "end" ? { k: "end" } : { k: "id", v: t.v }; }
    if (t.v === "(") { p++; const s = mat; mat = 0; const e = expr(); need(")"); mat = s; return e.k === "id" || e.k === "call" ? { k: "par", a: e } : e; }
    if (t.v === "[") { p++; const s = mat; mat = 1; const R = []; let r = []; for (; ;) { while (at(";") || K[p].t === "nl") { p++; if (r.length) R.push(r); r = []; } if (at("]")) { p++; if (r.length) R.push(r); break; } if (K[p].t === "eof") fail("القوس [ مفتوح ولم يُغلق"); r.push(expr()); eat(","); } mat = s; return { k: "mat", R }; }
    if (t.v === "@") { p++; if (eat("(")) { const P = []; if (!at(")")) do { P.push(K[p++].v); } while (eat(",")); need(")"); const s = mat; mat = 0; const a = K[p], b = expr(); mat = s; return { k: "fn", P, b, src: a.line }; } return { k: "ref", v: K[p++].v }; }
    if (t.t === "kw") fail(`الكلمة ${t.v} في غير مكانها`);
    fail(t.t === "nl" || t.t === "eof" ? "السطر ناقص: توقّعنا قيمة أو تعبيرًا" : `لا يصح وجود ${t.v} هنا`);
  }
  const sep = () => { let quiet = false; while (at(";") || at(",") || K[p].t === "nl") { if (at(";")) quiet = true; p++; } return quiet; };
  const endStmt = s => { if (at(";")) { p++; s.q = 1; } else if (!at(",") && K[p].t !== "nl" && K[p].t !== "eof") fail(K[p].v === "=" ? "علامة = في غير مكانها. للمقارنة استعمل ==" : K[p].v === ")" ? "قوس ) زائد" : `بعد نهاية الأمر جاء ${K[p].v}. هل نسيت * أو ; ؟`); return s; };
  function block(stop) { const B = []; for (; ;) { sep(); const t = K[p]; if (t.t === "eof") { if (stop.includes("eof")) return B; fail(`ينقص end لإغلاق ${stop.open}`); } if (t.t === "kw" && stop.includes(t.v)) return B; if (t.t === "kw" && t.v === "function") { fdef(); continue; } B.push(stmt()); } }
  function fdef() { p++; let outs = [], name; if (eat("[")) { while (!at("]")) { outs.push(K[p++].v); eat(","); } p++; need("="); name = K[p++].v; } else { name = K[p++].v; if (eat("=")) { outs = [name]; name = K[p++].v; } } const P = []; if (eat("(")) { while (!at(")")) { P.push(K[p++].v); eat(","); } p++; } const stop = ["end", "eof", "function"]; stop.open = "function"; const B = block(stop); if (at("end")) p++; fns[name] = { outs, P, B }; }
  function stmt() {
    const t = K[p], line = t.line, S = o => ({ ...o, line });
    if (t.t === "kw") {
      p++;
      if (t.v === "for") { const br = at("(") && K[p + 2].v === "="; if (br) p++; const v = K[p].t === "id" ? K[p++].v : fail("بعد for نكتب اسم العداد، مثل for i = 1:n"); need("="); const e = expr(); if (br) need(")"); const st = ["end"]; st.open = "for"; const B = block(st); p++; return S({ k: "for", v, e, B }); }
      if (t.v === "while") { const e = expr(); const st = ["end"]; st.open = "while"; const B = block(st); p++; return S({ k: "while", e, B }); }
      if (t.v === "if") { const C = []; let e = expr(); for (; ;) { const st = ["end", "else", "elseif"]; st.open = "if"; const B = block(st); C.push([e, B]); const w = K[p++].v; if (w === "elseif") { e = expr(); continue; } if (w === "else") { const s2 = ["end"]; s2.open = "if"; C.push([null, block(s2)]); p++; } break; } return S({ k: "if", C }); }
      if (t.v === "break" || t.v === "continue" || t.v === "return") return S({ k: t.v });
      p--; fail(t.v === "end" ? "هنا end زائدة لا تغلق شيئًا" : `الكلمة ${t.v} دون if قبلها`);
    }
    if (t.t === "id" && CMD.has(t.v) && K[p + 1].v !== "=" && K[p + 1].v !== "(") { while (K[p].t !== "nl" && !at(";") && !at(",")) p++; return S({ k: "nop" }); }
    let d = 0, eq = -1; for (let j = p; K[j].t !== "nl" && K[j].t !== "eof"; j++) { const x = K[j]; if (x.t !== "op") continue; if ("([{".includes(x.v)) d++; else if (")]}".includes(x.v)) d--; else if (!d && (x.v === ";" || x.v === ",")) break; else if (!d && x.v === "=") { eq = j; break; } }
    if (eq > 0) {
      let L; if (at("[")) { p++; L = []; while (!at("]")) { if (at("~")) { p++; L.push(null); } else L.push(post()); eat(","); } p++; } else L = [post()];
      if (p !== eq) fail("الطرف الأيسر من = يجب أن يكون اسم متغير"); p++;
      L.forEach(l => { if (l && l.k !== "id" && !(l.k === "call" && l.f.k === "id")) fail("الطرف الأيسر من = يجب أن يكون اسم متغير"); });
      return endStmt(S({ k: "set", L, e: expr() }));
    }
    return endStmt(S({ k: "ex", e: expr() }));
  }
  const st = ["eof"]; const B = block(st); return { B, fns };
}

/* ---------- number printing (format short) ---------- */
const expo = (v, d) => { const [a, b] = v.toExponential(d).split("e"); return a + "e" + b[0] + b.slice(1).padStart(2, "0"); };
const sho = v => isNaN(v) ? "NaN" : !isFinite(v) ? (v > 0 ? "Inf" : "-Inf") : Number.isInteger(v) && Math.abs(v) < 1e10 ? String(v) : Math.abs(v) >= 1000 || (Math.abs(v) < .001 && v) ? expo(v, 4) : v.toFixed(4);
function show(v, ind = "    ") {
  if (isS(v)) return v; if (isF(v)) return "@(" + v.P.join(",") + ") …"; v = box(v); if (!v.d.length) return ind + "[]"; if (v.d.length === 1) return ind + sho(v.d[0]);
  const fin = v.d.filter(isFinite), int = fin.every(Number.isInteger), mx = Math.max(...fin.map(Math.abs), 0); let h = "", S;
  if (int && mx < 1e9) { const w = Math.max(...v.d.map(x => String(x).length)) + 3; S = v.d.map(x => sho(x).padStart(Math.max(w, 6))); }
  else { const e = mx ? Math.floor(Math.log10(mx)) : 0, k = mx >= 1000 || mx < .001 && mx ? 10 ** e : 1; if (k !== 1) h = `   1.0e${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")} *\n\n`; S = v.d.map(x => x === 0 ? "0".padStart(10) : isFinite(x) ? (x / k).toFixed(4).padStart(10) : sho(x).padStart(10)); }
  const R = []; for (let i = 0; i < v.r; i++) R.push(S.slice(i * v.c, (i + 1) * v.c).join("")); return h + R.join("\n");
}
const gfmt = (v, d) => { if (v === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); d = d || 1; let s = e < -5 + 1 || e >= d ? expo(v, d - 1).replace(/\.?0+e/, "e") : v.toFixed(Math.max(0, d - 1 - e)).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""); return s; };
function sprintf(f, args) {
  f = f.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\"); const A = []; args.forEach(a => isS(a) ? A.push(a) : A.push(...col(box(a))));
  const re = /%(%|([-+0 #]*)(\*|\d+)?(?:\.(\d+))?([dicufeEgGs]))/g, has = [...f.matchAll(re)].some(m => m[1] !== "%"); let out = "", k = 0;
  do {
    let stop = false, last = 0; re.lastIndex = 0; let m; while ((m = re.exec(f))) {
      out += f.slice(last, m.index); last = re.lastIndex; if (m[1] === "%") { out += "%"; continue; } if (k >= A.length && args.length) { stop = true; break; } if (k >= A.length) { continue; }
      const v = A[k++], fl = m[2] || "", w = +(m[3] || 0), d = m[4] === undefined ? undefined : +m[4]; let c = m[5], s;
      if (isS(v)) s = c === "s" || c === "c" ? v : [...v].map(x => x.charCodeAt(0)).join(""); else { if ("diu".includes(c) && !Number.isInteger(v)) c = "e"; s = !isFinite(v) ? sho(v) : c === "f" ? v.toFixed(d ?? 6) : c === "e" || c === "E" ? expo(v, d ?? 6) : c === "g" || c === "G" ? gfmt(v, d ?? 6) : c === "s" ? sho(v).trim() : String(v); if (fl.includes("+") && v >= 0) s = "+" + s; }
      out += fl.includes("-") ? s.padEnd(w) : fl.includes("0") ? s.padStart(w, "0") : s.padStart(w);
    }
    if (stop) break; out += f.slice(last);
  } while (has && k < A.length); return out;
}

/* ---------- maths ---------- */
const bop = { "+": (a, b) => a + b, "-": (a, b) => a - b, ".*": (a, b) => a * b, "./": (a, b) => a / b, ".\\": (a, b) => b / a, ".^": (a, b) => a ** b, "==": (a, b) => +(a === b), "~=": (a, b) => +(a !== b), "!=": (a, b) => +(a !== b), "<": (a, b) => +(a < b), ">": (a, b) => +(a > b), "<=": (a, b) => +(a <= b), ">=": (a, b) => +(a >= b), "&": (a, b) => +(!!a && !!b), "|": (a, b) => +(!!a || !!b) };
const LOG = new Set(["==", "~=", "!=", "<", ">", "<=", ">=", "&", "|"]);
function el2(o, a, b) {
  const f = bop[o]; if (typeof a === "number" && typeof b === "number") return f(a, b); const A = box(a), B = box(b), r = A.r === B.r ? A.r : A.r === 1 ? B.r : B.r === 1 ? A.r : -1, c = A.c === B.c ? A.c : A.c === 1 ? B.c : B.c === 1 ? A.c : -1;
  if (r < 0 || c < 0) bad(`أبعاد المصفوفتين غير متوافقة: ${A.r}×${A.c} مع ${B.r}×${B.c}`); const O = mk(r, c); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) O.d[i * c + j] = f(A.d[(A.r === 1 ? 0 : i) * A.c + (A.c === 1 ? 0 : j)], B.d[(B.r === 1 ? 0 : i) * B.c + (B.c === 1 ? 0 : j)]); if (LOG.has(o)) O.b = 1; return O;
}
function mulM(a, b) { if (typeof a === "number" || typeof b === "number") return el2(".*", a, b); const A = box(a), B = box(b); if (A.d.length === 1 || B.d.length === 1) return un(el2(".*", A, B)); if (A.c !== B.r) bad(`ضرب المصفوفات بـ * يحتاج أعمدة الأولى = صفوف الثانية (${A.r}×${A.c} مع ${B.r}×${B.c}). للضرب عنصرًا بعنصر استعمل .*`); const O = mk(A.r, B.c); for (let i = 0; i < A.r; i++) for (let j = 0; j < B.c; j++) { let s = 0; for (let k = 0; k < A.c; k++) s += A.d[i * A.c + k] * B.d[k * B.c + j]; O.d[i * B.c + j] = s; } return un(O); }
function solve(a, b) { let A = box(a), B = box(b); if (A.d.length === 1) return el2("./", B, A.d[0]); if (A.r !== B.r) bad(`في A\\b عدد الصفوف يجب أن يتساوى (${A.r} و ${B.r})`); if (A.r !== A.c) { const t = T(A); return solve(mulM(t, A), mulM(t, B)); } const n = A.r, M = []; for (let i = 0; i < n; i++) M.push([...A.d.slice(i * n, i * n + n), ...B.d.slice(i * B.c, (i + 1) * B.c)]); for (let k = 0; k < n; k++) { let q = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[q][k])) q = i;[M[k], M[q]] = [M[q], M[k]]; if (Math.abs(M[k][k]) < 1e-300) return mk(n, B.c, new Array(n * B.c).fill(Infinity)); for (let i = k + 1; i < n; i++) { const m = M[i][k] / M[k][k]; if (m) for (let j = k; j < M[k].length; j++) M[i][j] -= m * M[k][j]; } } const X = mk(n, B.c); for (let c = 0; c < B.c; c++) for (let i = n - 1; i >= 0; i--) { let s = M[i][n + c]; for (let j = i + 1; j < n; j++) s -= M[i][j] * X.d[j * B.c + c]; X.d[i * B.c + c] = s / M[i][i]; } return un(X); }
const det = a => { const A = box(a), n = A.r; if (n !== A.c) bad("det يحتاج مصفوفة مربعة"); const M = []; for (let i = 0; i < n; i++) M.push(A.d.slice(i * n, i * n + n)); let D = 1; for (let k = 0; k < n; k++) { let q = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[q][k])) q = i; if (q !== k) { [M[k], M[q]] = [M[q], M[k]]; D = -D; } if (!M[k][k]) return 0; D *= M[k][k]; for (let i = k + 1; i < n; i++) { const m = M[i][k] / M[k][k]; for (let j = k; j < n; j++) M[i][j] -= m * M[k][j]; } } return D; };
const eye = n => { const O = mk(n, n); for (let i = 0; i < n; i++) O.d[i * n + i] = 1; return O; };
const each = f => (a, ...r) => { if (a === undefined) bad("الدالة تحتاج قيمة بين القوسين"); if (typeof a === "number") return f(a); const m = box(a); return un(mk(m.r, m.c, m.d.map(f))); };
const red = f => (a, b, dim) => { const m = box(a); if (m.r === 1 || m.c === 1) return f(m.d); const o = []; if (dim === 2 || b === 2) { for (let i = 0; i < m.r; i++) o.push(f(m.d.slice(i * m.c, (i + 1) * m.c))); return mk(m.r, 1, o); } for (let j = 0; j < m.c; j++) { const c = []; for (let i = 0; i < m.r; i++) c.push(m.d[i * m.c + j]); o.push(f(c)); } return mk(1, m.c, o); };
const mm = (f, g) => (a, b, w) => { if (b !== undefined && !(isM(b) && !b.d.length)) { bop._t = f; const F = (x, y) => isNaN(x) ? y : isNaN(y) ? x : f(x, y); bop._m = F; return un(el2("_m", a, b)); } return red(d => d.reduce((x, y) => f(x, y)))(a); };
const dims = (a, b) => { if (a === undefined) return [1, 1]; if (b === undefined) { const m = box(a); return m.d.length > 1 ? [m.d[0], m.d[1]] : [m.d[0], m.d[0]]; } return [num(a), num(b)]; };
const fill = v => (a, b) => { const [r, c] = dims(a, b); return un(mk(r, c, new Array(Math.max(0, r * c)).fill(v))); };
const FN = {
  abs: each(Math.abs), exp: each(Math.exp), log: each(Math.log), log10: each(Math.log10), log2: each(Math.log2), sqrt: each(Math.sqrt), sin: each(Math.sin), cos: each(Math.cos), tan: each(Math.tan), asin: each(Math.asin), acos: each(Math.acos), atan: each(Math.atan), sinh: each(Math.sinh), cosh: each(Math.cosh), tanh: each(Math.tanh), round: (a, n) => n === undefined ? each(x => Math.sign(x) * Math.round(Math.abs(x)))(a) : each(x => +(Math.round(x * 10 ** n) / 10 ** n))(a), floor: each(Math.floor), ceil: each(Math.ceil), fix: each(Math.trunc), sign: each(Math.sign), isnan: each(x => +isNaN(x)),
  factorial: each(n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }), deg2rad: each(x => x * Math.PI / 180), rad2deg: each(x => x * 180 / Math.PI), sind: each(x => Math.sin(x * Math.PI / 180)), cosd: each(x => Math.cos(x * Math.PI / 180)),
  mod: (a, b) => { bop._d = (x, y) => y === 0 ? x : x - Math.floor(x / y) * y; return un(el2("_d", a, b)); }, rem: (a, b) => { bop._r = (x, y) => x - Math.trunc(x / y) * y; return un(el2("_r", a, b)); },
  zeros: fill(0), ones: fill(1), eye: a => un(eye(num(a))), length: a => { const m = box(a); return m.d.length ? Math.max(m.r, m.c) : 0; }, numel: a => box(a).d.length, size: (a, k) => { const m = box(a); return k === undefined ? mk(1, 2, [m.r, m.c]) : k === 1 ? m.r : m.c; }, isempty: a => +(box(a).d.length === 0),
  sum: red(d => d.reduce((a, b) => a + b, 0)), prod: red(d => d.reduce((a, b) => a * b, 1)), mean: red(d => d.reduce((a, b) => a + b, 0) / d.length), any: red(d => +d.some(Boolean)), all: red(d => +d.every(Boolean)), max: mm(Math.max), min: mm(Math.min), norm: a => Math.sqrt(box(a).d.reduce((s, x) => s + x * x, 0)),
  cumsum: a => { const m = box(a); let s = 0; return mk(m.r, m.c, m.d.map(x => (s += x))); }, transpose: T, det, inv: a => { const m = box(a); if (m.r !== m.c) bad("inv يحتاج مصفوفة مربعة"); return solve(m, eye(m.r)); }, trace: a => { const m = box(a); let s = 0; for (let i = 0; i < Math.min(m.r, m.c); i++) s += m.d[i * m.c + i]; return s; },
  flipud: a => { const m = box(a), R = []; for (let i = m.r - 1; i >= 0; i--) R.push(...m.d.slice(i * m.c, (i + 1) * m.c)); return mk(m.r, m.c, R); }, fliplr: a => T(FN.flipud(T(a))), diag: a => { const m = box(a); if (m.r === 1 || m.c === 1) { const n = m.d.length, O = mk(n, n); m.d.forEach((x, i) => (O.d[i * n + i] = x)); return O; } const n = Math.min(m.r, m.c); return mk(n, 1, Array.from({ length: n }, (_, i) => m.d[i * m.c + i])); },
  linspace: (a, b, n = 100) => { a = num(a); b = num(b); n = num(n); return mk(1, n, Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1))); }, trapz: (x, y) => { const Y = box(y ?? x).d, X = y === undefined ? Y.map((_, i) => i) : box(x).d; let s = 0; for (let i = 1; i < Y.length; i++) s += (X[i] - X[i - 1]) * (Y[i] + Y[i - 1]) / 2; return s; },
  polyfit: (x, y, n) => { const X = box(x).d, Y = box(y).d; n = num(n); const A = mk(X.length, n + 1); X.forEach((v, i) => { for (let j = 0; j <= n; j++) A.d[i * (n + 1) + j] = v ** (n - j); }); return T(solve(A, mk(Y.length, 1, [...Y]))); }, polyval: (c, x) => { const C = box(c).d; return each(v => C.reduce((s, k) => s * v + k, 0))(x); },
  num2str: (a, f) => isS(f) ? sprintf(f, [a]) : isS(a) ? a : typeof a === "number" ? gfmt(a, Number.isInteger(a) ? 12 : 5) : show(a).trim(), strcmp: (a, b) => +(a === b), sprintf: (f, ...a) => sprintf(f, a), pi: () => Math.PI, Inf: () => Infinity, inf: () => Infinity, NaN: () => NaN, eps: () => 2.220446049250313e-16, e: undefined, true: () => 1, false: () => 0, tic: () => 0, toc: () => 0
};
delete FN.e; delete FN.undefined;

/* ---------- run ---------- */
const PLOT = new Set(["plot", "xlabel", "ylabel", "title", "legend", "yline", "xline", "figure", "subplot", "set", "xlim", "ylim", "drawnow", "axis", "grid", "hold", "semilogy", "loglog"]);
export function run(src, max = 2.5e6) {
  let V = Object.create(null), out = "", n = 0, line = 0, fig = null; const ends = []; let AST;
  const put = s => { out += s; if (out.length > 60000) bad("الإخراج طويل جدًا. هل الحلقة لا تتوقف؟"); };
  const tick = () => { if (++n > max) bad("الحلقة لم تتوقف. راجع شرط while، وتأكد أن قيمة الخطأ تتغير داخلها"); };
  const truth = v => { const m = box(v); return m.d.length > 0 && m.d.every(x => x !== 0); };
  const idxs = (a, N) => { if (a === ":") return Array.from({ length: N }, (_, i) => i); const m = box(a); if (m.b) { const o = []; col(m).forEach((x, i) => x && o.push(i)); return o; } return col(m).map(x => { if (x === 0) bad("الترقيم في MATLAB يبدأ من 1 وليس 0"); if (!Number.isInteger(x) || x < 0) bad(`رقم الموقع يجب أن يكون عددًا صحيحًا موجبًا، والقيمة هنا ${sho(x)}`); return x - 1; }); };
  function index(v, A, nm) {
    if (isS(v)) v = box(v); const m = box(v);
    if (A.length === 1) { const a = A[0], C = m.r === 1 ? m.d : col(m), I = idxs(a, C.length); I.forEach(i => { if (i >= C.length) bad(`طلبت العنصر ${i + 1} من ${nm || "المتغير"}، وفيه ${C.length} فقط`); }); const D = I.map(i => C[i]); if (D.length === 1) return D[0]; if (a === ":") return mk(D.length, 1, D); const q = box(a); return (m.r === 1 || m.c === 1) && (q.r === 1 || q.c === 1) ? m.r === 1 ? mk(1, D.length, D) : mk(D.length, 1, D) : T(mk(q.c, q.r, D)); }
    const I = idxs(A[0], m.r), J = idxs(A[1], m.c), O = mk(I.length, J.length); I.forEach((i, a) => { if (i >= m.r) bad(`طلبت الصف ${i + 1} من ${nm || "المصفوفة"}، وفيها ${m.r} فقط`); J.forEach((j, b) => { if (j >= m.c) bad(`طلبت العمود ${j + 1} من ${nm || "المصفوفة"}، وفيها ${m.c} فقط`); O.d[a * J.length + b] = m.d[i * m.c + j]; }); }); return un(O);
  }
  function put2(nm, A, v) {
    let m = V[nm] === undefined ? mk(0, 0) : box(V[nm]); m = mk(m.r, m.c, [...m.d]); const grow = (r, c) => { if (r <= m.r && c <= m.c) return; const R = Math.max(r, m.r), C = Math.max(c, m.c), O = mk(R, C); for (let i = 0; i < m.r; i++) for (let j = 0; j < m.c; j++) O.d[i * C + j] = m.d[i * m.c + j]; m = O; }; const B = box(v);
    if (A.length === 1) { const I = idxs(A[0], m.d.length), top = Math.max(...I) + 1; if (top > m.d.length) { if (m.r > 1 && m.c > 1) bad("الموقع خارج حدود المصفوفة"); m.c === 1 && m.r > 1 ? grow(top, 1) : grow(1, top); } if (B.d.length !== 1 && B.d.length !== I.length) bad(`تضع ${B.d.length} قيم في ${I.length} مواقع`); const C = col(B); I.forEach((i, k) => { const r = i % m.r, c = Math.floor(i / m.r); m.d[r * m.c + c] = C[C.length === 1 ? 0 : k]; }); }
    else { const R = A[0] === ":" && !m.r ? B.r : m.r, C = A[1] === ":" && !m.c ? B.c : m.c, I = idxs(A[0], R), J = idxs(A[1], C); grow(Math.max(...I) + 1, Math.max(...J) + 1); if (B.d.length !== 1 && B.d.length !== I.length * J.length) bad(`الأبعاد غير متطابقة: الموقع ${I.length}×${J.length} والقيمة ${B.r}×${B.c}`); const f = B.d.length === 1, D = B.r === I.length ? B.d : T(B).d; I.forEach((i, a) => J.forEach((j, b) => (m.d[i * m.c + j] = D[f ? 0 : a * J.length + b]))); }
    V[nm] = un(m);
  }
  function call(f, args, nout = 1) {
    if (isF(f)) { if (args.length > f.P.length) bad(`الدالة تأخذ ${f.P.length} قيم، وأنت أعطيتها ${args.length}`); const s = V; V = Object.assign(Object.create(null), f.env); f.P.forEach((p, i) => (V[p] = args[i])); try { return ev(f.b); } finally { V = s; } }
    const u = AST.fns[f]; if (u) { const s = V; V = Object.create(null); u.P.forEach((p, i) => (V[p] = args[i])); try { exec(u.B); const r = u.outs.map(o => V[o]); return nout > 1 ? r : r[0]; } finally { V = s; } }
    if (f === "disp") { const a = args[0]; put((isS(a) ? a : show(a)) + "\n"); return; } if (f === "fprintf") { if (args[0] === 1) args = args.slice(1); put(isS(args[0]) ? sprintf(args[0], args.slice(1)) : sprintf("%g\n", args)); return; } if (f === "error") bad("توقف البرنامج بالأمر error: " + sprintf(String(args[0]), args.slice(1)));
    if (f === "max" || f === "min") if (nout > 1) { const d = box(args[0]).d, v = FN[f](args[0]); return [v, d.indexOf(v) + 1]; }
    if (f === "size" && nout > 1) { const m = box(args[0]); return [m.r, m.c]; }
    if (f === "feval") return call(args[0], args.slice(1));
    if (f === "integral" || f === "quad") { const [g, a, b] = args, N = 2000, h = (b - a) / N; let s = num(call(g, [a])) + num(call(g, [b])); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * num(call(g, [a + i * h])); return s * h / 3; }
    if (f === "fzero") { let x = num(args[1]), h = 1e-6; for (let i = 0; i < 100; i++) { const y = num(call(args[0], [x])), d = (num(call(args[0], [x + h])) - y) / h; const q = x - y / d; if (Math.abs(q - x) < 1e-13) break; x = q; } return x; }
    if (PLOT.has(f)) { fig ??= { L: [], y: [] }; if (f === "plot" || f === "semilogy" || f === "loglog") { let i = 0; while (i < args.length) { if (isS(args[i])) { i++; if (i < args.length && !isS(args[i])) i++; continue; } let x = box(args[i]), y; if (i + 1 < args.length && !isS(args[i + 1])) { y = box(args[i + 1]); i += 2; } else { y = x; x = mk(1, y.d.length, y.d.map((_, k) => k + 1)); i++; } if (x.d.length !== y.d.length) bad(`plot يحتاج متجهين بنفس الطول، وهنا ${x.d.length} و ${y.d.length}`); fig.L.push({ x: x.d, y: y.d, s: isS(args[i]) ? args[i] : "-" }); } } else if (f === "yline") fig.y.push(num(args[0])); else if (["xlabel", "ylabel", "title"].includes(f)) fig[f] = args[0]; return; }
    const g = FN[f]; if (!g) bad(`الاسم ${f} غير معرّف. تأكد من الإملاء، أو عرّفه قبل هذا السطر`); return g(...args);
  }
  const args = A => A.map(a => a.k === "all" ? ":" : ev(a));
  function ev(e, nout = 1) {
    switch (e.k) {
      case "num": return e.v; case "str": return e.v; case "par": return ev(e.a);
      case "id": if (V[e.v] !== undefined) return V[e.v]; return call(e.v, [], nout);
      case "end": if (!ends.length) bad("end هنا يجب أن تكون داخل قوس متغير"); { const [m, k, c] = ends[ends.length - 1]; return c === 1 ? m.d.length : k ? m.c : m.r; }
      case "neg": { const a = ev(e.a); return typeof a === "number" ? -a : un(el2("-", 0, a)); } case "not": { const a = ev(e.a); return typeof a === "number" ? +!a : Object.assign(el2("==", a, 0), { b: 1 }); } case "tr": return un(T(ev(e.a)));
      case "bin": {
        if (e.o === "&&") return +(truth(ev(e.a)) && truth(ev(e.b))); if (e.o === "||") return +(truth(ev(e.a)) || truth(ev(e.b))); const a = ev(e.a), b = ev(e.b); if (a === undefined || b === undefined) bad("أحد طرفي العملية بلا قيمة"); if (isF(a) || isF(b)) bad("هذه دالة. اكتب قيمة بين قوسين، مثل f(x)");
        if (e.o === "*") return mulM(a, b); if (e.o === "/") return typeof a === "number" && typeof b === "number" ? a / b : box(b).d.length === 1 ? un(el2("./", a, b)) : box(a).d.length === 1 ? bad("القسمة على متجه تحتاج ./ بالنقطة") : un(T(solve(T(b), T(a)))); if (e.o === "\\") return solve(a, b);
        if (e.o === "^") { if (typeof a === "number" && typeof b === "number") return a ** b; const m = box(a), q = box(b); if (m.r !== m.c || q.d.length !== 1) bad("الأس ^ لمتجه يحتاج نقطة: اكتب .^"); let r = eye(m.r); for (let i = 0; i < q.d[0]; i++) r = mulM(r, m); return un(r); }
        const r = el2(e.o, a, b); return isM(r) && r.d.length === 1 ? r.d[0] : r;
      }
      case "rng": { const a = num(ev(e.a)), b = num(ev(e.b)), s = e.s ? num(ev(e.s)) : 1, N = s ? Math.floor((b - a) / s + 1e-10) + 1 : 0; return N === 1 ? a : mk(N > 0 ? 1 : 1, Math.max(0, N), Array.from({ length: Math.max(0, N) }, (_, i) => a + i * s)); }
      case "mat": { const R = e.R.map(r => { const C = r.map(x => ev(x)); if (C.length && C.every(isS)) return C.join(""); const B = C.map(box).filter(m => m.d.length); if (!B.length) return mk(0, 0); const h = B[0].r; B.forEach(m => m.r === h || bad("داخل [ ] عدد الصفوف غير متساوٍ")); const O = []; for (let i = 0; i < h; i++) B.forEach(m => O.push(...m.d.slice(i * m.c, (i + 1) * m.c))); return mk(h, O.length / h, O); }); if (R.length === 1 && isS(R[0])) return R[0]; const B = R.map(box).filter(m => m.d.length); if (!B.length) return mk(0, 0); const c = B[0].c; B.forEach(m => m.c === c || bad(`صفوف المصفوفة غير متساوية الطول: ${c} و ${m.c}`)); return un(mk(B.reduce((s, m) => s + m.r, 0), c, B.flatMap(m => m.d))); }
      case "fn": { const env = Object.assign(Object.create(null), V); return { F: 1, P: e.P, b: e.b, env }; } case "ref": return V[e.v] || { F: 1, P: ["x"], b: { k: "call", f: { k: "id", v: e.v }, A: [{ k: "id", v: "x" }] }, env: {} };
      case "call": {
        const nm = e.f.k === "id" ? e.f.v : null, v = nm ? V[nm] : ev(e.f); if (nm && v === undefined) return call(nm, args(e.A), nout); if (isF(v)) return call(v, args(e.A), nout);
        const m = isS(v) ? box(v) : box(v), A = e.A.map((a, k) => { if (a.k === "all") return ":"; ends.push([m, k, e.A.length]); try { return ev(a); } finally { ends.pop(); } }); return A.length ? index(v, A, nm) : v;
      }
    }
  }
  const echo = (nm, v) => { if (isS(v) || typeof v === "number") put(`${nm} =\n\n${show(v)}\n\n`); else put(`${nm} =\n\n${show(v)}\n\n`); };
  function exec(B) {
    for (const s of B) {
      line = s.line || line; tick();
      switch (s.k) {
        case "nop": break; case "break": return "b"; case "continue": return "c"; case "return": return "r";
        case "ex": { const v = ev(s.e, 0); if (v !== undefined) { const nm = s.e.k === "id" && V[s.e.v] !== undefined ? s.e.v : "ans"; if (nm === "ans") V.ans = v; if (!s.q) echo(nm, v); } break; }
        case "set": {
          const v = ev(s.e, s.L.length); const vs = s.L.length > 1 ? (Array.isArray(v) ? v : bad("هذه الدالة تعطي قيمة واحدة فقط")) : [v]; if (vs[0] === undefined) bad("الطرف الأيمن لا يعطي قيمة");
          s.L.forEach((l, i) => { if (!l) return; line = s.line; if (l.k === "id") V[l.v] = vs[i]; else { const m = V[l.f.v] === undefined ? mk(0, 0) : box(V[l.f.v]), A = l.A.map((a, k) => { if (a.k === "all") return ":"; ends.push([m, k, l.A.length]); try { return ev(a); } finally { ends.pop(); } }); put2(l.f.v, A, vs[i]); } if (!s.q) echo(l.k === "id" ? l.v : l.f.v, V[l.k === "id" ? l.v : l.f.v]); }); break;
        }
        case "for": { const r = box(ev(s.e)); for (let j = 0; j < r.c && r.r; j++) { tick(); V[s.v] = r.r === 1 ? r.d[j] : index(r, [":", j + 1]); const q = exec(s.B); if (q === "b") break; if (q === "r") return q; } break; }
        case "while": for (; ;) { line = s.line; tick(); if (!truth(ev(s.e))) break; const q = exec(s.B); if (q === "b") break; if (q === "r") return q; } break;
        case "if": for (const [c, b] of s.C) if (!c || truth(ev(c))) { const q = exec(b); if (q) return q; break; } break;
      }
    }
  }
  try { AST = parse(src); exec(AST.B); return { out, vars: V, fig, err: null }; } catch (e) { if (e instanceof MErr) return { out, vars: V, fig, err: { msg: e.message, line: e.line || line } }; if (e instanceof RangeError) return { out, vars: V, fig, err: { msg: "الدالة تستدعي نفسها بلا توقف", line } }; throw e; }
}
/* does any number in the output or the workspace equal v? used to mark written code */
export function found(r, v, tol = 1e-4) { const ok = x => Math.abs(x - v) <= tol * Math.max(1e-12, Math.abs(v)); if ((r.out.match(/-?\d+\.?\d*(?:e[+-]?\d+)?/gi) || []).some(s => { const d = (s.split(".")[1] || "").replace(/e.*/i, "").length; return ok(+s) || (d >= 3 && Math.abs(+s - v) <= .6 * 10 ** -d * (/e/i.test(s) ? 10 ** +s.split(/e/i)[1] : 1)); })) return true; return Object.values(r.vars).some(x => (typeof x === "number" ? [x] : x && x.M ? x.d : []).some(ok)); }
