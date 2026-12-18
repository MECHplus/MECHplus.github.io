(() => {
const C = { ink: "var(--ink)", ink2: "var(--ink-2)", line: "var(--line)", grid: "var(--line)", gold: "#E6A23C", blue: "#3D6A9E", red: "#C0522B", green: "#5E8C61", steel: "#8C959E", paper: "var(--paper-2)" };
const f = (v, d = 2) => (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(d) : (+v).toFixed(d));

function ui(host, ctx, opts) {
  host.innerHTML = `<div class="simbox"><div class="simctl"></div><div class="simout"><div class="simsvg"></div><div class="read"></div><div class="extra"></div></div></div>`;
  return { ctl: host.querySelector(".simctl"), out: host.querySelector(".simsvg"), read: host.querySelector(".read"), extra: host.querySelector(".extra") };
}
function slider(parent, label, min, max, step, val, fmt, cb) {
  const l = document.createElement("label"); l.className = "sl";
  l.innerHTML = `<span>${label} <b></b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const i = l.querySelector("input"), b = l.querySelector("b");
  const upd = () => { b.textContent = fmt(+i.value); cb && cb(); };
  i.addEventListener("input", upd); parent.appendChild(l); b.textContent = fmt(+val);
  return { get v() { return +i.value; }, set v(x) { i.value = x; b.textContent = fmt(+x); } };
}
function select(parent, label, items, cb) {
  const l = document.createElement("label"); l.className = "sl";
  l.innerHTML = `<span>${label}</span><select>${items.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>`;
  const s = l.querySelector("select"); s.addEventListener("change", () => cb && cb()); parent.appendChild(l);
  return { get v() { return s.value; }, set v(x) { s.value = x; } };
}
function button(parent, text, cb, cls = "btn ghost") { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; b.onclick = cb; parent.appendChild(b); return b; }
function readout(el, items) { el.innerHTML = items.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join(""); }

// generic chart (returns svg string)
function chart({ w = 560, h = 300, x0, x1, y0, y1, xl = "", yl = "", series = [], vlines = [], hlines = [], nx = 6, ny = 5 }) {
  const L = 56, R = 16, Tp = 14, B = 42, W = w - L - R, H = h - Tp - B;
  const X = x => L + (x - x0) / (x1 - x0) * W, Y = y => Tp + H - (y - y0) / (y1 - y0) * H;
  let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="11" direction="ltr">`;
  for (let i = 0; i <= nx; i++) { const xv = x0 + (x1 - x0) * i / nx; s += `<line x1="${X(xv)}" y1="${Tp}" x2="${X(xv)}" y2="${Tp + H}" stroke="${C.grid}" stroke-width=".6"/><text x="${X(xv)}" y="${Tp + H + 14}" text-anchor="middle" fill="${C.ink2}">${+xv.toPrecision(3)}</text>`; }
  for (let i = 0; i <= ny; i++) { const yv = y0 + (y1 - y0) * i / ny; s += `<line x1="${L}" y1="${Y(yv)}" x2="${L + W}" y2="${Y(yv)}" stroke="${C.grid}" stroke-width=".6"/><text x="${L - 6}" y="${Y(yv) + 4}" text-anchor="end" fill="${C.ink2}">${+yv.toPrecision(3)}</text>`; }
  s += `<rect x="${L}" y="${Tp}" width="${W}" height="${H}" fill="none" stroke="${C.ink2}" stroke-width="1"/>`;
  s += `<text x="${L + W / 2}" y="${h - 6}" text-anchor="middle" fill="${C.ink}" font-weight="700">${xl}</text>`;
  s += `<text transform="translate(14 ${Tp + H / 2}) rotate(-90)" text-anchor="middle" fill="${C.ink}" font-weight="700">${yl}</text>`;
  s += `<defs><clipPath id="cp${w}${h}"><rect x="${L}" y="${Tp}" width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#cp${w}${h})">`;
  vlines.forEach(([xv, col, dash]) => (s += `<line x1="${X(xv)}" y1="${Tp}" x2="${X(xv)}" y2="${Tp + H}" stroke="${col}" stroke-width="1.4" stroke-dasharray="${dash || "5 4"}"/>`));
  hlines.forEach(([yv, col, dash]) => (s += `<line x1="${L}" y1="${Y(yv)}" x2="${L + W}" y2="${Y(yv)}" stroke="${col}" stroke-width="1.4" stroke-dasharray="${dash || "5 4"}"/>`));
  series.forEach(sr => {
    if (sr.line) s += `<polyline fill="none" stroke="${sr.color}" stroke-width="${sr.width || 2.4}" stroke-dasharray="${sr.dash || ""}" points="${sr.pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(" ")}"/>`;
    if (sr.dots) sr.pts.forEach(([a, b]) => (s += `<circle cx="${X(a)}" cy="${Y(b)}" r="${sr.r || 4.5}" fill="${sr.color}"/>`));
    if (sr.err) sr.pts.forEach(([a, b], i) => (s += `<line x1="${X(a)}" y1="${Y(b - sr.err[i])}" x2="${X(a)}" y2="${Y(b + sr.err[i])}" stroke="${sr.color}" stroke-width="1.4"/>`));
  });
  return s + "</g></svg>";
}
function fit(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
  const m = sxy / sxx; return { m, c: my - m * mx, mx, my };
}
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); const r = v / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p; };

const S = {};

// ===== P1 E1 graph plotting
S.graph = (host, { AR, T }) => {
  const u = ui(host);
  u.ctl.innerHTML = `<p class="note">${T("عدّل البيانات (زمن، سرعة) في كل سطر ثم شاهد الجراف وخط أفضل مطابقة.", "Edit the data (time, velocity) one pair per line and watch the graph and best-fit line.")}</p>
   <textarea rows="9" dir="ltr" style="width:100%;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px;font:15px/1.5 ui-monospace,monospace">1, 4.6\n3, 12.4\n5, 24.8\n7, 34.5\n9, 39.6\n11, 49.8\n13, 62.0\n15, 75.0</textarea>`;
  const ta = u.ctl.querySelector("textarea"); ta.addEventListener("input", draw);
  const mode = select(u.ctl, T("طريقة الرسم", "Plot style"), [["fit", T("خط أفضل مطابقة (صحيح)", "Best-fit line (correct)")], ["join", T("توصيل النقاط (خطأ)", "Joining the dots (wrong)")]], draw);
  function draw() {
    const pts = ta.value.split(/\n/).map(l => l.split(/[,\s;]+/).map(Number)).filter(p => p.length >= 2 && isFinite(p[0]) && isFinite(p[1]));
    if (pts.length < 2) return;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const F = fit(xs, ys);
    const x1 = nice(Math.max(...xs) * 1.1), y1 = nice(Math.max(...ys, F.m * x1 + F.c) * 1.05), y0 = Math.min(0, nice(Math.abs(Math.min(...ys, F.c))) * Math.sign(Math.min(...ys, F.c)));
    const series = [{ pts, color: C.ink, dots: true }];
    if (mode.v === "fit") series.push({ pts: [[0, F.c], [x1, F.m * x1 + F.c]], color: C.gold, line: true }, { pts: [[F.mx, F.my]], color: C.red, dots: true, r: 6 });
    else series.push({ pts: [...pts].sort((a, b) => a[0] - b[0]), color: C.red, line: true });
    u.out.innerHTML = chart({ x0: 0, x1, y0, y1, xl: "Time t (s)", yl: "Velocity v (m/s)", series });
    readout(u.read, [[T("الميل (التسارع)", "slope (acceleration)"), `${f(F.m, 3)} m/s²`], [T("المقطع (v₀)", "intercept (v₀)"), `${f(F.c, 2)} m/s`], [T("النقطة المتوسطة", "mean point"), `(${f(F.mx, 1)}, ${f(F.my, 2)})`], [T("المعادلة", "equation"), `y = ${f(F.m, 3)}x ${F.c < 0 ? "−" : "+"} ${f(Math.abs(F.c), 2)}`]]);
    u.extra.innerHTML = mode.v === "join" ? `<p class="bad-t">${T("هذا الجراف غير صحيح: يجب رسم خط أفضل مطابقة واحد.", "This graph is NOT correct: draw a single best-fit line.")}</p>` : `<p class="note">${T("لاحظ أن الخط يمر دائمًا بالنقطة المتوسطة الحمراء.", "Notice the line always passes through the red mean point.")}</p>`;
  }
  draw();
};

// ===== P1 E2 vernier & micrometer
function vernierSVG(r) {
  const lo = Math.max(0, Math.floor(r) - 6), hi = lo + 58, ppm = 10, W = (hi - lo) * ppm + 40, x = mm => 20 + (mm - lo) * ppm;
  let s = `<svg viewBox="0 0 ${W} 150" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" direction="ltr"><rect x="8" y="20" width="${W - 16}" height="62" rx="4" fill="#e7e9ec" stroke="#9aa2aa"/><text x="14" y="15" font-size="11" fill="#5b6772" font-weight="700">MAIN SCALE (mm)</text>`;
  for (let mm = lo; mm <= hi; mm++) { const h = mm % 10 === 0 ? 26 : mm % 5 === 0 ? 19 : 13; s += `<line x1="${x(mm)}" y1="${82 - h}" x2="${x(mm)}" y2="82" stroke="#26323e"/>`; if (mm % 10 === 0) s += `<text x="${x(mm)}" y="48" font-size="13" text-anchor="middle" fill="#26323e" font-weight="700">${mm / 10}</text>`; }
  s += `<rect x="${x(r) - 12}" y="82" width="${49 * ppm + 24}" height="58" rx="4" fill="#cfd5db" stroke="#7a838c"/>`;
  for (let k = 0; k <= 50; k++) { const xx = x(r + k * 0.98), h = k % 5 === 0 ? 22 : 13; s += `<line x1="${xx}" y1="82" x2="${xx}" y2="${82 + h}" stroke="#26323e"/>`; if (k % 5 === 0) s += `<text x="${xx}" y="118" font-size="11.5" text-anchor="middle" fill="#26323e" font-weight="700">${k / 5}</text>`; }
  return s + `<text x="${x(r + 49) - 8}" y="134" font-size="9.5" text-anchor="end" fill="#5b6772">VERNIER (0.02 mm)</text></svg>`;
}
function microSVG(r) {
  const ppm = 34, x0 = 40, edge = x0 + r * ppm;
  let s = `<svg viewBox="0 0 450 176" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" direction="ltr"><rect x="20" y="62" width="${edge - 20}" height="76" fill="#e7e9ec" stroke="#9aa2aa"/><line x1="20" y1="100" x2="${edge}" y2="100" stroke="#26323e" stroke-width="1.6"/>`;
  for (let mm = 0; mm <= Math.floor(r); mm++) { const xx = x0 + mm * ppm; s += `<line x1="${xx}" y1="78" x2="${xx}" y2="100" stroke="#26323e" stroke-width="1.3"/>`; if (mm % 5 === 0) s += `<text x="${xx}" y="74" font-size="13" text-anchor="middle" font-weight="700" fill="#26323e">${mm}</text>`; }
  for (let h = 0.5; h < r; h += 1) s += `<line x1="${x0 + h * ppm}" y1="100" x2="${x0 + h * ppm}" y2="120" stroke="#26323e" stroke-width="1.3"/>`;
  s += `<rect x="${edge}" y="30" width="90" height="140" rx="6" fill="#d5dadf" stroke="#7a838c"/>`;
  const frac = Math.round((r % 0.5) * 100);
  for (let n = frac - 8; n <= frac + 8; n++) { const y = 100 - (n - frac) * 7.5, nn = ((n % 50) + 50) % 50, L = nn % 5 === 0 ? 26 : 15; s += `<line x1="${edge}" y1="${y}" x2="${edge + L}" y2="${y}" stroke="#26323e" stroke-width="1.1"/>`; if (nn % 5 === 0) s += `<text x="${edge + 34}" y="${y + 4.5}" font-size="12.5" font-weight="700" fill="#26323e">${nn}</text>`; }
  return s + "</svg>";
}
S.measure = (host, { T }) => {
  const u = ui(host);
  const tool = select(u.ctl, T("الأداة", "Instrument"), [["v", T("الورنية (0.02 mm)", "Vernier calliper (0.02 mm)")], ["m", T("الميكرومتر (0.01 mm)", "Micrometer (0.01 mm)")]], () => { val.v = tool.v === "v" ? 23.46 : 5.78; draw(); });
  const val = slider(u.ctl, T("طول الجسم", "Object size"), 0.5, 70, 0.01, 23.46, v => `${v.toFixed(2)} mm`, draw);
  const show = select(u.ctl, T("الإجابة", "Answer"), [["hide", T("مخفية (اختبر نفسك)", "Hidden (test yourself)")], ["show", T("ظاهرة", "Shown")]], draw);
  const q = document.createElement("div"); q.className = "quiz"; u.extra.appendChild(q);
  q.innerHTML = `<input type="text" inputmode="decimal" placeholder="mm"><span></span>`;
  const inp = q.querySelector("input"), msg = q.querySelector("span");
  button(q, T("تحقق", "Check"), check, "btn"); button(q, T("قراءة عشوائية", "Random reading"), rnd);
  function rv() { let r = val.v; if (tool.v === "m") r = Math.min(r, 9.99); r = tool.v === "v" ? Math.round(r / 0.02) * 0.02 : Math.round(r * 100) / 100; return r; }
  function draw() {
    const r = rv(); u.out.innerHTML = tool.v === "v" ? vernierSVG(r) : microSVG(r);
    if (show.v === "show") {
      if (tool.v === "v") { const k = Math.round((r - Math.floor(r)) / 0.02); readout(u.read, [[T("المسطرة الرئيسية", "main scale"), `${Math.floor(r)} mm`], [T("الخط المنطبق", "coinciding line"), `${k} × 0.02 = ${(k * 0.02).toFixed(2)} mm`], [T("القراءة", "reading"), `${r.toFixed(2)} mm`]]); }
      else { const half = r % 1 >= 0.5, fr = Math.round((r % 0.5) * 100); readout(u.read, [[T("علامات الملّيمتر", "mm marks"), `${Math.floor(r)} mm`], [T("نصف الملّيمتر", "half mm"), half ? "+0.5 mm" : "—"], [T("الأسطوانة", "thimble"), `${fr} × 0.01 = ${(fr / 100).toFixed(2)} mm`], [T("القراءة", "reading"), `${r.toFixed(2)} mm`]]); }
    } else u.read.innerHTML = `<div><small>${T("اقرأ القراءة واكتبها بالأسفل", "Read the scale and type your answer below")}</small><b>? mm</b></div>`;
    msg.textContent = ""; inp.value = "";
  }
  function check() { const a = parseFloat(inp.value.replace(",", ".")), r = rv(); msg.className = Math.abs(a - r) < 0.006 ? "ok-t" : "bad-t"; msg.textContent = Math.abs(a - r) < 0.006 ? T("صحيح ✔", "Correct ✔") : `${T("غير صحيح، القراءة", "Not quite, the reading is")} ${r.toFixed(2)} mm`; }
  function rnd() { val.v = tool.v === "v" ? +(2 + Math.random() * 65).toFixed(2) : +(1 + Math.random() * 8.9).toFixed(2); show.v = "hide"; draw(); }
  draw();
};

// ===== P1 E3 free fall
S.freefall = (host, { T }) => {
  const u = ui(host);
  const g = slider(u.ctl, T("التسارع الحقيقي (مع الاحتكاك)", "True acceleration (with friction)"), 8.6, 9.8, 0.05, 9.6, v => `${v.toFixed(2)} m/s²`, draw);
  const v0 = slider(u.ctl, T("السرعة عند نقطة البداية v₀", "Speed at the start dot v₀"), 0, 1.2, 0.05, 0.6, v => `${v.toFixed(2)} m/s`, draw);
  const fq = select(u.ctl, T("تردد المؤقت", "Timer frequency"), [["50", "50 Hz"], ["100", "100 Hz"]], draw);
  function draw() {
    const fr = +fq.v, dt = 1 / fr, N = 10;
    const ys = Array.from({ length: N }, (_, k) => { const t = (k + 1) * dt; return (v0.v * t + 0.5 * g.v * t * t) * 100; });
    const ts = ys.map((_, k) => (k + 1) * dt), yt = ys.map((y, k) => y / ts[k]);
    const F = fit(ts, yt);
    const tape = `<svg viewBox="0 0 560 70" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="10" direction="ltr"><rect x="10" y="20" width="540" height="30" fill="#f5efe0" stroke="#c9b98f"/>` +
      [0, ...ys].map((y, k) => `<circle cx="${20 + y / ys[N - 1] * 520}" cy="35" r="3.2" fill="#26323e"/>${k % 2 === 0 ? `<text x="${20 + y / ys[N - 1] * 520}" y="64" text-anchor="middle" fill="#5b6772">${k}</text>` : ""}`).join("") + `</svg>`;
    u.out.innerHTML = tape + chart({ h: 260, x0: 0, x1: ts[N - 1] * 1.1, y0: 0, y1: nice(Math.max(...yt) * 1.15), xl: "t (s)", yl: "y/t (cm/s)", series: [{ pts: ts.map((t, k) => [t, yt[k]]), color: C.ink, dots: true }, { pts: [[0, F.c], [ts[N - 1] * 1.1, F.m * ts[N - 1] * 1.1 + F.c]], color: C.gold, line: true }] });
    readout(u.read, [[T("الزمن بين نقطتين", "time between dots"), `${dt.toFixed(2)} s`], [T("الميل", "slope"), `${f(F.m, 1)} cm/s²`], ["g = 2 × slope", `${f(2 * F.m, 1)} cm/s²`], [T("المقطع v₀", "intercept v₀"), `${f(F.c, 1)} cm/s`], [T("الفرق عن 980", "% diff from 980"), `${f(Math.abs(980 - 2 * F.m) / 9.8, 1)} %`]]);
    u.extra.innerHTML = `<p class="note">${T("المسافات بين النقاط تزداد لأن الجسم يتسارع. الاحتكاك يقلل g المقيسة عن 9.8 m/s².", "Dot spacing grows because the body accelerates. Friction lowers the measured g below 9.8 m/s².")}</p>`;
  }
  draw();
};

// ===== P1 E4 Hooke
S.hooke = (host, { T }) => {
  const u = ui(host);
  const k = slider(u.ctl, T("ثابت النابض k", "Spring constant k"), 5, 40, 0.5, 12.5, v => `${v.toFixed(1)} N/m`, draw);
  const m = slider(u.ctl, T("الكتلة المضافة", "Added mass"), 0, 300, 10, 120, v => `${v} g`, draw);
  function draw() {
    const x = m.v / 1000 * 9.8 / k.v * 1000; // mm
    const top = 20, L0 = 90, Lx = L0 + Math.min(x, 260) * 0.55, coils = 14;
    let sp = `M80 ${top + 10}`; for (let i = 0; i <= coils; i++) sp += ` L${i % 2 ? 66 : 94} ${top + 10 + (Lx - 10) * i / coils}`;
    const svg = `<svg viewBox="0 0 160 330" xmlns="http://www.w3.org/2000/svg" direction="ltr"><rect x="20" y="8" width="120" height="10" fill="#9aa2aa"/><path d="${sp}" fill="none" stroke="${C.ink}" stroke-width="2.2"/>
      <rect x="60" y="${top + Lx}" width="40" height="${16 + m.v / 12}" rx="4" fill="${C.gold}"/><text x="80" y="${top + Lx + 13}" text-anchor="middle" font-size="10" font-weight="700" fill="#26303B">${m.v} g</text>
      <line x1="120" y1="${top + L0}" x2="120" y2="${top + Lx}" stroke="${C.red}" stroke-width="2"/><text x="124" y="${top + (L0 + Lx) / 2}" font-size="10" fill="${C.red}">x</text></svg>`;
    const ms = Array.from({ length: 11 }, (_, i) => i * 30), sl = 9.8 / k.v;
    u.out.innerHTML = `<div style="display:grid;grid-template-columns:120px 1fr;gap:10px;align-items:center">${svg}${chart({ x0: 0, x1: 300, y0: 0, y1: nice(300 * sl * 1.05), xl: "m (g)", yl: "x (mm)", series: [{ pts: [[0, 0], [300, 300 * sl]], color: C.gold, line: true }, { pts: [[m.v, x]], color: C.red, dots: true, r: 6 }, { pts: ms.map(v => [v, v * sl]), color: C.ink, dots: true, r: 3 }] })}</div>`;
    readout(u.read, [[T("الاستطالة", "extension"), `${f(x, 1)} mm`], [T("القوة mg", "force mg"), `${f(m.v / 1000 * 9.8, 3)} N`], [T("الميل g/k", "slope g/k"), `${f(sl, 4)} mm/g`], ["k = g / slope", `${f(k.v, 1)} N/m`]]);
  }
  draw();
};

// ===== P1 E5 centre of mass
S.com = (host, { T }) => {
  const u = ui(host);
  const m1 = slider(u.ctl, T("كتلة المسطرة m₁", "Stick mass m₁"), 50, 300, 5, 130, v => `${v} g`, draw);
  const m2 = slider(u.ctl, T("الكرة + المعجون m₂", "Ball + putty m₂"), 10, 200, 5, 70, v => `${v} g`, draw);
  const x2 = slider(u.ctl, T("موضع الكرة X₂", "Ball position X₂"), 0, 100, 1, 75, v => `${v} cm`, draw);
  function draw() {
    const x1 = 50, M = m1.v + m2.v, X = (m1.v * x1 + m2.v * x2.v) / M, sx = cm => 30 + cm * 5;
    const svg = `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="11" direction="ltr"><rect x="30" y="60" width="500" height="16" rx="3" fill="#e6d3a3" stroke="#a88f55"/>
      ${Array.from({ length: 11 }, (_, i) => `<line x1="${sx(i * 10)}" y1="60" x2="${sx(i * 10)}" y2="70" stroke="#7a6a3f"/><text x="${sx(i * 10)}" y="92" text-anchor="middle" fill="${C.ink2}">${i * 10}</text>`).join("")}
      <circle cx="${sx(x2.v)}" cy="${52 - m2.v / 25}" r="${8 + m2.v / 25}" fill="${C.blue}"/><path d="M${sx(X) - 12} 100 L${sx(X) + 12} 100 L${sx(X)} 78 Z" fill="${C.red}"/>
      <text x="${sx(X)}" y="118" text-anchor="middle" fill="${C.red}" font-weight="700">CM = ${X.toFixed(1)} cm</text><line x1="${sx(50)}" y1="40" x2="${sx(50)}" y2="60" stroke="${C.ink2}" stroke-dasharray="3 3"/></svg>`;
    const pts = Array.from({ length: 7 }, (_, i) => [i * 15 + 5, (m1.v * x1 + m2.v * (i * 15 + 5)) / M]);
    u.out.innerHTML = svg + chart({ h: 240, x0: 0, x1: 100, y0: 20, y1: 80, xl: "X₂ (cm)", yl: "X s-com (cm)", series: [{ pts: [[0, m1.v * x1 / M], [100, (m1.v * x1 + m2.v * 100) / M]], color: C.gold, line: true }, { pts, color: C.ink, dots: true, r: 3 }, { pts: [[x2.v, X]], color: C.red, dots: true, r: 6 }] });
    readout(u.read, [[T("مركز الكتلة", "centre of mass"), `${X.toFixed(2)} cm`], [T("الميل m₂/M", "slope m₂/M"), f(m2.v / M, 3)], [T("المقطع m₁x₁/M", "intercept m₁x₁/M"), `${f(m1.v * x1 / M, 2)} cm`], ["M", `${M} g`]]);
  }
  draw();
};

// ===== P1 E6 pendulum (animated)
S.pendulum = (host, { T }) => {
  const u = ui(host);
  const L = slider(u.ctl, T("الطول L", "Length L"), 0.1, 1.0, 0.05, 0.5, v => `${v.toFixed(2)} m`, draw);
  const pl = select(u.ctl, T("المكان", "Location"), [["9.8", T("الأرض (9.8)", "Earth (9.8)")], ["1.62", T("القمر (1.62)", "Moon (1.62)")], ["24.8", T("المشتري (24.8)", "Jupiter (24.8)")]], draw);
  const th = slider(u.ctl, T("زاوية الإزاحة", "Release angle"), 3, 40, 1, 8, v => `${v}°`, () => {});
  let t0 = performance.now(), raf;
  function draw() {
    const g = +pl.v, T0 = 2 * Math.PI * Math.sqrt(L.v / g);
    const pts = Array.from({ length: 10 }, (_, i) => { const l = (i + 1) / 10; return [l, 4 * Math.PI ** 2 * l / g]; });
    u.extra.innerHTML = chart({ h: 240, x0: 0, x1: 1, y0: 0, y1: nice(4 * Math.PI ** 2 / g * 1.05), xl: "L (m)", yl: "T² (s²)", series: [{ pts: [[0, 0], [1, 4 * Math.PI ** 2 / g]], color: C.gold, line: true }, { pts, color: C.ink, dots: true, r: 3 }, { pts: [[L.v, T0 * T0]], color: C.red, dots: true, r: 6 }] });
    readout(u.read, [["T = 2π√(L/g)", `${T0.toFixed(3)} s`], [T("زمن 20 اهتزازة", "time for 20 swings"), `${(20 * T0).toFixed(2)} s`], ["T²", `${(T0 * T0).toFixed(3)} s²`], [T("الميل 4π²/g", "slope 4π²/g"), `${(4 * Math.PI ** 2 / g).toFixed(3)} s²/m`]]);
    t0 = performance.now();
  }
  function frame(now) {
    if (!host.isConnected) return cancelAnimationFrame(raf);
    const g = +pl.v, w = Math.sqrt(g / L.v), a = th.v * Math.PI / 180 * Math.cos(w * (now - t0) / 1000), len = 40 + L.v * 200;
    const bx = 150 + len * Math.sin(a), by = 20 + len * Math.cos(a);
    u.out.innerHTML = `<svg viewBox="0 0 300 270" style="max-height:300px" xmlns="http://www.w3.org/2000/svg" direction="ltr"><rect x="100" y="10" width="100" height="10" fill="#9aa2aa"/><line x1="150" y1="20" x2="150" y2="${20 + len}" stroke="${C.line}" stroke-dasharray="4 4"/><line x1="150" y1="20" x2="${bx}" y2="${by}" stroke="${C.ink}" stroke-width="2"/><circle cx="${bx}" cy="${by}" r="13" fill="${C.gold}" stroke="#8a6420"/></svg>`;
    raf = requestAnimationFrame(frame);
  }
  draw(); raf = requestAnimationFrame(frame);
};

// ===== P2 E1 errors
S.errors = (host, { T }) => {
  const u = ui(host);
  const A = slider(u.ctl, "A", 1, 10, 0.1, 3.1, v => v.toFixed(2), draw), dA = slider(u.ctl, "ΔA", 0.01, 1, 0.01, 0.2, v => v.toFixed(2), draw);
  const B = slider(u.ctl, "B", 1, 10, 0.1, 2.6, v => v.toFixed(2), draw), dB = slider(u.ctl, "ΔB", 0.01, 1, 0.01, 0.3, v => v.toFixed(2), draw);
  function rnd(v, e) { const p = Math.floor(Math.log10(e)); const ee = +(e / 10 ** p).toFixed(0) * 10 ** p; const d = Math.max(0, -p); return `(${(+v).toFixed(d)} ± ${ee.toFixed(d)})`; }
  function draw() {
    const a = A.v, b = B.v, ea = dA.v, eb = dB.v, ov = Math.abs(a - b) <= ea + eb;
    const X = v => 30 + v / 11 * 500;
    const tick = Array.from({ length: 12 }, (_, i) => `<line x1="${X(i)}" y1="150" x2="${X(i)}" y2="158" stroke="${C.ink2}"/><text x="${X(i)}" y="174" text-anchor="middle" fill="${C.ink2}">${i}</text>`).join("");
    const bar = (v, e, y, col, lab) => `<line x1="${X(v - e)}" y1="${y}" x2="${X(v + e)}" y2="${y}" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity=".55"/><line x1="${X(v - e)}" y1="${y - 10}" x2="${X(v - e)}" y2="${y + 10}" stroke="${col}" stroke-width="2"/><line x1="${X(v + e)}" y1="${y - 10}" x2="${X(v + e)}" y2="${y + 10}" stroke="${col}" stroke-width="2"/><circle cx="${X(v)}" cy="${y}" r="6" fill="${col}"/><text x="14" y="${y + 4}" fill="${col}" font-weight="700">${lab}</text>`;
    u.out.innerHTML = `<svg viewBox="0 0 560 185" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="12" direction="ltr"><line x1="${X(0)}" y1="150" x2="${X(11)}" y2="150" stroke="${C.ink2}"/>${tick}${bar(a, ea, 50, C.blue, "A")}${bar(b, eb, 105, C.red, "B")}</svg>`;
    const s = a + b, es = ea + eb, d = a - b, p = a * b, ep = p * (ea / a + eb / b), q = a / b, eq = q * (ea / a + eb / b);
    readout(u.read, [["A + B", `${rnd(s, es)}`], ["A − B", `${rnd(d, es)}`], ["A × B", `${rnd(p, ep)}`], ["A / B", `${rnd(q, eq)}`], ["A²", `${rnd(a * a, 2 * a * ea)}`]]);
    u.extra.innerHTML = `<p class="${ov ? "ok-t" : "bad-t"}">${ov ? T("المديان متداخلان: القيمتان متفقتان ضمن الخطأ.", "The ranges overlap: the two values agree within error.") : T("المديان غير متداخلين: القيمتان لا تتفقان.", "The ranges do not overlap: the values disagree.")}</p><p class="note">${T("الجمع والطرح: تُجمع الأخطاء المطلقة. الضرب والقسمة: تُجمع الأخطاء النسبية. ويُقرّب الخطأ إلى رقم معنوي واحد.", "Sum/difference: absolute errors add. Product/quotient: relative errors add. Round the error to one significant figure.")}</p>`;
  }
  draw();
};

// ===== P2 E2 oscilloscope
function scopeSVG({ wave, amp, freq, vdiv, tdiv, off = 0, ch2 }) {
  const W = 500, H = 400, dx = W / 10, dy = H / 8;
  let s = `<svg viewBox="0 0 ${W + 20} ${H + 20}" xmlns="http://www.w3.org/2000/svg" direction="ltr"><rect x="0" y="0" width="${W + 20}" height="${H + 20}" rx="12" fill="#1d2a22"/><g transform="translate(10 10)">`;
  for (let i = 0; i <= 10; i++) s += `<line x1="${i * dx}" y1="0" x2="${i * dx}" y2="${H}" stroke="#3c5a46" stroke-width="${i === 5 ? 1.4 : .7}"/>`;
  for (let j = 0; j <= 8; j++) s += `<line x1="0" y1="${j * dy}" x2="${W}" y2="${j * dy}" stroke="#3c5a46" stroke-width="${j === 4 ? 1.4 : .7}"/>`;
  for (let k = 0; k <= 50; k++) s += `<line x1="${k * dx / 5}" y1="${H / 2 - 4}" x2="${k * dx / 5}" y2="${H / 2 + 4}" stroke="#5f8a6c"/>`;
  for (let k = 0; k <= 40; k++) s += `<line x1="${W / 2 - 4}" y1="${k * dy / 5}" x2="${W / 2 + 4}" y2="${k * dy / 5}" stroke="#5f8a6c"/>`;
  const trace = (wv, a, of, vd, col) => {
    const pts = []; for (let i = 0; i <= 800; i++) { const t = i / 800 * 10 * tdiv, ph = (t * freq) % 1; let v;
      if (wv === "sine") v = Math.sin(2 * Math.PI * ph); else if (wv === "square") v = ph < .5 ? 1 : -1; else v = ph < .5 ? 4 * ph - 1 : 3 - 4 * ph;
      const y = H / 2 - (a * v + of) / vd * dy; pts.push(`${(i / 800 * W).toFixed(1)},${Math.max(-5, Math.min(H + 5, y)).toFixed(1)}`); }
    return `<polyline fill="none" stroke="${col}" stroke-width="2.2" points="${pts.join(" ")}"/>`;
  };
  s += trace(wave, amp, off, vdiv, "#f1d34f");
  if (ch2) s += trace(ch2.wave, ch2.amp, 0, ch2.vdiv, "#55b6f0");
  return s + "</g></svg>";
}
const fmtT = t => (t >= 1 ? `${+t.toPrecision(3)} s` : t >= 1e-3 ? `${+(t * 1e3).toPrecision(3)} ms` : `${+(t * 1e6).toPrecision(3)} µs`);
const fmtF = v => (v >= 1e3 ? `${+(v / 1e3).toPrecision(3)} kHz` : `${+v.toPrecision(3)} Hz`);
// ===== P2 E3 circuit
// ===== P2 E4 RC
S.rc = (host, { T }) => {
  const u = ui(host);
  const R = slider(u.ctl, "R", 100, 2000, 10, 680, v => `${v} Ω`, draw);
  const Cc = slider(u.ctl, "C", 10, 300, 5, 100, v => `${v} nF`, draw);
  const fq = slider(u.ctl, T("تردد الموجة المربعة", "Square-wave frequency"), 200, 5000, 50, 1000, v => `${v} Hz`, draw);
  const sh = select(u.ctl, T("الراسم على", "Scope across"), [["c", T("المكثف (V_C)", "capacitor (V_C)")], ["r", T("المقاومة (التيار)", "resistor (current)")]], draw);
  function draw() {
    const tau = R.v * Cc.v * 1e-9, Tp = 1 / fq.v, E = 4, N = 600, span = 2 * Tp;
    let vc = 0; const pc = [], pr = [], pg = [];
    for (let k = 0; k <= 3 * N; k++) { const t = k / N * span / 1, ph = (t % Tp) / Tp, vin = ph < .5 ? E : 0, dt = span / N; vc += (vin - vc) * (1 - Math.exp(-dt / tau)); if (k >= N) { const tt = (k - N) / N * span * 1e6; pc.push([tt, vc]); pr.push([tt, vin - vc]); pg.push([tt, vin]); } }
    const main = sh.v === "c" ? pc : pr;
    u.out.innerHTML = chart({ x0: 0, x1: span * 1e6, y0: sh.v === "c" ? -0.2 : -4.4, y1: 4.4, xl: "t (µs)", yl: sh.v === "c" ? "V_C (V)" : "V_R ∝ I (V)", series: [{ pts: pg, color: C.steel, line: true, width: 1.2, dash: "4 3" }, { pts: main, color: sh.v === "c" ? C.blue : C.red, line: true }], hlines: sh.v === "c" ? [[0.63 * E, C.gold], [0.37 * E, C.green]] : [] });
    readout(u.read, [["τ = RC", fmtT(tau)], [T("نصف الدورة", "half period"), fmtT(Tp / 2)], [T("نصف الدورة ÷ τ", "half period / τ"), (Tp / 2 / tau).toFixed(1)], [T("بعد τ", "after τ"), T("63% شحن · 37% تفريغ", "63% charge · 37% discharge")]]);
    u.extra.innerHTML = Tp / 2 < 4 * tau ? `<p class="bad-t">${T("نصف الدورة أقصر من 4τ: لا يكتمل الشحن والتفريغ. قلّل التردد.", "Half period is shorter than 4τ: no full charge/discharge. Lower the frequency.")}</p>` : `<p class="note">${T("الخط الأصفر 63% والأخضر 37% من الجهد الأقصى.", "Gold line = 63%, green line = 37% of the maximum voltage.")}</p>`;
  }
  draw();
};

// ===== P2 E5 coils
S.coils = (host, { T }) => {
  const u = ui(host);
  const wave = select(u.ctl, T("موجة المرسِل", "Transmitter wave"), [["tri", "Triangle"], ["sine", "Sine"], ["square", "Square"]], draw);
  const ang = slider(u.ctl, T("زاوية المستقبِل θ", "Receiver angle θ"), 0, 90, 1, 0, v => `${v}°`, draw);
  const dist = slider(u.ctl, T("المسافة", "Distance"), 0, 10, 0.5, 1, v => `${v} cm`, draw);
  const N = select(u.ctl, T("لفات المستقبِل", "Receiver turns"), [["400", "400"], ["2000", "2000"]], draw);
  function draw() {
    const k = Math.cos(ang.v * Math.PI / 180) / (1 + (dist.v / 3) ** 2) ** 1.5 * (+N.v / 400), n = 500, pin = [], pout = [];
    for (let i = 0; i <= n; i++) { const t = i / n * 2, ph = t % 1; let v, d;
      if (wave.v === "sine") { v = Math.sin(2 * Math.PI * ph); d = Math.cos(2 * Math.PI * ph); }
      else if (wave.v === "tri") { v = ph < .5 ? 4 * ph - 1 : 3 - 4 * ph; d = ph < .5 ? 1 : -1; }
      else { v = ph < .5 ? 1 : -1; const e1 = Math.min(ph, 1 - ph), e2 = Math.abs(ph - .5); d = Math.exp(-e2 * 60) * -1 + Math.exp(-e1 * 60); }
      pin.push([t, v]); pout.push([t, d * k * 0.8]); }
    u.out.innerHTML = chart({ h: 200, x0: 0, x1: 2, y0: -1.3, y1: 1.3, xl: T("الزمن (دورات)", "time (cycles)"), yl: T("المرسِل", "transmitter"), series: [{ pts: pin, color: "#f1b400", line: true }] }) +
      chart({ h: 200, x0: 0, x1: 2, y0: -4.5, y1: 4.5, xl: T("الزمن (دورات)", "time (cycles)"), yl: T("المستحث", "induced"), series: [{ pts: pout, color: "#3d9be0", line: true }] });
    readout(u.read, [["cos θ", Math.cos(ang.v * Math.PI / 180).toFixed(2)], [T("نسبة الإشارة", "relative signal"), (Math.abs(k)).toFixed(2)], [T("شكل الإشارة المستحثة", "induced shape"), { tri: T("مربعة", "square"), sine: T("جيبية مزاحة 90°", "sine shifted 90°"), square: T("نبضات عند الحواف", "spikes at edges") }[wave.v]]]);
    u.extra.innerHTML = `<p class="note">${T("الجهد المستحث يساوي المشتقة: ε = −N dφ/dt. عند 90° يصبح cos θ = 0 فتختفي الإشارة، وتضعف كلما ابتعد المستقبِل.", "The induced emf is the derivative: ε = −N dφ/dt. At 90°, cos θ = 0 and the signal vanishes; it weakens with distance.")}</p>`;
  }
  draw();
};

// ===== P2 E6 heat capacity
S.heat = (host, { T }) => {
  const u = ui(host);
  const V = slider(u.ctl, T("الجهد V", "Voltage V"), 3, 6, 0.05, 4.54, v => `${v.toFixed(2)} V`, draw);
  const R = slider(u.ctl, T("مقاومة الملف R", "Coil resistance R"), 1.5, 4, 0.1, 2.4, v => `${v.toFixed(1)} Ω`, draw);
  const mw = slider(u.ctl, T("كتلة الماء", "Water mass"), 0.08, 0.3, 0.005, 0.15, v => `${v.toFixed(3)} kg`, draw);
  const loss = slider(u.ctl, T("ضياع الحرارة", "Heat loss"), 0, 30, 1, 0, v => `${v} %`, draw);
  function draw() {
    const P = V.v ** 2 / R.v, mc = 0.0284 * 908, cap = mw.v * 4180 + mc, slope = P * (1 - loss.v / 100) / cap, pts = [];
    for (let m = 0; m <= 18; m += 2) pts.push([m * 60, 22.6 + slope * m * 60]);
    const c = (P / slope - mc) / mw.v;
    u.out.innerHTML = chart({ x0: 0, x1: 1200, y0: 20, y1: nice(22.6 + slope * 1200) + 5, xl: "t (s)", yl: "T (°C)", series: [{ pts, color: C.ink, dots: true }, { pts: [[0, 22.6], [1200, 22.6 + slope * 1200]], color: C.gold, line: true }] });
    readout(u.read, [["P = V²/R", `${P.toFixed(2)} W`], [T("الميل ΔT/Δt", "slope ΔT/Δt"), `${slope.toFixed(5)} °C/s`], ["c_water", `${c.toFixed(0)} J/(kg·°C)`], [T("الخطأ", "% error"), `${(Math.abs(c - 4180) / 41.8).toFixed(1)} %`]]);
    u.extra.innerHTML = `<p class="note">${T("زد ضياع الحرارة ولاحظ: يقل الميل فتكبر c المحسوبة عن 4180.", "Increase the heat loss: the slope drops and the calculated c rises above 4180.")}</p>`;
  }
  draw();
};

const fmtMs = t => +(t * 1e3).toPrecision(4);
function scopeLabel(vdiv, tdiv) { return `<div class="scl" dir="ltr"><span style="color:#f1d34f">CH1 ${vdiv} V/div</span><span>M ${fmtT(tdiv)}/div</span></div>`; }
S.scope = (host, { T }) => {
  const u = ui(host);
  const mode = select(u.ctl, T("الوضع", "Mode"), [["show", T("عرض القراءات", "Show the readings")], ["test", T("اختبر نفسك: اكتب القراءات", "Test yourself: type the readings")]], setMode);
  const box = document.createElement("div"); u.ctl.appendChild(box);
  const wave = select(box, T("شكل الموجة", "Waveform"), [["sine", "Sine"], ["square", "Square"], ["tri", "Triangle"]], draw);
  const fr = slider(box, T("التردد", "Frequency"), 1, 4, 0.01, 3, v => fmtF(10 ** v), draw);
  const amp = slider(box, T("السعة Vp", "Amplitude Vp"), 0.1, 10, 0.1, 1.5, v => `${v.toFixed(1)} V`, draw);
  const VD = [0.05, 0.1, 0.2, 0.5, 1, 2, 5], TD = [10e-6, 20e-6, 50e-6, 0.1e-3, 0.2e-3, 0.5e-3, 1e-3, 2e-3, 5e-3, 10e-3, 20e-3, 50e-3];
  const vd = select(box, "VOLTS/DIV", VD.map(v => [v, `${v} V/div`]), draw); vd.v = 0.5;
  const td = select(box, "TIME/DIV", TD.map(v => [v, `${fmtT(v)}/div`]), draw); td.v = 0.2e-3;
  button(box, "AUTOSET", () => { const f0 = 10 ** fr.v; vd.v = VD.find(v => 2 * amp.v / v <= 7.5) || 5; td.v = TD.find(t => 10 * t * f0 >= 2.2) || 0.05; draw(); });
  const tbox = document.createElement("div"); tbox.hidden = true; u.ctl.appendChild(tbox);
  tbox.innerHTML = `<p class="note">${T("اقرأ الشاشة: عدّ المربعات (كل مربع فيه 5 تدريجات صغيرة = 0.2 مربع)، واكتب القراءات الست مع أخطائها، ثم صحّح.", "Read the screen: count the divisions (each has 5 small ticks = 0.2 div), type the six values with their errors, then check.")}</p>`;
  button(tbox, T("إشارة جديدة", "New signal"), () => { gen(); draw(); }, "btn gold");
  let Q = null;
  const F6 = [["vpp", "V<sub>pp</sub>", "V"], ["dv", "ΔV<sub>pp</sub>", "V"], ["T", "T", "ms"], ["dT", "ΔT", "ms"], ["f", "f", "Hz"], ["df", "Δf", "Hz"]];
  function gen() {
    const vds = [0.1, 0.2, 0.5, 1, 2], tds = [20e-6, 50e-6, 0.1e-3, 0.2e-3, 0.5e-3, 1e-3, 2e-3], pick = a => a[Math.floor(Math.random() * a.length)];
    const vdiv = pick(vds), tdiv = pick(tds), ny = 2 + 0.2 * Math.floor(Math.random() * 29), nx = 2 + 0.2 * Math.floor(Math.random() * 30);
    Q = { wave: pick(["sine", "square", "tri"]), vdiv, tdiv, ny, nx, amp: ny * vdiv / 2, freq: 1 / (nx * tdiv) };
  }
  function setMode() {
    const t = mode.v === "test"; box.hidden = t; tbox.hidden = !t;
    if (t && !Q) gen(); draw();
  }
  function draw() {
    if (mode.v === "test") return drawTest();
    const f0 = 10 ** fr.v, v = +vd.v, t = +td.v, ny = 2 * amp.v / v, nx = 1 / f0 / t;
    u.out.innerHTML = scopeSVG({ wave: wave.v, amp: amp.v, freq: f0, vdiv: v, tdiv: t }) + scopeLabel(v, t);
    const dv = 0.1 * v, dT = 0.1 * t, T0 = 1 / f0;
    readout(u.read, [[T("مربعات رأسية (قمة لقاع)", "vertical divs (peak-to-peak)"), ny.toFixed(1)], ["V<sub>pp</sub> = n × V/div", `${(2 * amp.v).toFixed(2)} V`], [T("الخطأ في القراءة ΔV<sub>pp</sub> = 0.1 × V/div", "reading error ΔV<sub>pp</sub> = 0.1 × V/div"), `${dv.toFixed(3)} V`],
      [T("مربعات الدورة", "divs per cycle"), nx > 10 ? T("أكبر من الشاشة", "off screen") : nx.toFixed(1)], ["T = n × TIME/DIV", fmtT(T0)], [T("الخطأ في القراءة ΔT = 0.1 × TIME/DIV", "reading error ΔT = 0.1 × TIME/DIV"), fmtT(dT)], ["f = 1/T", fmtF(f0)], ["Δf = ΔT/T²", fmtF(dT / T0 / T0)]]);
    u.extra.innerHTML = ny > 8 ? `<p class="bad-t">${T("الإشارة أكبر من الشاشة: كبّر VOLTS/DIV.", "The signal is off screen: increase VOLTS/DIV.")}</p>` : nx > 10 ? `<p class="bad-t">${T("الدورة أطول من الشاشة: كبّر TIME/DIV.", "The cycle is longer than the screen: increase TIME/DIV.")}</p>` : `<p class="note">${T("الخطأ في القراءة = 0.1 مربع × المقياس. وتغيير TIME/DIV لا يغير التردد الحقيقي.", "Reading error = 0.1 div × scale. Changing TIME/DIV does not change the real frequency.")}</p>`;
  }
  function drawTest() {
    u.out.innerHTML = scopeSVG({ wave: Q.wave, amp: Q.amp, freq: Q.freq, vdiv: Q.vdiv, tdiv: Q.tdiv }) + scopeLabel(Q.vdiv, Q.tdiv);
    u.read.innerHTML = "";
    u.extra.innerHTML = `<div class="sgrid sc6">${F6.map(([k, l, un]) => `<label class="sf" data-k="${k}"><span class="sh">${l}</span><span class="sin"><input type="text" inputmode="decimal" dir="ltr" autocomplete="off"><b dir="ltr">${un}</b></span><span class="sm"></span></label>`).join("")}</div>
      <div class="acts" style="margin-top:10px"><button class="btn gold" type="button" data-a="chk">${T("صحّح", "Check")}</button><button class="btn ghost" type="button" data-a="ans">${T("اعرض الحل", "Show solution")}</button></div><div class="sres2" style="margin-top:8px"></div>`;
    u.extra.querySelector('[data-a="chk"]').onclick = check;
    u.extra.querySelector('[data-a="ans"]').onclick = () => solution(true);
    u.extra.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") check(); }));
  }
  function truth() { const Tm = Q.nx * Q.tdiv; return { vpp: Q.ny * Q.vdiv, dv: 0.1 * Q.vdiv, T: Tm * 1e3, dT: 0.1 * Q.tdiv * 1e3, f: 1 / Tm, df: 0.1 * Q.tdiv / Tm / Tm }; }
  const num = s => { s = String(s).trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫,]/g, ".").replace(/[×xX*]10\^?/g, "e"); return s === "" ? NaN : Number(s); };
  function check() {
    const tr = truth(), inp = {}; let score = 0, empty = 0;
    F6.forEach(([k]) => (inp[k] = num(u.extra.querySelector(`[data-k="${k}"] input`).value)));
    const Tu = isFinite(inp.T) ? inp.T : tr.T;
    const ok = {
      vpp: Math.abs(inp.vpp - tr.vpp) <= 0.1 * Q.vdiv + 1e-9,
      dv: Math.abs(inp.dv - tr.dv) <= 0.02 * tr.dv + 1e-12,
      T: Math.abs(inp.T - tr.T) <= tr.dT + 1e-9,
      dT: Math.abs(inp.dT - tr.dT) <= 0.02 * tr.dT + 1e-12,
      f: Math.abs(inp.f - 1e3 / Tu) <= 0.02 * 1e3 / Tu || Math.abs(inp.f - tr.f) <= 0.02 * tr.f,
      df: Math.abs(inp.df - tr.dT / Tu / Tu * 1e3) <= 0.05 * tr.dT / Tu / Tu * 1e3 || Math.abs(inp.df - tr.df) <= 0.05 * tr.df
    };
    F6.forEach(([k]) => {
      const el = u.extra.querySelector(`[data-k="${k}"]`), m = el.querySelector(".sm");
      if (!isFinite(inp[k])) { empty++; el.className = "sf bad"; m.textContent = T("⚠️ اكتب رقمًا", "⚠️ Type a number"); return; }
      if (ok[k]) score++; el.className = "sf " + (ok[k] ? "ok" : "bad"); m.textContent = ok[k] ? T("✅ صحيح", "✅ Correct") : T("❌ خطأ", "❌ Wrong");
    });
    const r = u.extra.querySelector(".sres2");
    r.innerHTML = `<b style="font-size:1.25rem">${T("النتيجة", "Score")}: <bdi dir="ltr">${score} / 6</bdi></b> ${score === 6 ? T("— ممتاز 👏", "— excellent 👏") : T("— راجع الخانات الحمراء أو اعرض الحل.", "— check the red boxes or show the solution.")}`;
    if (score === 6 && window.CELEBRATE) window.CELEBRATE();
  }
  function solution() {
    const tr = truth(), r = u.extra.querySelector(".sres2"), g = +(+Q.tdiv * 1e3).toPrecision(3);
    r.innerHTML = `<div class="read" style="margin-top:8px">${[
      ["V<sub>pp</sub>", `${Q.ny.toFixed(1)} × ${Q.vdiv} = ${+tr.vpp.toFixed(3)} V`], ["ΔV<sub>pp</sub>", `0.1 × ${Q.vdiv} = ${+tr.dv.toFixed(3)} V`],
      ["T", `${Q.nx.toFixed(1)} × ${g} = ${+tr.T.toPrecision(4)} ms`], ["ΔT", `0.1 × ${g} = ${+tr.dT.toPrecision(3)} ms`],
      ["f = 1/T", `${+tr.f.toPrecision(4)} Hz`], ["Δf = ΔT/T²", `${+tr.df.toPrecision(3)} Hz`]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join("")}</div>`;
  }
  draw();
};

// ===== breadboard
const BAND = ["#1b1b1b", "#7b4a1e", "#d22", "#ef7d16", "#f3d21b", "#2e9b46", "#2b62c9", "#7d3cb5", "#8a8a8a", "#f4f4f4"];
function bands(R) { const e = Math.floor(Math.log10(R)) - 1, d = Math.round(R / 10 ** e); const a = Math.floor(d / 10) % 10, b = d % 10; return [BAND[a], BAND[b], BAND[Math.max(0, e)], "#c9a227"]; }
function breadboardSVG(L, sel) {
  const ox = 120, oy = 26, P = 20, NC = 24;
  const RY = { "t+": 0, "t-": 18, a: 56, b: 74, c: 92, d: 110, e: 128, f: 164, g: 182, h: 200, i: 218, j: 236, "b+": 274, "b-": 292 };
  const X = c => ox + c * P, Y = r => oy + RY[r];
  const grp = (r, c) => (/[+-]/.test(r) ? r : ("abcde".includes(r) ? "T" : "B") + c);
  const W = ox + NC * P + 20, H = oy + 320;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="12" direction="ltr" class="bbsvg">`;
  s += `<rect x="${ox - 14}" y="${oy - 14}" width="${NC * P + 8}" height="${320}" rx="10" fill="#f3f1ea" stroke="#c9c3b3"/>`;
  s += `<rect x="${ox - 14}" y="${oy + 141}" width="${NC * P + 8}" height="10" fill="#e1dccd"/>`;
  [["t+", "#d33"], ["t-", "#2b62c9"], ["b+", "#d33"], ["b-", "#2b62c9"]].forEach(([r, c]) => (s += `<line x1="${ox - 6}" x2="${ox + (NC - 1) * P + 6}" y1="${Y(r) + (r.endsWith("+") ? -9 : 9)}" y2="${Y(r) + (r.endsWith("+") ? -9 : 9)}" stroke="${c}" stroke-width="1.5"/><text x="${ox - 24}" y="${Y(r) + 4}" fill="${c}" font-weight="700">${r.slice(1)}</text>`));
  // node colouring
  const used = {}; L.parts.forEach(p => [p.a, p.b].forEach(([r, c]) => { const g = grp(r, c); if (!(g in used)) used[g] = p.node ? p.node : null; }));
  (L.nodes || []).forEach(([g, col]) => (used[g] = col));
  Object.entries(used).forEach(([g, col]) => {
    if (!col) return;
    if (/^[TB]\d+$/.test(g)) { const c = +g.slice(1), top = g[0] === "T"; s += `<rect x="${X(c) - 8}" y="${Y(top ? "a" : "f") - 8}" width="16" height="${4 * 18 + 16}" rx="7" fill="${col}" opacity=".28"/>`; }
  });
  if (sel) { const [kind, c] = sel; if (/^[TB]$/.test(kind)) s += `<rect x="${X(c) - 9}" y="${Y(kind === "T" ? "a" : "f") - 9}" width="18" height="${4 * 18 + 18}" rx="8" fill="none" stroke="#E6A23C" stroke-width="3"/>`; else s += `<rect x="${ox - 9}" y="${Y(kind) - 9}" width="${(NC - 1) * P + 18}" height="18" rx="8" fill="none" stroke="#E6A23C" stroke-width="3"/>`; }
  Object.keys(RY).forEach(r => { for (let c = 0; c < NC; c++) s += `<rect data-h="${r},${c}" x="${X(c) - 4}" y="${Y(r) - 4}" width="8" height="8" rx="1.5" fill="#5b5547" style="cursor:pointer"/>`; });
  "abcdefghij".split("").forEach(r => (s += `<text x="${ox - 26}" y="${Y(r) + 4}" fill="#9a9384" font-size="10">${r}</text>`));
  for (let c = 0; c < NC; c += 4) s += `<text x="${X(c)}" y="${oy + 149}" text-anchor="middle" fill="#9a9384" font-size="9">${c + 1}</text>`;
  s += `<g pointer-events="none">`;
  // leads from generator
  s += `<rect x="6" y="${oy + 100}" width="74" height="60" rx="8" fill="#26303B"/><text x="43" y="${oy + 124}" text-anchor="middle" fill="#fff" font-weight="700">${L.src || "FG"}</text><path d="M26 ${oy + 142} q8 -12 17 0 t17 0" fill="none" stroke="#E6A23C" stroke-width="2"/>`;
  (L.leads || []).forEach(([r, c, col], k) => { const x = X(c), y = Y(r); s += `<path d="M80 ${oy + 115 + k * 30} C ${100 + k * 10} ${oy + 115 + k * 30}, ${x - 30} ${y - 40}, ${x} ${y}" fill="none" stroke="${col}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" fill="${col}"/>`; });
  // resistors
  L.parts.forEach(p => {
    const x1 = X(p.a[1]), y1 = Y(p.a[0]), x2 = X(p.b[1]), y2 = Y(p.b[0]), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, bl = Math.min(54, len - 14);
    const bs = bands(p.R);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9aa0a6" stroke-width="2.4"/><circle cx="${x1}" cy="${y1}" r="3.5" fill="#9aa0a6"/><circle cx="${x2}" cy="${y2}" r="3.5" fill="#9aa0a6"/>`;
    s += `<g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="${-bl / 2}" y="-8" width="${bl}" height="16" rx="7" fill="#e7cf9b" stroke="#a8925f"/>${bs.map((b, i) => `<rect x="${-bl / 2 + 8 + i * (bl - 18) / 3.4}" y="-8" width="4.5" height="16" fill="${b}"/>`).join("")}</g>`;
    s += `<text x="${mx + (Math.abs(ang) > 45 ? 14 : 0)}" y="${my + (Math.abs(ang) > 45 ? 4 : -14)}" text-anchor="${Math.abs(ang) > 45 ? "start" : "middle"}" font-weight="700" fill="#26303B">${p.n}</text>`;
  });
  (L.probes || []).forEach(([r, c, col, txt]) => { const x = X(c), y = Y(r); s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 22}" stroke="${col}" stroke-width="3"/><rect x="${x - 7}" y="${y + 20}" width="14" height="12" rx="3" fill="${col}"/><text x="${x}" y="${y + 46}" text-anchor="middle" font-weight="700" fill="${col}" font-size="11">${txt}</text>`; });
  return s + "</g></svg>";
}
S.circuit = (host, { T }) => {
  const u = ui(host);
  const lay = select(u.ctl, T("الدائرة على لوح التجارب", "Circuit on the breadboard"), [["lab", T("دائرة التجربة: R₁ و Rₓ على التوالي", "Lab circuit: R₁ and Rₓ in series")], ["ser", T("ثلاث مقاومات على التوالي", "Three resistors in series")], ["par", T("R₁ مع (R₂ ∥ R₃)", "R₁ with (R₂ ∥ R₃)")], ["bad", T("خطأ شائع: مقاومة في عمود واحد", "Common mistake: resistor in one strip")]], draw);
  const V = slider(u.ctl, T("جهد المولد Vpp", "Generator Vpp"), 1, 10, 0.1, 6.4, v => `${v.toFixed(1)} V`, draw);
  const R1 = slider(u.ctl, "R₁", 100, 5000, 100, 1000, v => `${v} Ω`, draw);
  const R2 = slider(u.ctl, T("Rₓ / R₂", "Rₓ / R₂"), 100, 5000, 100, 2200, v => `${v} Ω`, draw);
  const R3 = slider(u.ctl, "R₃", 100, 5000, 100, 2200, v => `${v} Ω`, draw);
  let sel = null;
  const N1 = "#3D6A9E", N2 = "#E6A23C", N3 = "#5E8C61", N4 = "#C0522B";
  function layout() {
    const r1 = R1.v, r2 = R2.v, r3 = R3.v;
    if (lay.v === "lab") return { parts: [{ n: "R₁", R: r1, a: ["b", 3], b: ["b", 10] }, { n: "Rₓ", R: r2, a: ["c", 10], b: ["c", 17] }], leads: [["a", 3, "#d33"], ["a", 17, "#222"]], probes: [["e", 3, "#5E8C61", "GND"], ["e", 10, "#d9a400", "CH1"], ["e", 17, "#3d9be0", "CH2"]], nodes: [["T3", N1], ["T10", N2], ["T17", N3]], req: r1 + r2 };
    if (lay.v === "ser") return { parts: [{ n: "R₁", R: r1, a: ["b", 2], b: ["b", 8] }, { n: "R₂", R: r2, a: ["c", 8], b: ["c", 14] }, { n: "R₃", R: r3, a: ["d", 14], b: ["d", 20] }], leads: [["a", 2, "#d33"], ["a", 20, "#222"]], nodes: [["T2", N1], ["T8", N2], ["T14", N4], ["T20", N3]], req: r1 + r2 + r3 };
    if (lay.v === "par") return { parts: [{ n: "R₁", R: r1, a: ["c", 3], b: ["c", 10] }, { n: "R₂", R: r2, a: ["b", 10], b: ["b", 17] }, { n: "R₃", R: r3, a: ["d", 10], b: ["d", 17] }], leads: [["a", 3, "#d33"], ["a", 17, "#222"]], nodes: [["T3", N1], ["T10", N2], ["T17", N3]], req: r1 + r2 * r3 / (r2 + r3) };
    return { parts: [{ n: "R₁", R: r1, a: ["a", 6], b: ["d", 6] }, { n: "R₂", R: r2, a: ["b", 6], b: ["b", 14] }], leads: [["e", 6, "#d33"], ["a", 14, "#222"]], nodes: [["T6", N1], ["T14", N3]], req: r2, bad: true };
  }
  u.out.addEventListener("click", e => { const h = e.target.closest("[data-h]"); if (!h) return; const [r, c] = h.dataset.h.split(","); sel = /[+-]/.test(r) ? [r, +c] : ["abcde".includes(r) ? "T" : "B", +c]; draw(); });
  function draw() {
    host.querySelectorAll(".sl")[4].style.display = lay.v === "ser" || lay.v === "par" ? "" : "none";
    const L = layout();
    let html = `<div class="bbwrap">${breadboardSVG(L, sel)}</div><p class="note">${T("اضغط أي فتحة: يضيء كل ما هو موصول بها. فتحات العمود الواحد (a–e) موصولة، والنصفان مفصولان بالمجرى، وخطوط + و − موصولة على طول اللوح. الألوان الشفافة = عُقد الدائرة.", "Tap any hole: everything connected to it lights up. The 5 holes of a column (a–e) are connected, the two halves are separated by the channel, and the + / − rails run along the board. Tinted columns = circuit nodes.")}</p>`;
    const I = V.v / L.req;
    if (lay.v === "lab") {
      const V1 = I * R1.v;
      html += `<svg viewBox="0 0 520 200" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="13" direction="ltr"><circle cx="60" cy="110" r="26" fill="none" stroke="${C.ink}" stroke-width="2"/><path d="M44 110 q8 -14 16 0 t16 0" fill="none" stroke="${C.ink}" stroke-width="2"/><text x="60" y="160" text-anchor="middle" fill="${C.ink2}">FG</text><polyline points="60,84 60,40 170,40" fill="none" stroke="${C.ink}" stroke-width="2"/><rect x="170" y="28" width="90" height="24" fill="none" stroke="${C.blue}" stroke-width="2"/><text x="215" y="22" text-anchor="middle" fill="${C.blue}">R₁</text><polyline points="260,40 330,40" fill="none" stroke="${C.ink}" stroke-width="2"/><rect x="330" y="28" width="90" height="24" fill="none" stroke="${C.red}" stroke-width="2"/><text x="375" y="22" text-anchor="middle" fill="${C.red}">Rₓ</text><polyline points="420,40 470,40 470,180 60,180 60,136" fill="none" stroke="${C.ink}" stroke-width="2"/><circle cx="170" cy="40" r="5" fill="${C.green}"/><text x="150" y="76" fill="${C.green}" font-weight="700">GND (A)</text><circle cx="260" cy="40" r="4" fill="#f1b400"/><text x="262" y="76" fill="#b58900">CH1</text><circle cx="470" cy="110" r="4" fill="#3d9be0"/><text x="478" y="114" fill="#3d9be0">CH2</text></svg>`;
      html += scopeSVG({ wave: "sine", amp: V1 / 2, freq: 1000, vdiv: 1, tdiv: 0.2e-3, ch2: { wave: "sine", amp: V.v / 2, vdiv: 1 } });
      readout(u.read, [[T("CH1 على R₁", "CH1 across R₁"), `${V1.toFixed(2)} V`], [T("CH2 على الدائرة", "CH2 across circuit"), `${V.v.toFixed(2)} V`], ["I = V₁/R₁", `${(I * 1000).toFixed(3)} mA`], ["Vₓ = V₂ − V₁", `${(V.v - V1).toFixed(2)} V`], ["Rₓ = Vₓ / I", `${R2.v} Ω`]]);
      u.extra.innerHTML = `<p class="note">${T("الأرضي المشترك في النقطة A (المشتركة بين القناتين والمولد). الأصفر CH1 والأزرق CH2.", "The common ground is point A (shared by both channels and the generator). Yellow = CH1, blue = CH2.")}</p>`;
    } else {
      const rows = [[T("المقاومة المكافئة", "equivalent resistance"), `${L.req.toFixed(0)} Ω`], ["I = V/R<sub>eq</sub>", `${(I * 1000).toFixed(3)} mA`]];
      if (lay.v === "ser") rows.push(["V₁ · V₂ · V₃", `${(I * R1.v).toFixed(2)} · ${(I * R2.v).toFixed(2)} · ${(I * R3.v).toFixed(2)} V`]);
      if (lay.v === "par") { const Vp = I * (L.req - R1.v); rows.push(["V₁", `${(I * R1.v).toFixed(2)} V`], ["V₂ = V₃", `${Vp.toFixed(2)} V`], ["I₂ · I₃", `${(Vp / R2.v * 1e3).toFixed(2)} · ${(Vp / R3.v * 1e3).toFixed(2)} mA`]); }
      if (lay.v === "bad") rows.push([T("R₁ في الدائرة؟", "R₁ in the circuit?"), T("لا (مقصورة)", "No (shorted)")]);
      readout(u.read, rows);
      u.extra.innerHTML = lay.v === "bad" ? `<p class="bad-t">${T("طرفا R₁ في نفس العمود (6)، فهما موصولان ببعض: لا يمر فيها تيار وكأنها غير موجودة. انقل أحد طرفيها إلى عمود آخر.", "Both legs of R₁ are in the same strip (column 6), so they are shorted: no current flows through it. Move one leg to another column.")}</p>` : `<p class="note">${lay.v === "ser" ? T("كل مقاومتين متتاليتين تشتركان في عمود واحد فقط ← توالي، والتيار نفسه في الجميع.", "Each pair of resistors shares just one strip → series, same current everywhere.") : T("R₂ و R₃ تبدآن من العمود 10 وتنتهيان في العمود 17 ← توازي، ولهما نفس الجهد.", "R₂ and R₃ both start in column 10 and end in column 17 → parallel, same voltage.")}</p>`;
    }
    u.out.innerHTML = html;
  }
  draw();
};

// ===== P2 E7 LRC
function lrcSVG({ f, f0, L, Cp, R, I }) {
  const k = Math.min(1, I), glow = `rgba(230,162,60,${0.25 + 0.75 * k})`;
  let coil = ""; for (let i = 0; i < 5; i++) coil += `a9 9 0 0 1 18 0 `;
  return `<svg viewBox="0 0 560 250" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="13" direction="ltr" style="max-height:260px">
  <rect x="2" y="2" width="556" height="246" rx="14" fill="var(--paper-2)" stroke="var(--line)"/>
  <polyline points="70,164 70,60 130,60" fill="none" stroke="${glow}" stroke-width="4"/>
  <circle cx="70" cy="190" r="26" fill="var(--card)" stroke="${C.ink}" stroke-width="2"/><path d="M54 190 q8 -14 16 0 t16 0" fill="none" stroke="${C.ink}" stroke-width="2"/>
  <text x="70" y="236" text-anchor="middle" fill="${C.ink}" font-weight="700">FG · ${f >= 1e3 ? (f / 1e3).toFixed(1) + " kHz" : f.toFixed(0) + " Hz"}</text>
  <path d="M130 60 l8 -10 l12 20 l12 -20 l12 20 l12 -20 l12 20 l8 -10" fill="none" stroke="${C.blue}" stroke-width="2.6"/><text x="168" y="36" text-anchor="middle" fill="${C.blue}" font-weight="700">R = ${R} Ω</text>
  <line x1="206" y1="60" x2="250" y2="60" stroke="${glow}" stroke-width="4"/>
  <path d="M250 60 ${coil}" fill="none" stroke="${C.red}" stroke-width="2.6"/><text x="295" y="36" text-anchor="middle" fill="${C.red}" font-weight="700">L = ${L} mH</text>
  <line x1="340" y1="60" x2="400" y2="60" stroke="${glow}" stroke-width="4"/>
  <line x1="400" y1="40" x2="400" y2="80" stroke="${C.green}" stroke-width="3"/><line x1="412" y1="40" x2="412" y2="80" stroke="${C.green}" stroke-width="3"/><text x="406" y="30" text-anchor="middle" fill="${C.green}" font-weight="700">C = ${Cp} pF</text>
  <polyline points="412,60 490,60 490,216 96,216" fill="none" stroke="${glow}" stroke-width="4"/>
  <path d="M96 216 L70 216 L70 216" stroke="${glow}" stroke-width="4"/>
  <circle cx="130" cy="60" r="5" fill="#5E8C61"/><text x="112" y="96" fill="#5E8C61" font-weight="700" font-size="12">GND</text>
  <circle cx="206" cy="60" r="5" fill="#d9a400"/><text x="206" y="96" text-anchor="middle" fill="#b58900" font-weight="700" font-size="12">CH1 (V<tspan font-size="9" dy="3">R</tspan><tspan dy="-3">)</tspan></text>
  <circle cx="490" cy="140" r="5" fill="#3d9be0"/><text x="500" y="144" fill="#3d9be0" font-weight="700" font-size="12">CH2</text>
  <text x="280" y="150" text-anchor="middle" fill="${C.ink2}" font-size="12">f / f₀ = ${(f / f0).toFixed(2)}</text>
  <text x="280" y="172" text-anchor="middle" fill="${C.ink}" font-weight="700">${Math.abs(f / f0 - 1) < 0.03 ? "⟵ resonance: X<tspan font-size='9' dy='3'>L</tspan><tspan dy='-3'> = X</tspan><tspan font-size='9' dy='3'>C</tspan><tspan dy='-3'> ⟶</tspan>" : f < f0 ? "X<tspan font-size='9' dy='3'>C</tspan><tspan dy='-3'> &gt; X</tspan><tspan font-size='9' dy='3'>L</tspan>" : "X<tspan font-size='9' dy='3'>L</tspan><tspan dy='-3'> &gt; X</tspan><tspan font-size='9' dy='3'>C</tspan>"}</text>
  </svg>`;
}
S.lrc = (host, { T }) => {
  const u = ui(host);
  const L = slider(u.ctl, "L", 1, 20, 0.5, 10, v => `${v} mH`, draw);
  const Cc = slider(u.ctl, "C", 20, 200, 1, 47, v => `${v} pF`, draw);
  const R = slider(u.ctl, "R", 200, 3000, 50, 1000, v => `${v} Ω`, draw);
  const F = slider(u.ctl, T("تردد المولد (نسبة إلى f₀)", "Generator frequency (× f₀)"), 0.2, 1.8, 0.01, 0.7, v => `${v.toFixed(2)} f₀`, draw);
  function draw() {
    const l = L.v * 1e-3, c = Cc.v * 1e-12, f0 = 1 / (2 * Math.PI * Math.sqrt(l * c)), V = 10, pts = [];
    const x1 = Math.ceil(f0 * 2 / 1e3 / 50) * 50;
    for (let i = 1; i <= 400; i++) { const f = i / 400 * x1 * 1e3, w = 2 * Math.PI * f; const Z = Math.sqrt(R.v ** 2 + (w * l - 1 / (w * c)) ** 2); pts.push([f / 1e3, V / Z * 1e3]); }
    const fg = F.v * f0, wg = 2 * Math.PI * fg, XL = wg * l, XC = 1 / (wg * c), Z = Math.sqrt(R.v ** 2 + (XL - XC) ** 2), Ig = V / Z;
    u.out.innerHTML = lrcSVG({ f: fg, f0, L: L.v, Cp: Cc.v, R: R.v, I: Ig * R.v / V }) + chart({ x0: 0, x1, y0: 0, y1: nice(V / R.v * 1e3 * 1.1), xl: "f (kHz)", yl: "I (mA)", series: [{ pts, color: C.blue, line: true }, { pts: [[fg / 1e3, Ig * 1e3]], color: C.red, dots: true, r: 6 }], vlines: [[f0 / 1e3, C.red]] });
    readout(u.read, [["f₀ = 1/(2π√LC)", `${(f0 / 1e3).toFixed(1)} kHz`], [T("تردد المولد", "generator f"), `${(fg / 1e3).toFixed(1)} kHz`], ["X<sub>L</sub> = ωL", `${XL.toFixed(0)} Ω`], ["X<sub>C</sub> = 1/(ωC)", `${XC.toFixed(0)} Ω`], ["Z", `${Z.toFixed(0)} Ω`], ["I = V/Z", `${(Ig * 1e3).toFixed(2)} mA`], ["V<sub>R</sub> = IR (CH1)", `${(Ig * R.v).toFixed(2)} V`]]);
    u.extra.innerHTML = `<p class="note">${T("الدائرة: المولد ← R ← L ← C على التوالي. CH1 على المقاومة (V<sub>R</sub> يتناسب مع التيار)، و CH2 على المولد، والأرضي مشترك. حرّك تردد المولد: يزيد التيار حتى أقصى قيمة عند f₀ حيث X<sub>L</sub> = X<sub>C</sub> و Z = R، والسلك يتوهج أكثر كلما زاد التيار.", "Circuit: generator → R → L → C in series. CH1 across the resistor (V<sub>R</sub> ∝ current), CH2 across the generator, common ground. Move the generator frequency: the current peaks at f₀ where X<sub>L</sub> = X<sub>C</sub> and Z = R; the wire glows brighter as the current rises.")}</p>`;
  }
  draw();
};


window.SIMS = S;
window.SIMKIT = { chart, fit, nice };
})();
