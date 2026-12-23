/* MECH + — mechanics drawings: boxes, forces, ramps, pulleys, vector plots */
import { C, M, text, line, arrow, svg } from "./draw.js";
export const D = Math.PI / 180;
export const fig = (w, h, s, k = 1.2) => svg(w, h, s).replace('class="fig "', `class="fig" style="max-width:${Math.round(w * k)}px"`);
const mix = c => `color-mix(in srgb,${c} 20%,var(--card))`;
/* box: (x,y) = middle of the bottom side; rot in degrees (math, ccw) */
export const box = (x, y, w, h, t = "", c = C.x, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${-rot})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4" fill="${mix(c)}" stroke="${c}" stroke-width="2"/>${t ? text(0, -h / 2 + 5, t, { s: 14, w: 700 }) : ""}</g>`;
export const ground = (a, b, y) => { let s = line(a, y, b, y, C.ink, 2.6); for (let x = a + 6; x < b; x += 12) s += line(x, y + 1, x - 6, y + 8, C.dim, 1.2); return s; };
export const wall = (x, y1, y2, side = -1) => { let s = line(x, y1, x, y2, C.ink, 2.6); for (let y = y1 + 6; y < y2; y += 12) s += line(x, y, x + 7 * side, y + 6, C.dim, 1.2); return s; };
export const ball = (x, y, r = 8, c = C.x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
/* arrow of length l from (x,y) at angle a°, label past the tip */
export const F = (x, y, a, l, t = "", c = C.a, o = {}) => { const cx = Math.cos(a * D), sy = -Math.sin(a * D), X = x + l * cx, Y = y + l * sy, g = o.g ?? 13; return arrow(x, y, X, Y, c, o.w || 3.2) + (t ? text(X + g * cx + (o.dx || 0), Y + g * sy + 5 + (o.dy || 0), t, { c, s: o.s || 15, w: 700, i: 1, a: o.anc || (cx > .5 ? "start" : cx < -.5 ? "end" : "middle") }) : ""); };
export const arc = (x, y, r, a1, a2, t = "", c = C.ink, o = {}) => { const p = a => [x + r * Math.cos(a * D), y - r * Math.sin(a * D)], [ax, ay] = p(a1), [bx, by] = p(a2), m = (a1 + a2) / 2, q = r + (o.g || 13); return `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 > a1 ? 0 : 1} ${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${c}" stroke-width="1.8"/>` + (t ? text(x + q * Math.cos(m * D) + (o.dx || 0), y - q * Math.sin(m * D) + 5 + (o.dy || 0), t, { s: o.s || 14, c }) : ""); };
export const dash = (x1, y1, x2, y2, c = C.dim, w = 1.6) => line(x1, y1, x2, y2, c, w, 'stroke-dasharray="5 5"');
export const dim = (x1, y1, x2, y2, t, o = {}) => arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, C.dim, 1.6) + arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, C.dim, 1.6) + text((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy ?? -7), t, { s: 13, a: o.a });
export const pulley = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--card)" stroke="${C.ink}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="2.6" fill="${C.ink}"/>`;
export const path = (d, c = C.x, w = 2.6, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
export const curveP = (f, t0, t1, c = C.x, x = "") => { let d = ""; for (let i = 0; i <= 40; i++) { const [a, b] = f(t0 + (t1 - t0) * i / 40); d += (i ? "L" : "M") + a.toFixed(1) + " " + b.toFixed(1); } return path(d, c, 2.6, x); };
export const poly2 = (p, fill = "var(--paper-2)", c = C.ink) => `<polygon points="${p.map(q => q.join(",")).join(" ")}" fill="${fill}" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`;
/* ramp rising to the right from (x,y); W = base length. at(k,n) = point at fraction k along slope, n px above it */
export const ramp = (x, y, W, th, o = {}) => { const H = W * Math.tan(th * D), up = [Math.cos(th * D), -Math.sin(th * D)], n = [-Math.sin(th * D), -Math.cos(th * D)], L = W / Math.cos(th * D); return { s: poly2([[x, y], [x + W, y], [x + W, (y - H).toFixed(1)]]) + (o.t === false ? "" : arc(x, y, 34, 0, th, o.t || th + "°", C.ink, { g: 17 })), H, L, at: (k, m = 0) => [x + up[0] * L * k + n[0] * m, y + up[1] * L * k + n[1] * m] }; };
/* free-body diagram: box or dot with arrows. list: {a:angle, l, t, c} */
export const fbd = (L, o = {}) => { const w = o.w || 260, h = o.h || 220, x = o.x || w / 2, y = o.y || h / 2; return fig(w, h, L.map(q => F(x, y, q.a, q.l || 66, q.t, q.c || C.a, q)).join("") + (o.dot ? ball(x, y, 6, C.ink) : `<g transform="translate(${x} ${y}) rotate(${-(o.rot || 0)})"><rect x="-17" y="-15" width="34" height="30" rx="4" fill="${mix(C.x)}" stroke="${C.x}" stroke-width="2"/></g>`) + (o.t ? text(x, h - 6, o.t, { s: 14 }) : ""), o.k || 1.15); };
/* vector plot in real coordinates. v: {to,from,t,c,dash,lx,ly} */
export const vecs = o => { const u = o.u || 26, [x0, x1] = o.x, [y0, y1] = o.y, m = 20, w = (x1 - x0) * u + 2 * m, h = (y1 - y0) * u + 2 * m, X = v => m + (v - x0) * u, Y = v => h - m - (v - y0) * u; let s = ""; const st = o.st || 1;
  if (o.grid !== 0) { for (let i = Math.ceil(x0 / st) * st; i <= x1; i += st) s += line(X(i), Y(y0), X(i), Y(y1), C.grid, 1); for (let i = Math.ceil(y0 / st) * st; i <= y1; i += st) s += line(X(x0), Y(i), X(x1), Y(i), C.grid, 1); }
  if (o.ax !== 0) s += arrow(X(x0), Y(0), X(x1) + 10, Y(0), C.dim, 1.6) + arrow(X(0), Y(y0), X(0), Y(y1) - 10, C.dim, 1.6) + text(X(x1) + 8, Y(0) + 16, o.xl || "x", { s: 13, i: 1, c: C.dim }) + text(X(0) + 12, Y(y1) - 2, o.yl || "y", { s: 13, i: 1, c: C.dim, a: "start" });
  s += o.v.map(q => { const f = q.from || [0, 0], c = q.c || C.x, a = [X(f[0]), Y(f[1])], b = [X(q.to[0]), Y(q.to[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, sd = q.sd || 1; return (q.dash ? dash(...a, ...b, c, 2.2) : arrow(...a, ...b, c, q.w || 3.2)) + (q.t ? text((a[0] + b[0]) / 2 + nx * 15 * sd + (q.lx || 0), (a[1] + b[1]) / 2 + ny * 15 * sd + 5 + (q.ly || 0), q.t, { c, s: 15, w: 700, i: 1 }) : ""); }).join("") + (o.more ? o.more(X, Y) : "");
  return fig(Math.round(w), Math.round(h), s, o.k || 1.2); };
/* answer-choice drawings side by side: [{l:"A", s: inner svg in a 100×90 cell}] */
export const cells = (L, cw = 104, ch = 92) => { const n = L.length, cols = M && n * cw > 370 ? (n > 4 ? 3 : 2) : n, rows = Math.ceil(n / cols); return fig(cw * cols, (ch + 26) * rows, L.map((q, i) => `<g transform="translate(${i % cols * cw} ${Math.floor(i / cols) * (ch + 26)})">${q.s}${text(cw / 2, ch + 14, q.l, { s: 15, w: 800 })}</g>`).join(""), 1.15); };
/* compass with one arrow, angle in degrees */
export const compass = a => dash(12, 46, 92, 46) + dash(52, 8, 52, 86) + text(52, 7, "N", { s: 11 }) + text(98, 50, "E", { s: 11 }) + text(6, 50, "W", { s: 11 }) + text(52, 94, "S", { s: 11 }) + F(52, 46, a, 34, "", C.a);
export { C, M, text, line, arrow, svg };
