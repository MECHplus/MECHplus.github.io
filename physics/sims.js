/* MECH + — interactive simulations. Each: (host) => void */
import { C, nice, text, line, arrow, svg, axes, poly, curve, area, dot, track, person, car, bike, M } from "./draw.js";
export const SW = M ? 360 : 640; /* stage width: phones get a narrower drawing so labels stay readable */
export const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const f = (v, d = 1) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−");
export function frame(host) {
  host.innerHTML = `<div class="sim"><div class="stage"></div><div class="reads"></div><div class="ctls"></div><p class="simmsg" aria-live="polite"></p></div>`;
  const q = s => host.querySelector(s), S = { stage: q(".stage"), msgEl: q(".simmsg") };
  S.reads = a => (q(".reads").innerHTML = a.map(([k, v, c]) => `<div class="read" style="--rc:${c || "var(--ink)"}"><small>${k}</small><b dir="ltr">${v}</b></div>`).join(""));
  S.msg = s => { if (S.msgEl.innerHTML !== s) S.msgEl.innerHTML = s; };
  S.slider = (label, min, max, step, val, unit, on) => {
    const e = el(`<label class="sld"><span>${label}</span><output dir="ltr"></output><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`), i = e.querySelector("input"), o = e.querySelector("output"), d = (String(step).split(".")[1] || "").length;
    const show = () => (o.textContent = f(+i.value, d) + " " + unit);
    i.addEventListener("input", () => { show(); on(+i.value); }); show(); q(".ctls").append(e);
    return { get v() { return +i.value; }, set v(x) { i.value = x; show(); } };
  };
  S.btn = (t, on, cls = "ghost") => { const b = el(`<button type="button" class="btn ${cls}">${t}</button>`); b.addEventListener("click", on); q(".ctls").append(b); return b; };
  let raf = 0; S.stop = () => cancelAnimationFrame(raf);
  S.run = (fn, end) => { S.stop(); let t0; const go = t => { if (!host.isConnected) return; t0 ??= t; if (fn((t - t0) / 1000) === false) { end && end(); return; } raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  /* pointer drag on the svg: cb(svgX, svgY, startFlag) */
  S.drag = cb => { let on = false; const p = e => { const s = S.stage.querySelector("svg"), r = s.getBoundingClientRect(), vb = s.viewBox.baseVal; return [(e.clientX - r.left) / r.width * vb.width, (e.clientY - r.top) / r.height * vb.height]; };
    S.stage.addEventListener("pointerdown", e => { const r = cb(...p(e), true); if (r === false) return; on = true; S.stage.setPointerCapture(e.pointerId); e.preventDefault(); });
    S.stage.addEventListener("pointermove", e => { if (on) cb(...p(e), false); });
    ["pointerup", "pointercancel"].forEach(k => S.stage.addEventListener(k, () => (on = false))); };
  return S;
}
export const SIMS = {};

/* 1 — distance vs displacement */
SIMS.walker = host => {
  const S = frame(host), W = SW, X = v => 24 + (v + 5) / 15 * (W - 64); let x = 0, d = 0, trail = [0], dir = 1, ph = 0;
  const draw = () => {
    let s = track(X, 150, -5, 10, 1) + line(X(0), 40, X(0), 150, C.dim, 1.5, 'stroke-dasharray="4 5"') + text(X(0), 34, "x_0", { s: 14 });
    for (let i = 1; i < trail.length; i++) s += line(X(trail[i - 1]), 74 - Math.min(i, 8) * 4, X(trail[i]), 74 - Math.min(i, 8) * 4, C.x, 3, 'stroke-linecap="round" opacity=".75"');
    s += arrow(X(0), 92, X(x), 92, C.a, 5) + (Math.abs(x) > .4 ? text((X(0) + X(x)) / 2, 113, "Δx", { c: C.a, s: 15, w: 800 }) : "");
    s += person(X(x), 148, dir, C.ink, ph) + `<rect x="${X(x) - 24}" y="92" width="48" height="62" fill="transparent" style="cursor:grab"/>`;
    S.stage.innerHTML = svg(W, 186, s);
    S.reads([["الموضع $x$", f(x) + " m"], ["المسافة المقطوعة $d$", f(d) + " m", C.x], ["الإزاحة $\\Delta x$", f(x) + " m", C.a]]);
    S.msg(d < .05 ? "اسحب الشخص يمينًا ويسارًا، أو استعمل الشريط، وراقب القيمتين." : Math.abs(x) < .15 && d > 1 ? "<b>عاد إلى نقطة البداية:</b> الإزاحة صفر، والمسافة ليست صفرًا." : x < 0 ? "الإزاحة <b>سالبة</b>: موضعه النهائي على يسار نقطة البداية." : d - Math.abs(x) > .2 ? "المسافة أكبر من مقدار الإزاحة لأنه غيّر اتجاهه." : "لم يغيّر اتجاهه بعد، فالمسافة تساوي مقدار الإزاحة.");
    host.dispatchEvent(new CustomEvent("tex"));
  };
  const to = nx => { nx = clamp(nx, -5, 10); const dx = nx - x; if (Math.abs(dx) < 1e-6) return; const nd = Math.sign(dx); if (nd !== dir && trail.length > 0 && Math.abs(d) > 0) trail.push(x); if (d === 0) trail = [0, 0]; dir = nd; d += Math.abs(dx); ph += Math.abs(dx) * 3; x = nx; trail[trail.length - 1] = x; if (trail.length === 1) trail.push(x); sl.v = x; draw(); };
  const sl = S.slider("الموضع", -5, 10, .1, 0, "m", v => { S.stop(); to(v); });
  const reset = () => { S.stop(); x = 0; d = 0; dir = 1; trail = [0]; sl.v = 0; draw(); };
  S.btn("شغّل: ⁦7 m⁩ يمينًا ثم ⁦3 m⁩ يسارًا", () => { reset(); S.run(t => { const p = t * 3.2; to(p < 7 ? p : 7 - Math.min(p - 7, 3)); return p < 10; }); }, "gold");
  S.btn("إعادة", reset);
  S.drag((px, py, st) => { S.stop(); to((px - 24) / (W - 64) * 15 - 5); }); draw();
};

/* 2 — draggable x–t trip */
SIMS.trip = host => {
  const S = frame(host), T = [0, 9, 18, 33, 58], init = [0, .5, 0, 1, -.75]; let p = [...init], k = -1;
  const A = axes({ w: SW, h: 290, x: [0, 60], y: [-1.2, 1.2], xt: [0, 10, 20, 30, 40, 50, 60], yt: [-1, -.5, 0, .5, 1], xl: "t (min)", yl: "x (km)", xtb: 1 });
  const draw = () => {
    const pts = T.map((t, i) => [t, p[i]]), dx = p[4] - p[0], d = p.slice(1).reduce((s, v, i) => s + Math.abs(v - p[i]), 0);
    S.stage.innerHTML = svg(SW, 290, A.body + line(A.X(0), A.Y(p[0]), A.X(58), A.Y(p[4]), C.a, 2.5, 'stroke-dasharray="7 6"') + poly(A, pts, C.x) + pts.map((q, i) => dot(A, ...q, i ? C.gold : C.dim, i ? 9 : 6)).join(""));
    S.reads([["الإزاحة $\\Delta x$", f(dx, 2) + " km", C.a], ["المسافة $d$", f(d, 2) + " km", C.x], ["السرعة المتجهة المتوسطة", f(dx / 58, 3) + " km/min", C.a], ["متوسط السرعة القياسية", f(d / 58, 3) + " km/min", C.x]]);
    S.msg("اسحب النقاط الذهبية. ميل الخط الأحمر المتقطع بين البداية والنهاية هو <b>السرعة المتجهة المتوسطة</b>، ولا يتأثر بما حدث في الطريق.");
    host.dispatchEvent(new CustomEvent("tex"));
  };
  S.drag((px, py, st) => { if (st) { k = -1; T.forEach((t, i) => { if (i && Math.abs(A.X(t) - px) < 40 && (k < 0 || Math.abs(A.X(t) - px) < Math.abs(A.X(T[k]) - px))) k = i; }); if (k < 0) return false; } p[k] = clamp(Math.round((1.2 - (py - 26) / (290 - 60) * 2.4) * 20) / 20, -1.2, 1.2); draw(); });
  S.btn("أرجع رحلة Jill", () => { p = [...init]; draw(); }); draw();
};

/* 3 — secant to tangent */
SIMS.tangent = host => {
  const S = frame(host), x = t => 10 * t * t - 5 / 3 * t ** 3, v = t => 20 * t - 5 * t * t;
  const A = axes({ w: M ? 360 : 320, h: 280, x: [0, 6], y: [-10, 60], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 20, 40, 60], xl: "t (s)", yl: "x (m)", yc: C.x }), B = axes({ w: M ? 360 : 320, h: 280, ox: M ? 0 : 320, oy: M ? 280 : 0, x: [0, 6], y: [-60, 30], xt: [0, 1, 2, 3, 4, 5, 6], yt: [-60, -40, -20, 0, 20], xl: "t (s)", yl: "v (m/s)", yc: C.v, xtb: 1 });
  const draw = () => {
    const t = a.v, h = b.v, t2 = Math.min(t + h, 6), av = (x(t2) - x(t)) / (t2 - t), iv = v(t), L = (m, c, w, dash) => { const u1 = clamp(t - 1.3, 0, 6), u2 = clamp(t + 1.6, 0, 6); return `<g clip-path="url(#ctan)">` + line(A.X(u1), A.Y(x(t) + m * (u1 - t)), A.X(u2), A.Y(x(t) + m * (u2 - t)), c, w, dash) + `</g>`; };
    S.stage.innerHTML = svg(SW, M ? 560 : 280, `<clipPath id="ctan"><rect x="40" y="14" width="270" height="236"/></clipPath>` + A.body + B.body + curve(A, x, 0, 6, C.x) + L(iv, C.v, 3) + L(av, C.a, 2.5, 'stroke-dasharray="6 5"') + dot(A, t, x(t)) + dot(A, t2, x(t2), C.a, 5) + curve(B, v, 0, 6, C.v) + line(B.X(t), B.Y(0), B.X(t), B.Y(iv), C.gold, 2, 'stroke-dasharray="4 4"') + dot(B, t, iv));
    S.reads([["ميل القاطع (المتوسطة)", f(av, 2) + " m/s", C.a], ["ميل المماس (اللحظية)", f(iv, 2) + " m/s", C.v], ["الفرق", f(Math.abs(av - iv), 2) + " m/s"]]);
    S.msg(Math.abs(iv) < .3 ? "<b>المماس أفقي:</b> الجسم ساكن لحظيًا، وهنا يغيّر اتجاهه." : iv > 0 ? "الميل موجب: يتحرك في الاتجاه الموجب. صغّر $\\Delta t$ وراقب القاطع ينطبق على المماس." : "الميل سالب: يتحرك في الاتجاه السالب مع أن موضعه ما زال موجبًا.");
    host.dispatchEvent(new CustomEvent("tex"));
  };
  const a = S.slider("اللحظة $t$", 0, 5.8, .1, 1.5, "s", draw), b = S.slider("الفترة $\\Delta t$", .02, 2, .02, 1.6, "s", draw);
  S.btn("اجعل $\\Delta t \\to 0$", () => { const s0 = Math.max(b.v, 1); S.run(t => { b.v = Math.max(.02, s0 * (1 - t / 2.4)); draw(); return t < 2.4; }); }, "gold"); draw();
};

/* 4 — signs of v and a */
SIMS.accel = host => {
  const S = frame(host), H = SW / 2, X = x => H + x * (M ? 2.6 : 4.6); let t = 0;
  const A = axes({ w: SW, h: 190, oy: 120, x: [0, 8], y: [-30, 30], xt: [0, 1, 2, 3, 4, 5, 6, 7, 8], yt: [-30, -15, 0, 15, 30], xl: "t (s)", yl: "v (m/s)", yc: C.v, xtb: 1 });
  const draw = () => {
    const v0 = a.v, ac = b.v, v = v0 + ac * t, x = v0 * t + .5 * ac * t * t, cx = clamp(X(x), 30, SW - 30), dir = v < -.05 || (Math.abs(v) <= .05 && ac < 0) ? -1 : 1;
    S.stage.innerHTML = svg(SW, 310, line(10, 92, SW - 10, 92, C.ink, 3) + line(H, 86, H, 98, C.ink, 2) + text(H, 112, "0", { s: 12, c: C.dim }) + car(cx, 91, dir, "var(--c-x)") + arrow(cx, 50, cx + clamp(v * 4, -120, 120), 50, C.v, 5) + (Math.abs(v) > 1 ? text(cx + clamp(v * 4, -120, 120) + Math.sign(v) * 12, 55, "v", { c: C.v, s: 16, w: 800, i: 1 }) : "") + arrow(cx, 28, cx + ac * 16, 28, C.a, 5) + (Math.abs(ac) > .2 ? text(cx + ac * 16 + Math.sign(ac) * 12, 33, "a", { c: C.a, s: 16, w: 800, i: 1 }) : "") + A.body + curve(A, u => clamp(v0 + ac * u, -30, 30), 0, 8, "var(--line)", 3) + curve(A, u => clamp(v0 + ac * u, -30, 30), 0, Math.max(t, .01), C.v, 3) + dot(A, t, clamp(v, -30, 30)));
    S.reads([["$t$", f(t) + " s"], ["$v$", f(v) + " m/s", C.v], ["$a$", f(ac) + " m/s²", C.a], ["مقدار السرعة", f(Math.abs(v)) + " m/s"]]);
    S.msg(Math.abs(ac) < .05 ? "التسارع صفر: السرعة ثابتة." : Math.abs(v) < .4 ? "<b>توقف لحظي:</b> السرعة صفر، لكن التسارع ليس صفرًا، ولذلك سيغيّر اتجاهه." : v * ac > 0 ? `$v$ و $a$ <b>بالإشارة نفسها</b>: يزداد مقدار السرعة${v < 0 ? "، مع أن التسارع سالب" : ""}.` : `$v$ و $a$ <b>بإشارتين مختلفتين</b>: يتباطأ${ac > 0 ? "، مع أن التسارع موجب" : ""}.`);
    host.dispatchEvent(new CustomEvent("tex"));
  };
  const z = () => { S.stop(); t = 0; draw(); }, a = S.slider("السرعة الابتدائية $v_0$", -12, 12, 1, 8, "m/s", z), b = S.slider("التسارع $a$", -3, 3, .5, -2, "m/s²", z);
  S.btn("شغّل", () => S.run(u => { t = Math.min(u, 8); draw(); return t < 8; }), "gold"); S.btn("إعادة", z); draw();
};

/* 5 — area under v–t */
SIMS.area = host => {
  const S = frame(host), init = [[0, 0], [1, 10], [2, 10], [3, -10], [4, -10], [5, 0], [6, 5]]; let p = init.map(q => [...q]), k = -1;
  const A = axes({ w: SW, h: 290, x: [0, 6], y: [-12, 12], xt: [0, 1, 2, 3, 4, 5, 6], yt: [-10, -5, 0, 5, 10], xl: "t (s)", yl: "v (m/s)", yc: C.v });
  const vat = t => { const i = clamp(Math.floor(t), 0, 5); return p[i][1] + (p[i + 1][1] - p[i][1]) * (t - i); };
  const draw = () => {
    const T = a.v, N = Math.max(2, Math.round(T * 60)); let P = 0, M = 0, up = [[0, 0]], dn = [[0, 0]];
    for (let i = 0; i <= N; i++) { const t = T * i / N, v = vat(t); up.push([t, Math.max(v, 0)]); dn.push([t, Math.min(v, 0)]); if (i) { const vm = vat(T * (i - .5) / N) * T / N; vm > 0 ? P += vm : M -= vm; } }
    up.push([T, 0]); dn.push([T, 0]);
    S.stage.innerHTML = svg(SW, 290, A.body + area(A, up, "var(--c-v)") + area(A, dn, "var(--c-a)") + poly(A, p, C.v) + line(A.X(T), A.Y(-12), A.X(T), A.Y(12), C.gold, 2, 'stroke-dasharray="5 5"') + p.map(q => dot(A, ...q, C.gold, 8)).join(""));
    S.reads([["المساحة فوق المحور", "+" + f(P) + " m", C.v], ["المساحة تحت المحور", (M > .05 ? "−" : "") + f(M) + " m", C.a], ["الإزاحة = الجمع بالإشارات", f(P - M) + " m"], ["المسافة = جمع المقدارين", f(P + M) + " m"]]);
    S.msg("اسحب النقاط الذهبية لتغيير الرسم، وحرّك الشريط لتغيير نهاية الفترة. ما تحت المحور يُطرح من الإزاحة ويُجمع في المسافة.");
    host.dispatchEvent(new CustomEvent("tex"));
  };
  const a = S.slider("من $t=0$ إلى", .1, 6, .1, 3, "s", draw);
  S.drag((px, py, st) => { if (st) { k = p.findIndex(q => Math.abs(A.X(q[0]) - px) < 38); if (k < 0) return false; } p[k][1] = clamp(Math.round(12 - (py - 26) / (290 - 60) * 24), -12, 12); draw(); });
  S.btn("أرجع رسم الاختبار", () => { p = init.map(q => [...q]); a.v = 3; draw(); }); draw();
};

/* 6 — equation chooser */
SIMS.choose = host => {
  const Q = { x: "x-x_0", v0: "v_0", v: "v", a: "a", t: "t" }, EQ = { x: "v=v_0+at", v: "x-x_0=v_0t+\\tfrac{1}{2}at^2", t: "v^2=v_0^2+2a(x-x_0)", a: "x-x_0=\\tfrac{1}{2}(v_0+v)\\,t", v0: "x-x_0=vt-\\tfrac{1}{2}at^2" }; let st = { x: 0, v0: 1, v: 0, a: 1, t: 1 };
  st = { x: 2, v0: 1, v: 0, a: 1, t: 1 };
  host.innerHTML = `<div class="sim"><p class="simhint">اضغط كل كمية حتى تصل إلى حالتها في سؤالك.</p><div class="chs"></div><div class="chres"></div></div>`;
  const N = ["غير مذكورة", "معطاة", "المطلوبة"];
  const draw = () => {
    host.querySelector(".chs").innerHTML = Object.keys(Q).map(k => `<button type="button" class="ch s${st[k]}" data-k="${k}"><b>$${Q[k]}$</b><small>${N[st[k]]}</small></button>`).join("");
    const miss = Object.keys(st).filter(k => st[k] === 0), ask = Object.keys(st).filter(k => st[k] === 2);
    host.querySelector(".chres").innerHTML = ask.length !== 1 ? "<p>حدّد كمية <b>مطلوبة</b> واحدة فقط.</p>" : miss.length === 1 ? `<p>الكمية غير المذكورة هي $${Q[miss[0]]}$، فاختر المعادلة التي لا تحتوي عليها:</p><div class="key">$$${EQ[miss[0]]}$$</div>` : miss.length === 0 ? "<p>كل الكميات معروفة، فأي معادلة تحتوي على المطلوب تكفي.</p>" : "<p>المعطيات أقل من ثلاث. ابحث عن معلومة مخفية في السؤال مثل <b dir='ltr'>from rest</b> أي $v_0=0$.</p>";
    host.dispatchEvent(new CustomEvent("tex"));
  };
  host.addEventListener("click", e => { const b = e.target.closest(".ch"); if (b) { st[b.dataset.k] = (st[b.dataset.k] + 1) % 3; draw(); } }); draw();
};

/* 7 — three linked graphs */
SIMS.kin = host => {
  const S = frame(host); let t = 0;
  const draw = () => {
    const v0 = a.v, ac = b.v, X = u => v0 * u + .5 * ac * u * u, V = u => v0 + ac * u, T = 10, xs = Array.from({ length: 51 }, (_, i) => X(i / 5)), step = r => { const p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 5, 10].map(m => m * p).find(s => r / s <= 4) || p * 10; };
    const rng = a => { let lo = Math.min(0, ...a), hi = Math.max(0, ...a); if (hi - lo < 1) hi = lo + 1; const s = step(hi - lo); lo = Math.floor(lo / s) * s; hi = Math.ceil(hi / s) * s; return [[lo, hi], Array.from({ length: Math.round((hi - lo) / s) + 1 }, (_, i) => lo + i * s)]; };
    const [xr, xt] = rng(xs), [vr, vt] = rng([V(0), V(T)]), g = (i, y, yt, yl, yc) => axes({ w: M ? 360 : 213, h: M ? 180 : 210, ox: M ? 0 : i * 213, oy: 84 + (M ? i * 180 : 0), x: [0, 10], y, yt, xt: [0, 5, 10], xl: "t", yl, yc, xtb: 1 });
    const P = g(0, xr, xt, "x (m)", C.x), Q = g(1, vr, vt, "v (m/s)", C.v), R = g(2, [-4, 4], [-4, -2, 0, 2, 4], "a (m/s²)", C.a), PX = 40 + (X(t) - xr[0]) / (xr[1] - xr[0]) * (SW - 80);
    S.stage.innerHTML = svg(SW, M ? 630 : 300, line(20, 62, SW - 20, 62, C.ink, 3) + car(PX, 61, V(t) < 0 ? -1 : 1, "var(--c-x)") + arrow(PX, 22, PX + clamp(V(t) * 2.4, -90, 90), 22, C.v, 4) + P.body + Q.body + R.body + curve(P, X, 0, T, "var(--line)") + curve(P, X, 0, Math.max(t, .01), C.x) + curve(Q, V, 0, T, "var(--line)") + curve(Q, V, 0, Math.max(t, .01), C.v) + poly(R, [[0, ac], [10, ac]], C.a) + dot(P, t, X(t)) + dot(Q, t, V(t)) + dot(R, t, ac));
    S.reads([["$x$", f(X(t)) + " m", C.x], ["$v$", f(V(t)) + " m/s", C.v], ["$a$", f(ac) + " m/s²", C.a]]);
    S.msg("ميل رسم $x$ عند أي لحظة يساوي قيمة $v$، وميل رسم $v$ يساوي قيمة $a$. غيّر القيم وراقب كيف تتغير الرسوم الثلاثة معًا."); host.dispatchEvent(new CustomEvent("tex"));
  };
  const a = S.slider("$v_0$", -10, 20, 1, 10, "m/s", () => draw()), b = S.slider("$a$", -4, 4, .5, 2, "m/s²", () => draw()), c = S.slider("الزمن $t$", 0, 10, .1, 0, "s", v => { S.stop(); t = v; draw(); });
  S.btn("شغّل", () => S.run(u => { t = Math.min(u * 1.6, 10); c.v = t; draw(); return t < 10; }), "gold"); draw();
};

/* 8 — chase */
SIMS.chase = host => {
  const S = frame(host); let t = 0;
  const draw = () => {
    const g = a.v, v = b.v, ac = c.v, B = u => .5 * ac * u * u, K = u => v * u - g, D = v * v - 2 * ac * g, t1 = D >= 0 ? (v - Math.sqrt(D)) / ac : null, t2 = D >= 0 ? (v + Math.sqrt(D)) / ac : null, T = 16, A = axes({ w: SW, h: 230, oy: 74, x: [0, T], y: [-150, 300], xt: [0, 2, 4, 6, 8, 10, 12, 14, 16], yt: [-100, 0, 100, 200, 300], xl: "t (s)", yl: "x (m)", xtb: 1 }), X = x => clamp(30 + (x + 150) / 450 * (SW - 60), 20, SW - 20), cl = u => clamp(u, -150, 300);
    S.stage.innerHTML = svg(SW, 310, line(20, 56, SW - 20, 56, C.ink, 3) + car(X(B(t)), 55, 1, "var(--c-x)") + `<g transform="translate(${X(K(t))} 55) scale(.82)">${bike(0, 0, 1, "var(--c-a)")}</g>` + A.body + curve(A, u => cl(B(u)), 0, T, C.x) + curve(A, u => cl(K(u)), 0, T, C.a) + (t1 != null ? dot(A, t1, cl(B(t1)), C.gold, 7) + (t2 < T ? dot(A, t2, cl(B(t2)), C.dim, 6) : "") : "") + line(A.X(t), A.Y(-150), A.X(t), A.Y(300), C.gold, 2, 'stroke-dasharray="5 5"'));
    S.reads([["موضع الحافلة", f(B(t)) + " m", C.x], ["موضع الدرّاج", f(K(t)) + " m", C.a], ["زمن اللقاء الأول", t1 == null ? "—" : f(t1) + " s"], ["زمن اللقاء الثاني", t2 == null ? "—" : f(t2) + " s"]]);
    S.msg(D < 0 ? "<b>لا يلتقيان:</b> المميز سالب، فسرعة الدرّاج لا تكفي للحاق بالحافلة." : "اللقاء الأول: الدرّاج يلحق بالحافلة ويتجاوزها. اللقاء الثاني: الحافلة تتسارع فتلحق به."); host.dispatchEvent(new CustomEvent("tex"));
  };
  const a = S.slider("المسافة بينهما", 20, 140, 1, 96, "m", draw), b = S.slider("سرعة الدرّاج", 8, 26, 1, 20, "m/s", draw), c = S.slider("تسارع الحافلة", 1, 4, .5, 2, "m/s²", draw);
  S.btn("شغّل", () => S.run(u => { t = Math.min(u * 2, 15); draw(); return t < 15; }), "gold"); draw();
};

/* 9 — free fall */
SIMS.fall = host => {
  const S = frame(host); let t = 0;
  const G = [["الأرض", 9.8], ["القمر", 1.6]]; let gi = 0;
  const draw = () => {
    const y0 = a.v, v0 = b.v, g = G[gi][1], Y = u => y0 + v0 * u - .5 * g * u * u, V = u => v0 - g * u, T = Math.max((v0 + Math.sqrt(v0 * v0 + 2 * g * y0)) / g, .05), H = v0 > 0 ? y0 + v0 * v0 / 2 / g : y0, top = Math.max(H, 5) * 1.08, tt = Math.min(t, T), py = y => 268 - y / top * 235, st = [1, 2, 5, 10, 20, 50, 100, 200].find(s => top / s <= 5), xs = [.5, 1, 2, 5, 10, 20].find(s => T / s <= (M ? 3 : 6)) || 40, vm = Math.max(Math.abs(V(T)), Math.abs(v0), 5), vs = [2, 5, 10, 20, 50].find(s => vm / s <= 3);
    let s = line(20, 270, 190, 270, C.ink, 4) + (y0 > 0 ? `<rect x="26" y="${py(y0)}" width="62" height="${270 - py(y0)}" fill="var(--paper-2)" stroke="var(--line)"/>` : "");
    for (let u = 0; u <= tt + 1e-6; u += T > 14 ? 2 : T < 2.5 ? .25 : .5) s += `<circle cx="112" cy="${py(Math.max(Y(u), 0)) - 7}" r="4" fill="var(--c-x)" opacity=".3"/>`;
    const cy = py(Math.max(Y(tt), 0)) - 7, vv = V(tt); s += arrow(134, cy, 134, cy - clamp(vv / vm * 62, -62, 62), C.v, 5) + (Math.abs(vv) > vm * .12 ? text(149, cy - clamp(vv / vm * 40, -40, 40) + 5, "v", { c: C.v, s: 16, w: 800, i: 1 }) : "") + arrow(166, cy, 166, cy + 34, C.a, 5) + text(181, cy + 22, "a", { c: C.a, s: 16, w: 800, i: 1 }) + `<circle cx="112" cy="${cy}" r="8" fill="var(--c-x)"/>`;
    const tk = (m, k) => Array.from({ length: Math.floor(m / k) + 1 }, (_, i) => +(i * k).toFixed(2)), A = axes({ w: M ? 195 : 220, h: 290, ox: M ? 185 : 200, x: [0, T], y: [0, top], xt: tk(T, xs), yt: tk(top, st), xl: "t (s)", yl: "y (m)", yc: C.x }), B = axes({ w: M ? 370 : 220, h: M ? 230 : 290, ox: M ? 0 : 420, oy: M ? 300 : 0, x: [0, T], y: [-vm, vm], xt: tk(T, xs), yt: tk(vm, vs).flatMap(q => q ? [q, -q] : [0]), xl: "t (s)", yl: "v (m/s)", yc: C.v });
    s += A.body + B.body + curve(A, u => Math.max(Y(u), 0), 0, T, "var(--line)") + curve(A, u => Math.max(Y(u), 0), 0, Math.max(tt, .01), C.x) + curve(B, V, 0, T, "var(--line)") + curve(B, V, 0, Math.max(tt, .01), C.v) + dot(A, tt, Math.max(Y(tt), 0)) + dot(B, tt, vv);
    S.stage.innerHTML = svg(M ? 380 : 640, M ? 535 : 300, s); S.reads([["$t$", f(tt, 2) + " s"], ["$y$", f(Math.max(Y(tt), 0)) + " m", C.x], ["$v$", f(vv) + " m/s", C.v], ["$a$", "−" + g + " m/s²", C.a], ["أقصى ارتفاع", f(H) + " m"], ["زمن الوصول إلى الأرض", f(T, 2) + " s"]]);
    S.msg(v0 > 0 && Math.abs(vv) < vm * .06 ? "<b>عند القمة:</b> السرعة صفر، والتسارع ما زال نحو الأسفل بالقيمة نفسها." : "سهم التسارع لا يتغير أبدًا، لا في الصعود ولا في القمة ولا في الهبوط."); host.dispatchEvent(new CustomEvent("tex"));
  };
  const z = () => { S.stop(); t = 0; draw(); }, a = S.slider("ارتفاع البداية $y_0$", 0, 100, 1, 0, "m", z), b = S.slider("السرعة الابتدائية $v_0$", -20, 30, .5, 24.5, "m/s", z);
  S.btn("شغّل", () => { const g = G[gi][1], T = (b.v + Math.sqrt(b.v ** 2 + 2 * g * a.v)) / g, k = Math.max(1, T / 6); S.run(u => { t = u * k; draw(); return t < T; }); }, "gold");
  const gb = S.btn("الكوكب: الأرض", () => { gi = 1 - gi; gb.textContent = "الكوكب: " + G[gi][0]; z(); }); S.btn("إعادة", z); draw();
};
