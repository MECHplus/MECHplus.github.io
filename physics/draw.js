/* MECH + — SVG drawing helpers for figures and simulations */
export const C = { ink: "var(--ink)", dim: "var(--steel)", grid: "var(--line)", x: "var(--c-x)", v: "var(--c-v)", a: "var(--c-a)", gold: "var(--gold)", pos: "var(--c-v)", neg: "var(--c-a)" };
export const M = matchMedia("(max-width:620px)").matches;
const n1 = v => +v.toFixed(2);
export const nice = v => String(+(+v).toFixed(2)).replace("-", "−");
/* math label: "v_0 (m/s)" → italic v with a real subscript */
export const lab = s => String(s).replace(/([A-Za-zµΑ-ω]+)_([A-Za-z0-9]+)/g, '$1<tspan dy="4" font-size=".72em">$2</tspan><tspan dy="-4">\u200b</tspan>');
export const text = (x, y, s, o = {}) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || "middle"}" font-size="${o.s || 14}" font-weight="${o.w || 600}" fill="${o.c || C.ink}"${o.i ? ' font-style="italic"' : ""}>${lab(s)}</text>`;
export const line = (x1, y1, x2, y2, c = C.ink, w = 2, extra = "") => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
export const arrow = (x1, y1, x2, y2, c = C.ink, w = 3) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return "";
  const h = Math.min(11, L * .7), ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * h, by = y2 - uy * h;
  return line(x1, y1, bx, by, c, w, 'stroke-linecap="round"') + `<path d="M${n1(x2)} ${n1(y2)}L${n1(bx - uy * h * .55)} ${n1(by + ux * h * .55)}L${n1(bx + uy * h * .55)} ${n1(by - ux * h * .55)}Z" fill="${c}"/>`;
};
export const svg = (w, h, inner, cls = "") => `<svg class="fig ${cls}" viewBox="0 0 ${w} ${h}" direction="ltr" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

/* axes: returns {X,Y,body}. o: w,h,x:[min,max],y:[min,max],xt,yt (tick arrays),xl,yl,grid */
export function axes(o) {
  const w = M ? Math.min(o.w || 460, 370) : o.w || 460, h = o.h || 270, m = { l: 48, r: 24 + (o.xl ? 6 + o.xl.length * 7 : 0), t: 26, b: 34 }, [x0, x1] = o.x, [y0, y1] = o.y, ox = o.ox || 0, oy = o.oy || 0;
  const X = v => ox + m.l + (v - x0) / (x1 - x0) * (w - m.l - m.r), Y = v => oy + h - m.b - (v - y0) / (y1 - y0) * (h - m.t - m.b);
  let s = "";
  const zy = Math.max(y0, Math.min(y1, 0));
  (o.xt || []).forEach(t => { if (o.grid !== false) s += line(X(t), Y(y0), X(t), Y(y1), C.grid, 1); });
  (o.yt || []).forEach(t => { if (o.grid !== false) s += line(X(x0), Y(t), X(x1), Y(t), C.grid, 1); });
  s += arrow(X(x0), Y(zy), X(x1) + 14, Y(zy), C.ink, 1.8) + arrow(X(x0), Y(y0), X(x0), Y(y1) - 14, C.ink, 1.8);
  (o.xt || []).forEach(t => { if (t !== x0 || y0 === zy) s += text(X(t), (o.xtb ? Y(y0) : Y(zy)) + 17, nice(t), { s: 12, w: 500, c: C.dim }); });
  (o.yt || []).forEach(t => { if (!(t === 0 && y0 === 0)) s += text(X(x0) - 8, Y(t) + 4, nice(t), { s: 12, w: 500, a: "end", c: C.dim }); });
  if (o.yl) s += text(X(x0) + 10, oy + 14, o.yl, { a: "start", s: 13, c: o.yc || C.ink });
  if (o.xl) s += text(X(x1) + 20, Y(zy) + 5, o.xl, { a: "start", s: 13 });
  return { X, Y, body: s, w, h };
}
export const poly = (A, pts, c = C.x, w = 3) => `<polyline points="${pts.map(p => n1(A.X(p[0])) + "," + n1(A.Y(p[1]))).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const curve = (A, f, a, b, c, w = 3, n = 90) => poly(A, Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [t, f(t)]; }), c, w);
export const area = (A, pts, c) => `<polygon points="${pts.map(p => n1(A.X(p[0])) + "," + n1(A.Y(p[1]))).join(" ")}" fill="${c}" opacity=".22"/>`;
export const dot = (A, x, y, c = C.gold, r = 6) => `<circle cx="${n1(A.X(x))}" cy="${n1(A.Y(y))}" r="${r}" fill="${c}" stroke="var(--card)" stroke-width="2"/>`;
/* complete graph from points */
export function graph(o) { const A = axes(o); return svg(A.w, A.h, A.body + (o.pts ? poly(A, o.pts, o.c || C.v) : "") + (o.f ? curve(A, o.f, o.x[0], o.x[1], o.c || C.v) : "") + (o.more ? o.more(A) : "")); }
/* small unlabeled answer-choice graphs: [{l:'A', p:[[x,y]..] (0..1 , -1..1), base:0|1}] */
export function minis(list, yl = "v", xl = "t") {
  const cw = 150, ch = 128, n = list.length, cols = M && n > 3 ? (n > 4 ? 3 : 2) : n, rows = Math.ceil(n / cols);
  return `<div class="minis" style="max-width:${cw * cols * (n > 4 && !M ? .9 : 1)}px">` + svg(cw * cols, (ch + 28) * rows, list.map((g, i) => {
    const ox = i % cols * cw + 28, oy = Math.floor(i / cols) * (ch + 28), top = oy + 16, H = 96, W = 96, neg = g.neg, y0 = neg ? top + H / 2 : top + H;
    const P = g.p.map(([x, y]) => `${n1(ox + x * W)},${n1(y0 - y * (neg ? H / 2 : H))}`).join(" ");
    return arrow(ox, top + H + 4, ox, top - 10, C.ink, 1.6) + arrow(ox, y0, ox + W + 14, y0, C.ink, 1.6) + text(ox - 14, top + 2, yl, { s: 14, i: 1 }) + text(ox + W + 12, y0 + 16, xl, { s: 14, i: 1 }) +
      `<polyline points="${P}" fill="none" stroke="${C.v}" stroke-width="3" stroke-linejoin="round"/>` + text(ox + W / 2, oy + ch + 14, g.l, { s: 15, w: 800 });
  }).join(""), "wide") + "</div>";
}
export const bike = (x, y, dir = 1, c = C.x) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${dir} 1)" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="-15" cy="-10" r="9.5"/><circle cx="15" cy="-10" r="9.5"/><path d="M-15-10L-6-25H10L0-10ZM10-25L15-10M10-25L9-31H15M-6-25V-29"/><path d="M-6-31L2-46L11-32M-6-31L4-22L0-11" stroke="var(--ink)" stroke-width="3.4"/><circle cx="5" cy="-54" r="5.5" fill="var(--ink)" stroke="none"/></g>`;
/* number line track */
export const track = (X, y, a, b, step, unit = "m") => { let s = arrow(X(a) - 14, y, X(b) + 16, y, C.ink, 2); for (let v = a; v <= b + 1e-9; v += step) s += line(X(v), y - 5, X(v), y + 5, C.ink, 1.6) + text(X(v), y + 21, nice(v), { s: 12, w: 500, c: C.dim }); return s + text(X(b) + 16, y - 10, `x (${unit})`, { s: 12, a: "end" }); };
export const person = (x, y, dir = 1, c = C.ink, ph = 0) => { const k = Math.sin(ph) * 7; return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${dir} 1)" stroke="${c}" stroke-width="3.4" stroke-linecap="round" fill="none"><circle cx="0" cy="-43" r="6.5" fill="${c}" stroke="none"/><path d="M0-35V-17M0-17L${n1(k)} 0M0-17L${n1(-k)} 0M0-31L${n1(8 - k * .5)}-22M0-31L${n1(-7 + k * .5)}-21"/></g>`; };
export const car = (x, y, dir = 1, c = "var(--c-a)") => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${dir} 1)"><path d="M-27-7q0-7 7-8l7-9q2-3 6-3h10q4 0 6 3l6 9 8 2q4 1 4 6v3h-54z" fill="${c}"/><path d="M-10-16l5-7h5v7zM3-23h5l5 7H3z" fill="var(--card)" opacity=".85"/><circle cx="-15" cy="-4" r="5.5" fill="var(--ink)"/><circle cx="15" cy="-4" r="5.5" fill="var(--ink)"/><circle cx="-15" cy="-4" r="2" fill="var(--card)"/><circle cx="15" cy="-4" r="2" fill="var(--card)"/></g>`;
