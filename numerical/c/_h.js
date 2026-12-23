/* step builders and small renderers shared by all chapters */
export const R = String.raw;
/* say: explanation · ex: worked, opened step by step · num: student types the answers · mcq · sim · cal: calculator recipe · code: explained MATLAB · write: student writes the program · fill: missing lines · sum
   o.min = target minutes → shows the exam timer. o.fast = quicker calculator route, shown after solving */
export const say = (id, t, h, o = {}) => ({ id, k: "say", t, h, ...o });
export const sim = (id, t, s, h, o = {}) => ({ id, k: "sim", t, sim: s, h, ...o });
export const ex = (id, tag, q, sol, o = {}) => ({ id, k: "ex", tag, q, sol, ...o });
export const mcq = (id, tag, q, o, c, why, x = {}) => ({ id, k: "q", tag, q, o, c, why, ...x });
export const num = (id, tag, q, parts, sol, x = {}) => ({ id, k: "num", tag, q, parts: parts.map(([l, v, u, tol]) => ({ l, v, u: u || "", tol })), sol, ...x });
export const cal = (id, t, h, rows, o = {}) => ({ id, k: "cal", t, h, rows, ...o });
export const code = (id, t, h, lines, o = {}) => ({ id, k: "code", t, h, lines, ...o });
export const write = (id, tag, q, ref, checks, o = {}) => ({ id, k: "write", tag, q, ref, checks, ...o });
export const fill = (id, tag, q, src, o = {}) => ({ id, k: "fill", tag, q, src, ...o });
export const sum = (id, items) => ({ id, k: "sum", t: "خلاصة الدرس", items });
/* number → text: fixed decimals; tiny/huge → ×10ⁿ */
export const F = (v, d = 4) => { if (v == null) return "—"; if (v !== 0 && (Math.abs(v) < .5 * 10 ** -d || Math.abs(v) >= 1e7)) { const [a, b] = v.toExponential(2).split("e"); return `<bdi dir="ltr">${a}×10<sup>${+b}</sup></bdi>`; } return v.toFixed(d); };
export const N = (v, d = 4) => { if (v !== 0 && Math.abs(v) < .5 * 10 ** -d) { const [a, b] = v.toExponential(2).split("e"); return `${a}\\times10^{${+b}}`; } return String(+v.toFixed(d)); };
/* left-to-right data table. hi = rows to mark */
export const T = (h, rows, o = {}) => `<div class="tw" dir="ltr"><table class="cmp ltr${o.cls ? " " + o.cls : ""}${h.length < 5 && rows.some(r => r.some(c => String(c).length > 12)) ? " wr" : ""}"><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr${(o.hi || []).includes(i) ? ' class="hi"' : ""}>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
export const bT = (Rw, d = 4, o = {}) => T(["$i$", "$x_l$", "$x_u$", "$f(x_l)$", "$f(x_u)$", "$x_m$", "$f(x_m)$", "$\\varepsilon_a\\%$"], Rw.map(r => [r.i, F(r.a, d), F(r.b, d), F(r.fa, d), F(r.fb, d), F(r.m, d), F(r.fm, d), r.e == null ? "—" : F(r.e, 2)]), { hi: [Rw.length - 1], ...o });
export const nT = (Rw, d = 5) => T(["$i$", "$x_i$", "$f(x_i)$", "$f'(x_i)$", "$x_{i+1}$", "$\\varepsilon_a\\%$"], Rw.map(r => [r.i, F(r.x, d), F(r.F, d), F(r.D, d), F(r.y, d), F(r.e, 3)]), { hi: [Rw.length - 1] });
export const sT = (Rw, d = 5) => T(["$i$", "$x_{i-1}$", "$x_i$", "$f(x_{i-1})$", "$f(x_i)$", "$x_{i+1}$", "$\\varepsilon_a\\%$"], Rw.map(r => [r.i, F(r.a, d), F(r.b, d), F(r.A, d), F(r.B, d), F(r.y, d), F(r.e, 3)]), { hi: [Rw.length - 1] });
export const gT = (Rw, d = 4) => T(["$i$", "$x_1$", "$x_2$", "$x_3$", "max $\\varepsilon_a\\%$"], Rw.map(r => [r.i, ...r.x.map(v => F(v, d)), r.e ? F(Math.max(...r.e), 3) : "—"]), { hi: [Rw.length - 1] });
/* triangular table (Romberg, Richardson, divided differences) */
export const tri = (h, lab, Rw, d = 6) => T(h, Rw.map((r, i) => [lab[i], ...h.slice(1).map((_, j) => r[j] == null ? "" : F(r[j], d))]));
export const mat = (A, d = 4) => `\\begin{bmatrix}${A.map(r => (Array.isArray(r) ? r : [r]).map(v => typeof v === "string" ? v : N(v, d)).join("&")).join("\\\\")}\\end{bmatrix}`;
/* keycaps: key("MODE 7 =") */
export const key = s => `<span class="keys" dir="ltr">${s.split(" ").map(k => `<kbd class="${k === "SHIFT" ? "sh" : k === "ALPHA" ? "al" : k === "=" ? "eq" : ""}">${k.replace(/_/g, " ")}</kbd>`).join("")}</span>`;
export const scr = s => `<span class="lcd" dir="ltr">${s}</span>`;
export const li = a => `<ul class="pts">${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
