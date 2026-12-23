/* MECH + — simulations for chapters 7–15 */
import { SIMS, frame, clamp, f, SW } from "./sims.js";
import { C, M, D, box, ground, wall, ball, F, arc, dash, ramp, line, arrow, text, svg, poly2, path, pulley } from "./fig.js";
import { axes, curve, area, dot, poly } from "./draw.js";
const done = h => h.dispatchEvent(new CustomEvent("tex"));
const bars = (x, y, L, max, h = 90, w = 34) => L.map(([t, v, c], i) => { const q = clamp(v / max * h, -h, h), X = x + i * (w + 16); return `<rect x="${X}" y="${y - Math.max(q, 0)}" width="${w}" height="${Math.max(Math.abs(q), 1)}" fill="${c}"/>` + text(X + w / 2, y + 17, t, { s: 13, i: 1, w: 700, c }); }).join("") + line(x - 6, y, x + L.length * (w + 16) - 8, y, C.ink, 2);
export const spring = (x1, x2, y, n = 9, a = 8) => { let d = `M${x1} ${y}H${x1 + 8}`; const L = (x2 - x1 - 16) / n; for (let i = 0; i < n; i++) d += `L${(x1 + 8 + L * (i + .25)).toFixed(1)} ${y - a}L${(x1 + 8 + L * (i + .75)).toFixed(1)} ${y + a}`; return path(d + `L${(x2 - 8).toFixed(1)} ${y}H${x2}`, C.ink, 2); };

/* ch7 — work and the angle */
SIMS.work = host => {
  const S = frame(host), W = SW, H = 196; let p = 0;
  const draw = () => { const F0 = a.v, th = b.v, w = F0 * 5 * Math.cos(th * D), x = 80 + p * (W - 190), c = Math.abs(w) < 1 ? C.dim : w > 0 ? C.v : C.a;
    S.stage.innerHTML = svg(W, H, ground(10, W - 10, 152) + box(x, 151, 62, 46, "", C.x) + F(x, 128, th, 20 + F0 * 1.3, "F", c, { w: 4.5 }) + dash(x, 128, x + 70, 128) + (th > 6 ? arc(x, 128, 32, 0, th, "θ", C.ink, { s: 13 }) : "") + arrow(x + 40, 174, x + 100, 174, C.ink, 3) + text(x + 112, 179, "d", { i: 1, w: 800 }));
    S.reads([["المركبة على اتجاه الحركة", f(F0 * Math.cos(th * D)) + " N", c], ["المسافة", "5.0 m"], ["$W=Fd\\cos\\theta$", f(w) + " J", c]]);
    S.msg(Math.abs(th - 90) < 1 ? "<b>عمودية على الحركة:</b> الشغل صفر مهما كبرت القوة." : th < 90 ? "القوة تساعد الحركة: الشغل <b>موجب</b>، وتزيد الطاقة الحركية." : "القوة تعاكس الحركة: الشغل <b>سالب</b>، وتسحب من الطاقة الحركية."); done(host); };
  const a = S.slider("القوة", 5, 50, 1, 30, "N", () => draw()), b = S.slider("الزاوية $\\theta$", 0, 180, 1, 30, "°", () => draw());
  S.btn("حرّك الصندوق", () => S.run(e => { p = Math.min(e / 2.5, 1); draw(); return p < 1; }), "gold"); draw();
};
/* ch7 — area under F–x (FALL 26 problem 2) */
SIMS.fx = host => {
  const S = frame(host), W = SW, P = [[0, 0], [2, 40], [5, 40], [7, 0], [10, 0]], A = axes({ w: W, h: 250, x: [0, 10], y: [-15, 50], xt: [0, 2, 4, 6, 8, 10], yt: [0, 10, 20, 30, 40], xl: "x (m)", yl: "F (N)", yc: C.v, xtb: 1 });
  const g = x => x < 2 ? 20 * x : x < 5 ? 40 : x < 7 ? 140 - 20 * x : 0;
  const draw = () => { const X = s.v; let w = 0, q = [[0, 0]]; const N = 200; for (let i = 0; i <= N; i++) { const x = X * i / N; q.push([x, g(x)]); if (i) w += g(X * (i - .5) / N) * X / N; } q.push([X, 0]); const wf = -9.8 * X, K = 10 + w + wf;
    S.stage.innerHTML = svg(W, 330, A.body + area(A, q, "var(--c-v)") + area(A, [[0, 0], [0, -9.8], [X, -9.8], [X, 0]], "var(--c-a)") + poly(A, P, C.v) + line(A.X(0), A.Y(-9.8), A.X(10), A.Y(-9.8), C.a, 2.4) + text(A.X(9), A.Y(-9.8) - 6, "f_k", { c: C.a, i: 1, s: 13 }) + line(A.X(X), A.Y(-15), A.X(X), A.Y(50), C.gold, 2, 'stroke-dasharray="5 5"') + ground(20, W - 20, 312) + box(clamp(A.X(X), 40, W - 40), 311, 46, 32, "5 kg", C.x));
    S.reads([["$W_F$ (المساحة الخضراء)", f(w) + " J", C.v], ["$W_f$ (المساحة الحمراء)", f(wf) + " J", C.a], ["$K=K_i+W_{net}$", f(K) + " J"], ["$v$", f(Math.sqrt(2 * K / 5), 2) + " m/s", C.x]]);
    S.msg("كل متر يضيف مساحة خضراء ويأخذ مساحة حمراء. بعد 7 m لا توجد قوة، فيأخذ الاحتكاك وحده."); done(host); };
  const s = S.slider("الموضع $x$", 0, 10, .1, 4, "m", () => draw()); draw();
};
/* ch8 — track with energy bars */
SIMS.track = host => {
  const S = frame(host), W = SW, H = 290, bw = 176, L = W - bw - 10; let p = 0, dir = 1, lost = 0;
  const hy = q => { const x = q; return 10 * (.5 + .5 * Math.cos(Math.PI * x * 1.0)) * (1 - x) + 6.2 * Math.exp(-(((x - .74) / .13) ** 2)) * x + .2; };
  const draw = () => { const m = 2, g = 9.8, E0 = m * g * hy(0) + .5 * m * 16, y = hy(p), U = m * g * y, K = Math.max(E0 - lost - U, 0), X = q => 14 + q * (L - 20), Y = h => H - 34 - h * 18; let d = ""; for (let i = 0; i <= 60; i++) d += (i ? "L" : "M") + X(i / 60).toFixed(1) + " " + Y(hy(i / 60)).toFixed(1);
    S.stage.innerHTML = svg(W, H, path(d + `L${X(1)} ${H - 20}L${X(0)} ${H - 20}Z`, C.ink, 2.4, 'style="fill:var(--paper-2)"') + ball(X(p), Y(y) - 9, 9, C.x) + bars(W - bw + 6, H - 40, [["K", K, C.v], ["U", U, C.x], ["E", K + U, C.gold]], 230, 190));
    S.reads([["الارتفاع", f(y) + " m"], ["$K$", f(K, 0) + " J", C.v], ["$U$", f(U, 0) + " J", C.x], ["السرعة", f(Math.sqrt(K)) + " m/s"]]);
    S.msg(s.v > 0 ? "مع الاحتكاك ينقص العمود الذهبي: طاقة تتحول إلى حرارة." : "دون احتكاك: العمود الذهبي ثابت. ما ينقص من U يظهر في K بالضبط."); done(host); return Math.sqrt(K); };
  const s = S.slider("الاحتكاك", 0, 1, .1, 0, "", () => { S.stop(); p = 0; lost = 0; dir = 1; draw(); });
  S.btn("أطلق الكرة", () => { p = 0; lost = 0; dir = 1; let t = 0, n = 0; S.run(e => { const dt = Math.min(e - t, .04); t = e; const v = draw(); if (v < .35) { dir = -dir; if (++n > 6 || p > .97) return false; p += dir * .01; } p += dir * Math.max(v, .5) * dt * .055; lost += s.v * v * dt * 9; if (p >= 1) { p = 1; draw(); return false; } if (p < 0) { p = 0; dir = 1; } }); }, "gold"); draw();
};
/* ch8 — reading a U(x) graph (FALL 25 MCQ1) */
SIMS.ux = host => {
  const S = frame(host), W = SW, pts = [[0, 6], [.5, 2.6], [1, 0], [1.5, -1.6], [2, -2], [2.5, -1.5], [3, -.2], [3.5, .8], [4, 1], [4.5, .7], [5, -.1], [5.5, -.85], [6, -1.05], [6.5, -.7], [7, .2], [7.5, 1.6], [8, 2.6], [8.5, 3], [10, 3]];
  const U = x => { let i = pts.findIndex(q => q[0] > x) - 1; if (i < 0) i = pts.length - 2; const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, pts.length - 1)], t = (x - b[0]) / (c[0] - b[0]), m1 = (c[1] - a[1]) / (c[0] - a[0]) * (c[0] - b[0]), m2 = (d[1] - b[1]) / (d[0] - b[0]) * (c[0] - b[0]); return (2 * t ** 3 - 3 * t * t + 1) * b[1] + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * c[1] + (t ** 3 - t * t) * m2; };
  const A = axes({ w: W, h: 290, x: [0, 10], y: [-3, 7], xt: [0, 2, 4, 6, 8, 10], yt: [-2, 0, 2, 4, 6], xl: "x (m)", yl: "U (J)", yc: C.x, xtb: 1 });
  const draw = () => { const x = a.v, E = b.v, u = U(x), K = E - u, Fx = -(U(Math.min(x + .02, 9.99)) - U(Math.max(x - .02, 0))) / .04;
    S.stage.innerHTML = svg(W, 290, A.body + line(A.X(0), A.Y(E), A.X(10), A.Y(E), C.gold, 2.6) + text(A.X(9.4), A.Y(E) - 7, "E", { c: C.gold, i: 1, w: 800 }) + curve(A, U, 0, 9.99, C.x) + (K > 0 ? arrow(A.X(x), A.Y(u), A.X(x), A.Y(E), C.v, 4) : "") + dot(A, x, u, C.a, 7) + (Math.abs(Fx) > .12 && K > 0 ? F(A.X(x), A.Y(u) + 0, Fx > 0 ? 0 : 180, 22 + Math.min(Math.abs(Fx) * 9, 50), "F", C.a) : ""));
    S.reads([["$U$", f(u) + " J", C.x], ["$K=E-U$", K >= 0 ? f(K) + " J" : "—", C.v], ["$F=-\\frac{dU}{dx}$", f(Fx) + " N", C.a]]);
    S.msg(K < 0 ? "<b>منطقة ممنوعة:</b> U أكبر من E، فلا يصل الجسم إلى هنا." : Math.abs(Fx) < .12 ? "الميل صفر: القوة صفر. هذه نقطة <b>اتزان</b>." : Fx > 0 ? "الميل سالب، فالقوة نحو <b>اليمين</b>: دائمًا نحو المنحدر." : "الميل موجب، فالقوة نحو <b>اليسار</b>: دائمًا نحو المنحدر."); done(host); };
  const a = S.slider("الموضع $x$", 0, 9.9, .1, 1.2, "m", () => draw()), b = S.slider("الطاقة الكلية $E$", -1, 6, .5, 6, "J", () => draw()); draw();
};
/* ch9 — 1D collision */
SIMS.crash = host => {
  const S = frame(host), W = SW, H = 156; let t = -1.2;
  const calc = () => { const m1 = a.v, m2 = b.v, u1 = c.v, u2 = d.v, e = k.v, P = m1 * u1 + m2 * u2, v1 = (P + m2 * e * (u2 - u1)) / (m1 + m2), v2 = (P + m1 * e * (u1 - u2)) / (m1 + m2); return { m1, m2, u1, u2, e, P, v1, v2, Ki: .5 * m1 * u1 ** 2 + .5 * m2 * u2 ** 2, Kf: .5 * m1 * v1 ** 2 + .5 * m2 * v2 ** 2 }; };
  const draw = () => { const q = calc(), s1 = 28 + q.m1 * 4, s2 = 28 + q.m2 * 4, af = t > 0, V1 = af ? q.v1 : q.u1, V2 = af ? q.v2 : q.u2, K = M ? 13 : 20, x1 = W / 2 - s1 / 2 + V1 * t * K, x2 = W / 2 + s2 / 2 + V2 * t * K;
    S.stage.innerHTML = svg(W, H, ground(6, W - 6, 134) + box(x1, 133, s1, s1, "m_1", C.x) + box(x2, 133, s2, s2, "m_2", C.a) + (Math.abs(V1) > .1 ? F(x1, 133 - s1 - 14, V1 > 0 ? 0 : 180, Math.abs(V1) * 11 + 10, "", C.x) : "") + (Math.abs(V2) > .1 ? F(x2, 133 - s2 - 14, V2 > 0 ? 0 : 180, Math.abs(V2) * 11 + 10, "", C.a) : ""));
    S.reads([["$v_1$ بعد", f(q.v1, 2) + " m/s", C.x], ["$v_2$ بعد", f(q.v2, 2) + " m/s", C.a], ["الزخم قبل = بعد", f(q.P) + " kg·m/s"], ["الطاقة الحركية", f(q.Ki) + " → " + f(q.Kf) + " J", C.gold]]);
    S.msg(q.u1 <= q.u2 ? "السرعة الأولى أصغر، فلن يلتقيا. زِد $u_1$." : q.e === 1 ? "<b>مرن:</b> الزخم محفوظ، والطاقة الحركية محفوظة أيضًا." : q.e === 0 ? "<b>غير مرن تمامًا:</b> يلتصقان ويتحركان بسرعة واحدة. الزخم محفوظ، والطاقة الحركية نقصت." : "بين الحالتين: الزخم محفوظ دائمًا، وجزء من الطاقة الحركية ضاع."); done(host); };
  const z = () => { S.stop(); t = -1.2; draw(); }, a = S.slider("$m_1$", 1, 8, 1, 2, "kg", z), b = S.slider("$m_2$", 1, 8, 1, 4, "kg", z), c = S.slider("$u_1$", 0, 6, .5, 4, "m/s", z), d = S.slider("$u_2$", -4, 3, .5, 0, "m/s", z), k = S.slider("المرونة (1 مرن، 0 يلتصقان)", 0, 1, .5, 1, "", z);
  S.btn("صادم", () => { t = -1.2; S.run(e => { t = -1.2 + e; draw(); return t < 1.4; }); }, "gold"); draw();
};
/* ch9 — center of mass of two masses */
SIMS.com = host => {
  const S = frame(host), W = SW, H = 160;
  const draw = () => { const m1 = a.v, m2 = b.v, L = 6, xc = m2 * L / (m1 + m2), X = x => 50 + x / L * (W - 110);
    S.stage.innerHTML = svg(W, H, line(X(0), 80, X(L), 80, C.ink, 5) + ball(X(0), 80, 10 + m1 * 1.8, C.x) + ball(X(L), 80, 10 + m2 * 1.8, C.a) + `<path d="M${X(xc)} 88L${X(xc) - 13} 116H${X(xc) + 13}Z" fill="${C.gold}"/>` + text(X(xc), 136, "COM", { s: 13, w: 800 }) + text(X(0), 40, "x = 0", { s: 13 }) + text(X(L), 40, "x = 6 m", { s: 13 }));
    S.reads([["$x_{cm}=\\frac{m_1x_1+m_2x_2}{m_1+m_2}$", f(xc, 2) + " m", C.gold], ["بعده عن الأول", f(xc, 2) + " m", C.x], ["بعده عن الثاني", f(L - xc, 2) + " m", C.a]]);
    S.msg("مركز الكتلة أقرب إلى الكتلة <b>الأكبر</b> دائمًا، وهو نقطة الاتزان لو وضعت إصبعك تحت العصا."); done(host); };
  const a = S.slider("$m_1$", 1, 10, 1, 3, "kg", () => draw()), b = S.slider("$m_2$", 1, 10, 1, 6, "kg", () => draw()); draw();
};
/* ch10 — two points on a disk */
SIMS.disk = host => {
  const S = frame(host), W = SW, H = 280, cx = W / 2, cy = 140; let th = 20;
  const draw = () => { const w = a.v, rb = b.v, R = 2, k = 56, pt = (r, c, n) => { const x = cx + r * k * Math.cos(th * D), y = cy - r * k * Math.sin(th * D), v = w * r; return F(x, y, th + 90, 8 + v * 9, n === "A" ? "v_A" : "v_B", c) + ball(x, y, 7, c) + text(x - 16 * Math.cos(th * D), y + 16 * Math.sin(th * D) + 5, n, { c, w: 800, s: 13 }); };
    S.stage.innerHTML = svg(W, H, `<circle cx="${cx}" cy="${cy}" r="${R * k}" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.4"/>` + ball(cx, cy, 4, C.ink) + line(cx, cy, cx + R * k * Math.cos(th * D), cy - R * k * Math.sin(th * D), C.dim, 1.6) + pt(R, C.a, "A") + pt(rb, C.v, "B"));
    S.reads([["$\\omega$ للنقطتين", f(w) + " rad/s"], ["$v_A=\\omega R$", f(w * R) + " m/s", C.a], ["$v_B=\\omega r$", f(w * rb) + " m/s", C.v], ["$a_c$ عند A", f(w * w * R) + " m/s²", C.a]]);
    S.msg("النقطتان تدوران معًا، فلهما $\\omega$ نفسها. لكن الأبعد تقطع دائرة أكبر، فسرعتها الخطية أكبر."); done(host); };
  const a = S.slider("$\\omega$", .5, 4, .1, 1.5, "rad/s", () => draw()), b = S.slider("بعد B عن المركز", .3, 1.6, .1, 1, "m", () => draw()); let on = 0;
  const bt = S.btn("أدِر", () => { on = 1 - on; bt.textContent = on ? "أوقف" : "أدِر"; if (!on) return S.stop(); let p = 0; S.run(e => { th += (e - p) * a.v / D; p = e; draw(); }); }, "gold"); draw();
};
/* ch10 — torque on a wrench */
SIMS.torq = host => {
  const S = frame(host), W = SW, H = 230;
  const draw = () => { const r = a.v, F0 = b.v, ph = c.v, t = r * F0 * Math.sin(ph * D), k = (W - 130) / .5, x0 = 46, x = x0 + r * k;
    S.stage.innerHTML = svg(W, H, `<rect x="${x0}" y="112" width="${.5 * k}" height="16" rx="8" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2"/>` + `<circle cx="${x0}" cy="120" r="20" fill="var(--card)" stroke="var(--ink)" stroke-width="3"/>` + ball(x0, 120, 4, C.ink) + arrow(x0, 146, x, 146, C.x, 3) + text((x0 + x) / 2, 166, "r", { c: C.x, i: 1, w: 800 }) + F(x, 120, ph, 20 + F0 * .7, "F", C.a, { w: 4.4 }) + dash(x, 120, x + 60, 120) + (ph > 8 ? arc(x, 120, 26, 0, ph, "φ", C.ink, { s: 13 }) : ""));
    S.reads([["$\\tau=rF\\sin\\phi$", f(t) + " N·m", C.v], ["ذراع القوة $r\\sin\\phi$", f(r * Math.sin(ph * D), 2) + " m", C.x]]);
    S.msg(ph < 2 || ph > 178 ? "القوة تمر بالمحور: <b>العزم صفر</b> مهما كبرت." : Math.abs(ph - 90) < 2 ? "<b>أكبر عزم:</b> عندما تكون القوة عمودية على الذراع." : "نحتاج المركبة العمودية فقط. ابتعد عن المحور ليسهل الدوران."); done(host); };
  const a = S.slider("$r$", .05, .5, .01, .4, "m", () => draw()), b = S.slider("القوة", 10, 100, 5, 60, "N", () => draw()), c = S.slider("الزاوية $\\phi$", 0, 180, 1, 60, "°", () => draw()); draw();
};
/* ch11 — rolling race */
SIMS.race = host => {
  const S = frame(host), W = SW, H = 260, B = [["انزلاق دون احتكاك", 0, C.dim], ["كرة مصمتة", .4, C.v], ["قرص", .5, C.x], ["حلقة", 1, C.a]]; let t = 0;
  const draw = () => { const h = s.v, th = 20, L = h / Math.sin(th * D), g = 9.8; let o = "";
    B.forEach(([n, b, c], i) => { const a = g * Math.sin(th * D) / (1 + b), T = Math.sqrt(2 * L / a), p = Math.min(.5 * a * t * t / L, 1), y = 34 + i * 58, x0 = 24, x1 = W - 96, x = x0 + p * (x1 - x0), v = Math.sqrt(2 * g * h / (1 + b)); o += line(x0 - 12, y + 16, x1 + 14, y + 16, C.grid, 3) + (b ? `<g transform="translate(${x} ${y}) rotate(${p * 720})"><circle r="14" fill="${b === 1 ? "none" : c}" fill-opacity=".3" stroke="${c}" stroke-width="${b === 1 ? 6 : 2.6}"/><path d="M0 0V-12" stroke="${c}" stroke-width="2.6"/></g>` : `<rect x="${x - 13}" y="${y - 10}" width="26" height="25" rx="3" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="2.4"/>`) + text(W - 40, y + 6, f(v) + " m/s", { s: 13, c, w: 700 }) + (p >= 1 ? text(W - 40, y + 24, f(T, 2) + " s", { s: 12, c: C.dim }) : ""); });
    S.stage.innerHTML = svg(W, H, o); S.reads(B.map(([n, b, c]) => [n, b === 0 ? "$I=0$" : b === 1 ? "$I=MR^2$" : b === .5 ? "$I=\\frac12MR^2$" : "$I=\\frac25MR^2$", c]));
    S.msg("كلهم من الارتفاع نفسه. من يحمل كتلته بعيدًا عن المركز يصرف طاقة أكثر في الدوران، فيصل <b>أخيرًا</b>. والكتلة ونصف القطر لا يؤثران."); done(host); };
  const s = S.slider("الارتفاع", .5, 3, .1, 1.8, "m", () => { S.stop(); t = 0; draw(); });
  S.btn("ابدأ السباق", () => { const T = Math.sqrt(2 * s.v / Math.sin(20 * D) / (9.8 * Math.sin(20 * D) / 2)); S.run(e => { t = e; draw(); return t < T; }); }, "gold"); draw();
};
/* ch11 — skater */
SIMS.skater = host => {
  const S = frame(host), W = SW, H = 260, cx = W / 2; let th = 0;
  const draw = () => { const r = s.v, m = 4, Ib = 1.2, I = Ib + 2 * m * r * r, L = (Ib + 8 * .81) * 2, w = L / I, K = .5 * I * w * w, q = r * (M ? 120 : 130) * Math.cos(th * D), z = Math.sin(th * D) * 12;
    S.stage.innerHTML = svg(W, H, `<ellipse cx="${cx}" cy="232" rx="120" ry="18" fill="var(--paper-2)" stroke="var(--line)" stroke-width="2"/>` + `<g stroke="${C.ink}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M${cx} 100V170M${cx} 170L${cx - 10} 228M${cx} 170L${cx + 10} 228"/></g>` + ball(cx, 80, 15, C.ink) + line(cx - q, 112 + z, cx + q, 112 - z, C.ink, 6) + ball(cx - q, 112 + z, 12, C.a) + ball(cx + q, 112 - z, 12, C.x));
    S.reads([["$I$", f(I, 2) + " kg·m²", C.x], ["$\\omega$", f(w, 2) + " rad/s", C.a], ["$L=I\\omega$", f(L, 2) + " (ثابت)", C.gold], ["$K=\\frac12I\\omega^2$", f(K, 1) + " J", C.v]]);
    S.msg("ضم اليدين: I يصغر، فتكبر $\\omega$ ليبقى L ثابتًا. لكن <b>K تزداد</b>، لأن المتزلجة بذلت شغلًا وهي تسحب يديها."); done(host); return w; };
  const s = S.slider("بعد اليدين", .15, .9, .05, .9, "m", () => draw()); let on = 0;
  const b = S.btn("دوّرها", () => { on = 1 - on; b.textContent = on ? "أوقف" : "دوّرها"; if (!on) return S.stop(); let p = 0; S.run(e => { th += (e - p) * draw() / D; p = e; }); }, "gold"); draw();
};
/* ch12 — balance a beam */
SIMS.beam = host => {
  const S = frame(host), W = SW, H = 220;
  const draw = () => { const m1 = a.v, x1 = b.v, m2 = c.v, x2 = d.v, t = 9.8 * (m1 * x1 - m2 * x2), k = (W / 2 - 34) / 2.5, tl = clamp(t / 25, -14, 14), cx = W / 2, cy = 120;
    S.stage.innerHTML = svg(W, H, `<path d="M${cx} ${cy + 6}L${cx - 22} ${cy + 60}H${cx + 22}Z" fill="${C.gold}"/>` + ground(cx - 70, cx + 70, cy + 60) + `<g transform="rotate(${-tl} ${cx} ${cy})"><rect x="${cx - 2.5 * k}" y="${cy - 6}" width="${5 * k}" height="12" rx="3" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2"/>` + box(cx - x1 * k, cy - 6, 24 + m1 * 1.6, 22 + m1 * 1.6, m1, C.x) + box(cx + x2 * k, cy - 6, 24 + m2 * 1.6, 22 + m2 * 1.6, m2, C.a) + "</g>");
    S.reads([["عزم اليسار (+)", f(9.8 * m1 * x1) + " N·m", C.x], ["عزم اليمين (−)", f(9.8 * m2 * x2) + " N·m", C.a], ["المحصلة", f(t) + " N·m"], ["قوة المرتكز", f(9.8 * (m1 + m2)) + " N", C.gold]]);
    S.msg(Math.abs(t) < .6 ? "<b>متزن:</b> العزمان متساويان، مع أن الكتلتين مختلفتان." : t > 0 ? "العزم الأيسر أكبر، فيدور عكس عقارب الساعة." : "العزم الأيمن أكبر، فيدور مع عقارب الساعة."); done(host); };
  const g = () => draw(), a = S.slider("الكتلة اليسرى", 1, 15, 1, 4, "kg", g), b = S.slider("بعدها", .2, 2.4, .1, 1.5, "m", g), c = S.slider("الكتلة اليمنى", 1, 15, 1, 6, "kg", g), d = S.slider("بعدها", .2, 2.4, .1, 1.5, "m", g); draw();
};
/* ch13 — g with height, circular orbit */
SIMS.orbit = host => {
  const S = frame(host), W = SW, H = 300, cx = W / 2, cy = 150, GM = 3.986e14, RE = 6.37e6; let th = 40;
  const draw = () => { const n = s.v, r = n * RE, g = GM / r / r, v = Math.sqrt(GM / r), T = 2 * Math.PI * r / v, k = 21, q = n * k, x = cx + q * Math.cos(th * D), y = cy - q * Math.sin(th * D);
    S.stage.innerHTML = svg(W, H, `<circle cx="${cx}" cy="${cy}" r="${k}" fill="${C.x}"/>` + `<circle cx="${cx}" cy="${cy}" r="${q}" fill="none" stroke="var(--line)" stroke-width="2.4" stroke-dasharray="6 6"/>` + F(x, y, th + 90, 16 + v / 220, "v", C.v) + F(x, y, th + 180, clamp(8 + g * 6, 10, Math.max(q - k, 10)), "", C.a) + ball(x, y, 6, C.ink));
    S.reads([["$r$", "$" + f(n, 1) + "R_E$"], ["$g=\\frac{GM}{r^2}$", f(g, 2) + " m/s²", C.a], ["$v=\\sqrt{\\frac{GM}{r}}$", f(v / 1000, 2) + " km/s", C.v], ["$T$", f(T / 3600, 1) + " h"]]);
    S.msg(n < 1.15 ? "قريبًا من السطح: دورة كاملة كل ساعة ونصف تقريبًا، مثل محطة الفضاء." : Math.abs(n - 6.6) < .11 ? "<b>24 ساعة تقريبًا:</b> هذا مدار الأقمار الثابتة فوق نقطة واحدة." : "ابتعد مرتين: g تقل إلى الربع. والقمر الأبعد أبطأ، ودورته أطول."); done(host); return 1 / T; };
  const s = S.slider("البعد عن مركز الأرض", 1.1, 6.6, .1, 2, "أنصاف أقطار", () => draw()); let on = 0;
  const b = S.btn("شغّل", () => { on = 1 - on; b.textContent = on ? "أوقف" : "شغّل"; if (!on) return S.stop(); let p = 0; S.run(e => { th += (e - p) * draw() * 360 * 2400; p = e; }); }, "gold"); draw();
};
/* ch15 — mass on a spring */
SIMS.shm = host => {
  const S = frame(host), W = SW, H = M ? 440 : 420; let t = 0;
  const draw = () => { const A0 = a.v / 100, k = b.v, m = c.v, w = Math.sqrt(k / m), T = 2 * Math.PI / w, x = A0 * Math.cos(w * t), v = -A0 * w * Math.sin(w * t), ac = -w * w * x, E = .5 * k * A0 * A0, TT = 4, px = W * .55, s = (W * .3) / .12, bx = px + x * s;
    const g = (oy, fn, mx, yl, yc) => { const Ax = axes({ w: W, h: 110, oy, x: [0, TT], y: [-mx, mx], yt: [-mx, 0, mx].map(q => +q.toFixed(2)), xt: [0, 1, 2, 3, 4], xl: "t (s)", yl, yc, xtb: 1 }); return Ax.body + curve(Ax, fn, 0, TT, "var(--line)") + curve(Ax, fn, 0, Math.max(t % TT, .01), yc) + dot(Ax, t % TT, fn(t % TT)); };
    S.stage.innerHTML = svg(W, H, wall(16, 24, 84) + ground(16, W - 10, 84) + spring(16, bx - 20, 62) + box(bx, 83, 40, 38, "m", C.x) + dash(px, 14, px, 84) + text(px, 12, "x = 0", { s: 12 }) + (Math.abs(ac) > .05 ? F(bx, 34, ac > 0 ? 0 : 180, 14 + Math.min(Math.abs(ac) * 7, 50), "a", C.a) : "") + g(96, u => A0 * 100 * Math.cos(w * u), A0 * 100, "x (cm)", C.x) + g(204, u => -A0 * w * Math.sin(w * u), A0 * w, "v (m/s)", C.v) + g(312, u => -A0 * w * w * Math.cos(w * u), A0 * w * w, "a (m/s²)", C.a));
    S.reads([["$\\omega=\\sqrt{\\frac km}$", f(w, 2) + " rad/s"], ["$T=\\frac{2\\pi}{\\omega}$", f(T, 2) + " s"], ["$K$", f(.5 * m * v * v * 1000, 1) + " mJ", C.v], ["$U$", f(.5 * k * x * x * 1000, 1) + " mJ", C.x], ["$E=\\frac12kA^2$", f(E * 1000, 1) + " mJ", C.gold]]);
    S.msg(Math.abs(x) > .97 * A0 ? "<b>عند الطرف:</b> السرعة صفر، والتسارع أكبر ما يمكن." : Math.abs(x) < .12 * A0 ? "<b>عند المنتصف:</b> السرعة أكبر ما يمكن، والتسارع صفر." : "التسارع نحو المنتصف دائمًا. غيّر السعة A وراقب T: لا يتغير."); done(host); };
  const z = () => { S.stop(); t = 0; draw(); }, a = S.slider("السعة $A$", 2, 12, 1, 10, "cm", z), b = S.slider("ثابت النابض $k$", 2, 40, .4, 8.8, "N/m", z), c = S.slider("الكتلة", .2, 2, .1, .5, "kg", z);
  S.btn("اترك الجسم", () => S.run(e => { t = e; draw(); return t < 12; }), "gold"); draw();
};
/* ch15 — pendulum */
SIMS.pend = host => {
  const S = frame(host), W = SW, H = 260, G = [["الأرض", 9.8], ["القمر", 1.63], ["المريخ", 3.9]]; let gi = 0, t = 0;
  const draw = () => { const L = a.v, g = G[gi][1], T = 2 * Math.PI * Math.sqrt(L / g), th = 12 * Math.cos(2 * Math.PI * t / T), k = 100, x = W / 2 + L * k * Math.sin(th * D), y = 20 + L * k * Math.cos(th * D);
    S.stage.innerHTML = svg(W, H, line(W / 2 - 60, 20, W / 2 + 60, 20, C.ink, 4) + dash(W / 2, 20, W / 2, 20 + L * k + 14) + line(W / 2, 20, x, y, C.ink, 2) + ball(x, y, 9 + m.v * 2, C.x));
    S.reads([["$T=2\\pi\\sqrt{\\frac Lg}$", f(T, 2) + " s", C.a], ["$g$", f(g, 2) + " m/s²"], ["التردد $f=\\frac1T$", f(1 / T, 2) + " Hz"]]);
    S.msg("غيّر <b>الكتلة</b>: لا يتغير شيء. غيّر <b>الطول</b> أربعة أضعاف: يتضاعف الزمن مرتين فقط."); done(host); };
  const z = () => draw(), a = S.slider("الطول $L$", .25, 2, .05, 1, "m", z), m = S.slider("الكتلة", 1, 5, 1, 2, "kg", z);
  const gb = S.btn("الكوكب: الأرض", () => { gi = (gi + 1) % 3; gb.textContent = "الكوكب: " + G[gi][0]; draw(); }); S.btn("شغّل", () => S.run(e => { t = e; draw(); return t < 20; }), "gold"); draw();
};
