/* MECH + — simulations for chapters 1–6 */
import { SIMS, frame, el, clamp, f, SW } from "./sims.js";
import { C, M, D, box, ground, ball, F, arc, dash, pulley, ramp, line, arrow, text, svg, poly2 } from "./fig.js";
const done = h => h.dispatchEvent(new CustomEvent("tex"));

/* ch1 — significant figures */
SIMS.sig = host => {
  host.innerHTML = `<div class="sim"><label class="sigin"><input inputmode="decimal" value="0.00520" aria-label="اكتب عددًا" maxlength="12"></label><div class="digs"></div><p class="simmsg"></p><div class="ctls"></div></div>`;
  const i = host.querySelector("input"), g = host.querySelector(".digs"), m = host.querySelector(".simmsg"), c = host.querySelector(".ctls");
  const go = () => {
    const s = i.value.trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace("٫", ".").replace(/[^0-9.]/g, ""), dot = s.includes("."), first = s.search(/[1-9]/);
    if (first < 0) { g.innerHTML = ""; m.textContent = "اكتب عددًا غير الصفر."; return; }
    let last = s.length - 1; if (!dot) while (s[last] === "0") last--;
    let n = 0; g.innerHTML = [...s].map((d, k) => { const on = d !== "." && k >= first && k <= last; if (on) n++; return `<span class="${on ? "on" : ""}">${d}</span>`; }).join("");
    const why = []; if (first > (s[0] === "." ? 1 : 0) && /^0/.test(s)) why.push("الأصفار على اليسار لا تُحسب"); if (dot && s.endsWith("0")) why.push("الأصفار الأخيرة بعد الفاصلة تُحسب"); if (!dot && s.endsWith("0")) why.push("الأصفار الأخيرة دون فاصلة لا تُحسب"); if (/[1-9]0+[1-9]/.test(s.replace(".", ""))) why.push("الأصفار بين الأرقام تُحسب");
    m.innerHTML = `<b>عدد الأرقام المعنوية: ${n}</b><br>${why.join("، ") || "كل رقم غير الصفر يُحسب"}.`;
  };
  i.addEventListener("input", go); ["2.00", "0.0407", "1500", "1500.", "30.60"].forEach(v => { const b = el(`<button type="button" class="btn ghost sm"><bdi dir="ltr">${v}</bdi></button>`); b.onclick = () => { i.value = v; go(); }; c.append(b); }); go();
};

/* ch2 — drag one vector, read components */
const plane = (u, cx, cy, W, H) => { let s = ""; for (let x = cx % u; x < W; x += u) s += line(x, 0, x, H, C.grid, 1); for (let y = cy % u; y < H; y += u) s += line(0, y, W, y, C.grid, 1); return s + arrow(6, cy, W - 6, cy, C.dim, 1.8) + arrow(cx, H - 6, cx, 6, C.dim, 1.8) + text(W - 10, cy + 18, "x", { i: 1, c: C.dim }) + text(cx + 12, 16, "y", { i: 1, c: C.dim }); };
SIMS.comp = host => {
  const S = frame(host), W = SW, H = 320, u = M ? 28 : 32, cx = W / 2, cy = H / 2; let x = 4, y = 3;
  const draw = () => {
    const X = cx + x * u, Y = cy - y * u, m = Math.hypot(x, y), t = (Math.atan2(y, x) / D + 360) % 360, q = x >= 0 ? (y >= 0 ? 1 : 4) : y >= 0 ? 2 : 3;
    S.stage.innerHTML = svg(W, H, plane(u, cx, cy, W, H) + dash(X, cy, X, Y) + dash(cx, Y, X, Y) + (Math.abs(x) > .2 ? arrow(cx, cy, X, cy, C.x, 5) + text((cx + X) / 2, cy + (y >= 0 ? 20 : -10), "A_x", { c: C.x, i: 1, w: 800 }) : "") + (Math.abs(y) > .2 ? arrow(cx, cy, cx, Y, C.v, 5) + text(cx + (x >= 0 ? -18 : 18), (cy + Y) / 2 + 5, "A_y", { c: C.v, i: 1, w: 800 }) : "") + arrow(cx, cy, X, Y, C.a, 5) + (m > 1 ? arc(cx, cy, 24, 0, t) : "") + `<circle cx="${X}" cy="${Y}" r="13" fill="${C.gold}" fill-opacity=".55" style="cursor:grab"/>`);
    S.reads([["$A_x$", f(x), C.x], ["$A_y$", f(y), C.v], ["المقدار $|A|$", f(m, 2), C.a], ["الاتجاه من $+x$", f(t, 1) + "°"]]);
    S.msg(m < .3 ? "اسحب رأس السهم الذهبي." : q === 1 ? "الربع الأول: المركبتان موجبتان، والآلة تعطيك الزاوية الصحيحة مباشرة." : q === 4 ? "الربع الرابع: الآلة تعطي زاوية سالبة. أضف $360\\dg$ إذا أردتها موجبة." : `الربع ${q === 2 ? "الثاني" : "الثالث"}: الآلة تعطي $\\tan^{-1}\\frac{${f(y).replace("−", "-")}}{${f(x).replace("−", "-")}}=${f(Math.atan(y / x) / D).replace("−", "-")}\\dg$، فأضف إليها $180\\dg$.`); done(host);
  };
  S.drag((px, py) => { x = clamp(Math.round((px - cx) / u * 2) / 2, -5, 5); y = clamp(Math.round((cy - py) / u * 2) / 2, -4.5, 4.5); draw(); }); draw();
};
/* ch2 — sum and difference */
SIMS.addv = host => {
  const S = frame(host), W = SW, H = 340, u = M ? 22 : 28, cx = W * .42, cy = H * .56; let A = [4, 2], B = [1, -4], md = 0, k = 0;
  const P = v => [cx + v[0] * u, cy - v[1] * u];
  const draw = () => {
    const a = P(A), b = P(B), R = md ? [A[0] - B[0], A[1] - B[1]] : [A[0] + B[0], A[1] + B[1]], r = P(R); const o = [cx, cy];
    S.stage.innerHTML = svg(W, H, plane(u, cx, cy, W, H) + (md ? arrow(...b, ...a, C.a, 5) + text((a[0] + b[0]) / 2 + 26, (a[1] + b[1]) / 2, "A − B", { c: C.a, w: 800, i: 1 }) : arrow(...a, ...r, C.v, 3, ) + `<g opacity=".45">${dash(...b, ...r)}</g>` + arrow(...o, ...r, C.a, 5) + text(r[0] + 24 * Math.sign(R[0] || 1), r[1] + 18, "A + B", { c: C.a, w: 800, i: 1 })) + arrow(...o, ...a, C.x, 4.5) + arrow(...o, ...b, C.v, 4.5) + text(a[0] + 14, a[1] - 12, "A", { c: C.x, w: 800, i: 1 }) + text(b[0] - 14, b[1] + 18, "B", { c: C.v, w: 800, i: 1 }) + [a, b].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="12" fill="${C.gold}" fill-opacity=".5"/>`).join(""));
    const n = v => `(${f(v[0], 0)}, ${f(v[1], 0)})`; S.reads([["$\\V A$", n(A), C.x], ["$\\V B$", n(B), C.v], [md ? "$\\V A-\\V B$" : "$\\V A+\\V B$", n(R), C.a], ["المقدار", f(Math.hypot(...R), 2)]]);
    S.msg(md ? "الطرح: السهم يبدأ من <b>رأس B</b> وينتهي عند <b>رأس A</b>." : "الجمع: انقل B إلى رأس A، ثم صل من البداية إلى النهاية."); done(host);
  };
  S.drag((px, py, st) => { if (st) { const d = [A, B].map(v => Math.hypot(P(v)[0] - px, P(v)[1] - py)); k = d[0] < d[1] ? 0 : 1; if (Math.min(...d) > 50) return false; } const v = [clamp(Math.round((px - cx) / u), -5, 6), clamp(Math.round((cy - py) / u), -5, 6)]; k ? (B = v) : (A = v); draw(); });
  const b = S.btn("اعرض الطرح", () => { md = 1 - md; b.textContent = md ? "اعرض الجمع" : "اعرض الطرح"; draw(); }, "gold"); draw();
};
/* ch2 — dot and cross against the angle */
SIMS.dotx = host => {
  const S = frame(host), W = SW, H = 230, cx = W / 2, cy = 190;
  const draw = () => {
    const t = s.v, a = 4, b = 3, d = a * b * Math.cos(t * D), c = a * b * Math.sin(t * D), L = 34, bx = cx + b * L * Math.cos(t * D), by = cy - b * L * Math.sin(t * D);
    S.stage.innerHTML = svg(W, H, `<polygon points="${cx},${cy} ${cx + a * L},${cy} ${bx + a * L},${by} ${bx},${by}" fill="${C.gold}" fill-opacity=".22"/>` + dash(bx, by, bx, cy) + line(cx, cy + 9, bx, cy + 9, C.v, 6) + arrow(cx, cy, cx + a * L, cy, C.x, 4.5) + arrow(cx, cy, bx, by, C.a, 4.5) + arc(cx, cy, 26, 0, Math.max(t, .1), t > 12 ? "θ" : "") + text(cx + a * L + 12, cy + 5, "A", { c: C.x, i: 1, w: 800 }) + text(bx + (t > 90 ? -14 : 12), by - 6, "B", { c: C.a, i: 1, w: 800 }));
    S.reads([["$A$", "4", C.x], ["$B$", "3", C.a], ["$\\V A\\cdot\\V B=AB\\cos\\theta$", f(d), C.v], ["$|\\V A\\times\\V B|=AB\\sin\\theta$", f(c), C.gold]]);
    S.msg(t < 1 ? "<b>متوازيان:</b> الضرب القياسي أكبر ما يمكن، والاتجاهي صفر." : Math.abs(t - 90) < 1 ? "<b>متعامدان:</b> الضرب القياسي صفر، والاتجاهي أكبر ما يمكن." : t > 90 ? "الزاوية منفرجة، فالضرب القياسي <b>سالب</b>." : "الخط الأخضر هو ظل B على A، والمساحة الذهبية هي مقدار الضرب الاتجاهي."); done(host);
  };
  const s = S.slider("الزاوية $\\theta$", 0, 180, 1, 50, "°", draw); draw();
};
/* ch4 — projectile */
SIMS.proj = host => {
  const S = frame(host), W = SW, H = M ? 250 : 300, g = 9.8; let t = 0;
  const draw = () => {
    const v = a.v, th = b.v * D, h = c.v, vx = v * Math.cos(th), vy = v * Math.sin(th), T = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, R = vx * T, Hm = h + (vy > 0 ? vy * vy / 2 / g : 0), k = Math.min((W - 90) / Math.max(R, 12), (H - 70) / Math.max(Hm, 6)), X = x => 40 + x * k, Y = y => H - 24 - y * k, u = Math.min(t, T), x = vx * u, y = h + vy * u - g / 2 * u * u, w = vy - g * u, q = M ? 1.3 : 1.7;
    let d = "", p = ""; for (let i = 0; i <= 50; i++) { const e = T * i / 50, s = (i ? "L" : "M") + X(vx * e).toFixed(1) + " " + Y(h + vy * e - g / 2 * e * e).toFixed(1); d += s; if (e <= u) p += s; }
    S.stage.innerHTML = svg(W, H, ground(8, W - 8, H - 24) + (h > 0 ? poly2([[14, H - 24], [40, H - 24], [40, Y(h)], [14, Y(h)]]) : "") + `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="3"/><path d="${p}" fill="none" stroke="${C.x}" stroke-width="3.4"/>` + (vx > .4 ? F(X(x), Y(y), 0, vx * q, "v_x", C.v) : "") + (Math.abs(w) > 1.5 ? F(X(x), Y(y), w > 0 ? 90 : -90, Math.abs(w) * q, "v_y", C.a) : "") + ball(X(x), Y(y), 7));
    S.reads([["$t$", f(u, 2) + " s"], ["$v_x$", f(vx) + " m/s", C.v], ["$v_y$", f(w) + " m/s", C.a], ["زمن الطيران", f(T, 2) + " s"], ["أقصى ارتفاع", f(Hm) + " m"], ["المدى", f(R) + " m"]]);
    S.msg(vy > 0 && Math.abs(w) < .8 ? "<b>أعلى نقطة:</b> $v_y=0$ لكن $v_x$ ما زالت كما هي، والتسارع $-9.8\\mss$." : "$v_x$ لا تتغير أبدًا. الجاذبية تغيّر $v_y$ فقط."); done(host);
  };
  const z = () => { S.stop(); t = 0; draw(); }, a = S.slider("السرعة $v_0$", 5, 30, 1, 20, "m/s", z), b = S.slider("الزاوية $\\theta$", 0, 90, 1, 40, "°", z), c = S.slider("الارتفاع", 0, 30, 1, 0, "m", z);
  S.btn("أطلق", () => { const vy = a.v * Math.sin(b.v * D), T = (vy + Math.sqrt(vy * vy + 2 * g * c.v)) / g, r = Math.max(1, T / 4); S.run(e => { t = e * r; draw(); return t < T; }); }, "gold"); draw();
};
/* ch4 — uniform circular motion */
SIMS.circ = host => {
  const S = frame(host), W = SW, H = 300, cx = W / 2, cy = 150; let th = 30;
  const draw = () => {
    const v = a.v, r = b.v, ac = v * v / r, q = r * 22, x = cx + q * Math.cos(th * D), y = cy - q * Math.sin(th * D);
    S.stage.innerHTML = svg(W, H, `<circle cx="${cx}" cy="${cy}" r="${q}" fill="none" stroke="var(--line)" stroke-width="3"/>` + ball(cx, cy, 3, C.dim) + dash(cx, cy, x, y) + F(x, y, th + 90, 14 + v * 6, "v", C.v) + F(x, y, th + 180, clamp(10 + ac * 3, 12, q - 6), "", C.a) + text(cx + (q - 34) * Math.cos((th + 14) * D), cy - (q - 34) * Math.sin((th + 14) * D), "a", { c: C.a, i: 1, w: 800, s: 17 }) + ball(x, y, 9));
    S.reads([["$v$", f(v) + " m/s", C.v], ["$a_c=\\frac{v^2}{r}$", f(ac, 2) + " m/s²", C.a], ["الدورة $T=\\frac{2\\pi r}{v}$", f(2 * Math.PI * r / v, 2) + " s"]]);
    S.msg("السرعة مماسية للدائرة، والتسارع نحو <b>المركز</b> دائمًا. ضاعف السرعة وراقب التسارع: يصبح أربعة أضعاف."); done(host);
  };
  const a = S.slider("السرعة $v$", 1, 10, .5, 4, "m/s", draw), b = S.slider("نصف القطر $r$", 2, 5, .5, 4, "m", draw); let on = 0;
  const bt = S.btn("شغّل", () => { on = 1 - on; bt.textContent = on ? "أوقف" : "شغّل"; if (!on) return S.stop(); let p = 0; S.run(e => { th += (e - p) * a.v / b.v / D; p = e; draw(); }); }, "gold");
  S.drag((px, py) => { th = Math.atan2(cy - py, px - cx) / D; draw(); }); draw();
};
/* ch4 — boat crossing a river */
SIMS.boat = host => {
  const S = frame(host), W = SW, H = 260; let t = 0;
  const draw = () => {
    const b = a.v, r = c.v, w = 60, T = w / b, k = (H - 70) / w, u = Math.min(t, T), x = 50 + r * u * k, y = H - 35 - b * u * k, V = Math.hypot(b, r), q = 13;
    S.stage.innerHTML = svg(W, H, `<rect x="0" y="35" width="${W}" height="${H - 70}" fill="${C.x}" fill-opacity=".14"/>` + line(0, 35, W, 35, C.ink, 2.4) + line(0, H - 35, W, H - 35, C.ink, 2.4) + [70, 120, 170].map(e => arrow(W - 70, e, W - 70 + r * 8, e, C.x, 2)).join("") + dash(50, H - 35, 50 + r * T * k, 35) + F(x, y, 90, b * q, "", C.v) + (r > .1 ? F(x, y, 0, r * q, "", C.x) + F(x, y, Math.atan2(b, r) / D, V * q, "v", C.a) : "") + `<path d="M${x - 9} ${y + 12}V${y - 6}L${x} ${y - 16}L${x + 9} ${y - 6}V${y + 12}Z" fill="${C.ink}"/>`);
    S.reads([["القارب بالنسبة إلى الماء", f(b) + " m/s", C.v], ["الماء بالنسبة إلى الأرض", f(r) + " m/s", C.x], ["القارب بالنسبة إلى الأرض", f(V, 2) + " m/s", C.a], ["زمن العبور", f(T) + " s"], ["الانحراف", f(r * T) + " m"]]);
    S.msg("غيّر سرعة النهر وراقب <b>زمن العبور</b>: لا يتغير. النهر يحرف القارب جانبًا فقط."); done(host);
  };
  const z = () => { S.stop(); t = 0; draw(); }, a = S.slider("سرعة القارب", 2, 8, .5, 4, "m/s", z), c = S.slider("سرعة النهر", 0, 5, .5, 3, "m/s", z);
  S.btn("اعبر النهر", () => S.run(e => { t = e * 5; draw(); return t < 60 / a.v; }), "gold"); draw();
};
/* ch5 — two forces, one acceleration */
SIMS.net = host => {
  const S = frame(host), W = SW, H = 320, u = M ? 13 : 16, cx = W / 2, cy = H / 2; let A = [8, 4], B = [-3, -6], k = 0; const P = v => [cx + v[0] * u, cy - v[1] * u];
  const draw = () => {
    const m = s.v, R = [A[0] + B[0], A[1] + B[1]], a = P(A), b = P(B), r = P(R), n = Math.hypot(...R);
    S.stage.innerHTML = svg(W, H, plane(u * 2, cx, cy, W, H) + (n > .5 ? arrow(cx, cy, ...r, C.a, 7) + text(r[0] + 16, r[1] - 8, "F_net", { c: C.a, w: 800 }) : "") + arrow(cx, cy, ...a, C.x, 4) + arrow(cx, cy, ...b, C.v, 4) + text(a[0] + 16, a[1] - 12, "F_1", { c: C.x, w: 800, i: 1 }) + text(b[0] - 16, b[1] + 18, "F_2", { c: C.v, w: 800, i: 1 }) + box(cx, cy + 14, 28, 28, "", C.ink) + [a, b].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="12" fill="${C.gold}" fill-opacity=".5"/>`).join(""));
    const p = v => `(${f(v[0], 0)}, ${f(v[1], 0)}) N`; S.reads([["$\\V F_1$", p(A), C.x], ["$\\V F_2$", p(B), C.v], ["$\\V F_{net}$", p(R), C.a], ["$a=\\frac{F_{net}}{m}$", f(n / m, 2) + " m/s²", C.a]]);
    S.msg(n < .5 ? "<b>المحصلة صفر:</b> لا تسارع. الجسم ساكن أو يتحرك بسرعة ثابتة." : "التسارع في اتجاه <b>المحصلة</b> دائمًا، لا في اتجاه إحدى القوتين. حاول أن تجعل المحصلة صفرًا."); done(host);
  };
  S.drag((px, py, st) => { if (st) { const d = [A, B].map(v => Math.hypot(P(v)[0] - px, P(v)[1] - py)); k = d[0] < d[1] ? 0 : 1; if (Math.min(...d) > 50) return false; } const v = [clamp(Math.round((px - cx) / u), -11, 11), clamp(Math.round((cy - py) / u), -9, 9)]; k ? (B = v) : (A = v); draw(); });
  const s = S.slider("الكتلة", 1, 10, 1, 2, "kg", draw); draw();
};
/* ch5 — scale in an elevator */
SIMS.lift = host => {
  const S = frame(host), W = SW, H = 270, cx = W / 2;
  const draw = () => {
    const a = s.v, m = 70, N = m * (9.8 + a), k = .062;
    S.stage.innerHTML = svg(W, H, `<rect x="${cx - 80}" y="16" width="160" height="236" rx="6" fill="var(--card)" stroke="${C.ink}" stroke-width="3"/>` + line(cx, 0, cx, 16, C.ink, 3) + `<rect x="${cx - 46}" y="228" width="92" height="16" rx="3" fill="${C.gold}"/>` + text(cx, 241, f(N, 0) + " N", { s: 13, w: 800, c: "#26303B" }) + `<g stroke="${C.ink}" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="${cx}" cy="130" r="11" fill="${C.ink}" stroke="none"/><path d="M${cx} 144V190M${cx} 190L${cx - 12} 226M${cx} 190L${cx + 12} 226M${cx} 152L${cx - 17} 174M${cx} 152L${cx + 17} 174"/></g>` + arrow(cx - 34, 226, cx - 34, 226 - N * k * 2, C.v, 5) + text(cx - 52, 220 - N * k * 2 + 10, "N", { c: C.v, w: 800, i: 1 }) + arrow(cx + 34, 160, cx + 34, 160 + 686 * k, C.a, 5) + text(cx + 56, 200, "mg", { c: C.a, w: 800, i: 1 }) + (Math.abs(a) > .2 ? F(cx + 110, 134, a > 0 ? 90 : -90, 20 + Math.abs(a) * 6, "a", C.x) : ""));
    S.reads([["التسارع", f(a) + " m/s²", C.x], ["الوزن $mg$", "686 N", C.a], ["قراءة الميزان $N=m(g+a)$", f(N, 0) + " N", C.v]]);
    S.msg(a <= -9.7 ? "<b>سقوط حر:</b> الميزان يقرأ صفرًا." : Math.abs(a) < .05 ? "سكون أو سرعة ثابتة: القراءة تساوي الوزن." : a > 0 ? "التسارع نحو <b>الأعلى</b>: القراءة أكبر من الوزن." : "التسارع نحو <b>الأسفل</b>: القراءة أقل من الوزن."); done(host);
  };
  const s = S.slider("تسارع المصعد", -9.8, 5, .1, 2, "m/s²", draw); draw();
};
/* ch6 — block on a ramp */
SIMS.ramp = host => {
  const S = frame(host), W = SW, H = 270; let p = 0;
  const draw = () => {
    const th = a.v, us = b.v, uk = +(us * .7).toFixed(2), m = 5, g = 9.8, G = m * g * Math.sin(th * D), N = m * g * Math.cos(th * D), mx = us * N, mv = G > mx + .01, fr = mv ? uk * N : G, ac = mv ? (G - fr) / m : 0, B = M ? 240 : 330, r = ramp(M ? 50 : 130, H - 20, B, th), k = clamp(.62 - p, .1, .62), [x, y] = r.at(k), [cx, cy] = r.at(k, 17), q = 1.3;
    S.stage.innerHTML = svg(W, H, r.s + box(x, y, 44, 34, "", mv ? C.a : C.x, th) + F(cx, cy, th + 90, N * q, "N", C.v) + F(cx, cy, -90, m * g * q, "mg", C.ink) + (fr > 1 ? F(cx, cy, th, 22 + fr * q, "f", C.gold) : "") + (G > 1 ? F(cx, cy, th + 180, 22 + G * q, "mg sin θ", C.a, { s: 13 }) : ""));
    S.reads([["$mg\\sin\\theta$", f(G) + " N", C.a], ["$f_{s,max}=\\mu_sN$", f(mx) + " N", C.gold], ["الاحتكاك الفعلي", f(fr) + " N", C.gold], ["$a$", f(ac, 2) + " m/s²"]]);
    S.msg(mv ? `<b>ينزلق:</b> $mg\\sin\\theta$ أكبر من أقصى احتكاك سكوني، فنستعمل $\\mu_k=${uk}$.` : "<b>ساكن:</b> الاحتكاك يساوي $mg\\sin\\theta$ بالضبط، لا قيمته القصوى."); done(host); return mv ? ac : 0;
  };
  const z = () => { S.stop(); p = 0; draw(); }, a = S.slider("زاوية الميل", 5, M ? 36 : 38, 1, 20, "°", z), b = S.slider("$\\mu_s$", 0, 1, .05, .5, "", z);
  S.btn("اترك الصندوق", () => { p = 0; const ac = draw(); if (ac) S.run(e => { p = .5 * ac * e * e * .12; draw(); return p < .52; }); }, "gold"); draw();
};
/* ch6 — table, pulley, hanging mass */
SIMS.coup = host => {
  const S = frame(host), W = SW, H = 270; let d = 0;
  const draw = () => {
    const m1 = a.v, m2 = b.v, u = c.v, g = 9.8, mv = m2 > u * m1, ac = mv ? (m2 - u * m1) * g / (m1 + m2) : 0, T = m2 * (g - ac), px = W - 96, x = (M ? 70 : 150) + d, y = 150 + d;
    S.stage.innerHTML = svg(W, H, ground(16, px - 14, 90) + line(px - 14, 90, px - 14, H - 12, C.ink, 2.6) + pulley(px, 76, 14) + line(x + 26, 62, px, 62, C.ink, 2) + line(px + 14, 76, px + 14, y - 40, C.ink, 2) + box(x, 88, 52, 40, "m_1", C.x) + box(px + 14, y, 46, 40, "m_2", C.a) + F(x + 26, 62, 0, 44, "T", C.v, { dy: -14, dx: -8 }) + (u > 0 ? F(x - 26, 76, 180, 34, "f", C.gold) : "") + F(px + 14, y, -90, 34, "m_2 g", C.ink, { dx: 26, dy: -14 }));
    S.reads([["$a$", f(ac, 2) + " m/s²", C.a], ["الشد $T$", f(T) + " N", C.v], ["الوزن $m_2g$", f(m2 * g) + " N"], ["$f=\\mu m_1g$", f(mv ? u * m1 * g : m2 * g) + " N", C.gold]]);
    S.msg(mv ? "لاحظ: الشد <b>أصغر</b> من $m_2g$، وإلا لما نزل الجسم المعلق." : "الاحتكاك يكفي لمنع الحركة، فالشد يساوي $m_2g$."); done(host); return ac;
  };
  const z = () => { S.stop(); d = 0; draw(); }, a = S.slider("$m_1$", 1, 15, 1, 5, "kg", z), b = S.slider("$m_2$", 1, 10, 1, 3, "kg", z), c = S.slider("$\\mu$", 0, .8, .05, .2, "", z);
  S.btn("اتركهما", () => { d = 0; const ac = draw(); if (ac) S.run(e => { d = .5 * ac * e * e * 18; draw(); return d < 70; }); }, "gold"); draw();
};
