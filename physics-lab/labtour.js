/* MECH + — Lab walkthrough: each experiment step by step as an animated scene */
(function () {
  const INK = "#26303B", GOLD = "#E6A23C", BLUE = "#3D6A9E", RED = "#C0522B", GREEN = "#5E8C61", STEEL = "#8b939b", WOOD = "#c9a46a", BENCH = "#d8cdb4";
  const W = 560, H = 300;
  const svg = (inner, extra = "") => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="13" direction="ltr" class="ltsvg" ${extra}><rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#fbf8f1"/>${inner}</svg>`;
  const bench = (y = 262) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${BENCH}"/><line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#b9ab8c" stroke-width="2"/>`;
  const lbl = (x, y, t, c = INK, a = "middle", s = 13, w = 600) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="${s}" font-weight="${w}">${t}</text>`;
  const anim = (attr, vals, dur, extra = "") => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
  const fadeIn = (delay, dur = 0.4) => `<animate attributeName="opacity" from="0" to="1" begin="${delay}s" dur="${dur}s" fill="freeze"/>`;
  const stand = (x, top = 30, base = 262) => `<rect x="${x - 40}" y="${base - 10}" width="80" height="10" rx="3" fill="${INK}"/><rect x="${x - 4}" y="${top}" width="8" height="${base - top - 10}" fill="${STEEL}"/>`;
  const axes = (x0, y0, w, h, xl, yl) => `<line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}" stroke="${INK}" stroke-width="1.6"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h}" stroke="${INK}" stroke-width="1.6"/>${lbl(x0 + w / 2, y0 + 30, xl, INK, "middle", 12)}<text x="${x0 - 30}" y="${y0 - h / 2}" transform="rotate(-90 ${x0 - 30} ${y0 - h / 2})" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${yl}</text>`;
  const fitPlot = (pts, opts = {}) => {
    const x0 = opts.x0 || 90, y0 = opts.y0 || 250, w = opts.w || 380, h = opts.h || 200;
    let s = axes(x0, y0, w, h, opts.xl || "x", opts.yl || "y");
    pts.forEach(([px, py], i) => (s += `<circle cx="${x0 + px * w}" cy="${y0 - py * h}" r="5.5" fill="${INK}" opacity="0">${fadeIn(0.25 * i)}</circle>`));
    if (!opts.noLine) {
      const n = pts.length, mx = pts.reduce((t, p) => t + p[0], 0) / n, my = pts.reduce((t, p) => t + p[1], 0) / n;
      const m = pts.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((t, p) => t + (p[0] - mx) ** 2, 0), c = opts.origin ? 0 : my - m * mx, mm = opts.origin ? pts.reduce((t, p) => t + p[0] * p[1], 0) / pts.reduce((t, p) => t + p[0] * p[0], 0) : m;
      s += `<line x1="${x0}" y1="${y0 - c * h}" x2="${x0 + w}" y2="${y0 - (c + mm) * h}" stroke="${GOLD}" stroke-width="3" stroke-dasharray="600" stroke-dashoffset="600"><animate attributeName="stroke-dashoffset" from="600" to="0" begin="${0.25 * pts.length}s" dur="1s" fill="freeze"/></line>`;
    }
    if (opts.eq) s += `<g opacity="0">${fadeIn(0.25 * pts.length + 0.8)}<rect x="${x0 + 14}" y="${y0 - h - 6}" width="${opts.eqw || 190}" height="30" rx="8" fill="#fff4dd" stroke="${GOLD}"/>${lbl(x0 + 14 + (opts.eqw || 190) / 2, y0 - h + 14, opts.eq, INK, "middle", 13, 700)}</g>`;
    return s;
  };
  const note = (t) => `<g><rect x="16" y="14" width="${W - 32}" height="30" rx="9" fill="#ffffffd9" stroke="#e5dcc8"/>${lbl(W / 2, 34, t, INK, "middle", 13, 700)}</g>`;

  // ---------- reusable pieces
  const car = (x, y) => `<g transform="translate(${x} ${y})"><rect x="0" y="-22" width="60" height="22" rx="6" fill="${RED}"/><rect x="12" y="-36" width="34" height="16" rx="5" fill="${RED}"/><rect x="17" y="-33" width="11" height="10" rx="2" fill="#dbe9f5"/><rect x="31" y="-33" width="11" height="10" rx="2" fill="#dbe9f5"/><circle cx="14" cy="0" r="7" fill="${INK}"/><circle cx="46" cy="0" r="7" fill="${INK}"/></g>`;
  const vernier = (jaw, objW = 0) => `<g transform="translate(60 120)"><rect x="0" y="0" width="420" height="26" rx="3" fill="#cfd4d8" stroke="${STEEL}"/>${Array.from({ length: 41 }, (_, i) => `<line x1="${20 + i * 10}" y1="0" x2="${20 + i * 10}" y2="${i % 10 ? (i % 5 ? 7 : 11) : 15}" stroke="${INK}" stroke-width="1"/>`).join("")}<path d="M0 0 h22 v110 l-22 -20 z" fill="#b7bdc2" stroke="${STEEL}"/><g><path d="M${22 + jaw} 0 h70 v34 h-48 v76 l-22 -20 z" fill="#aab1b7" stroke="${STEEL}"/><rect x="${36 + jaw}" y="14" width="52" height="12" fill="#eef1f3" stroke="${STEEL}"/>${Array.from({ length: 11 }, (_, i) => `<line x1="${38 + jaw + i * 4.8}" y1="14" x2="${38 + jaw + i * 4.8}" y2="${i % 5 ? 19 : 22}" stroke="${INK}" stroke-width=".8"/>`).join("")}</g>${objW ? `<rect x="22" y="40" width="${objW}" height="50" rx="4" fill="${GOLD}" opacity=".85"/>` : ""}</g>`;

  const T = {};
  // ===================== PHYS2107 · Exp 1 — Graph plotting
  T.p1_exp1 = [
    { t: ["١. السيارة تتحرك ونسجّل موقعها", "1. The car moves; we record its position"], d: ["تتحرك السيارة على مسار مستقيم، ونسجّل موقعها x كل 2 s. المسافات بين العلامات تكبر لأن السيارة تتسارع.", "The car moves along a straight track; we record its position x every 2 s. The gaps grow because the car accelerates."],
      s: () => svg(bench(230) + `<line x1="30" y1="230" x2="530" y2="230" stroke="${INK}" stroke-width="3"/>` + [0, 9.2, 34, 83.8, 152.8, 232].map((x, i) => `<g opacity="0">${fadeIn(i * 0.7)}<line x1="${40 + x * 2}" y1="236" x2="${40 + x * 2}" y2="250" stroke="${RED}" stroke-width="2"/>${lbl(40 + x * 2, i % 2 ? 282 : 266, `t=${2 * i} s`, RED, "middle", 11)}</g>`).join("") +
        `<g>${car(10, 228)}<animateTransform attributeName="transform" type="translate" values="0 0;18 0;68 0;168 0;306 0;464 0" keyTimes="0;.2;.4;.6;.8;1" dur="3.5s" repeatCount="indefinite"/></g>` + note("x (m) at t = 0, 2, 4, 6, 8, 10 s")) },
    { t: ["٢. ننظّم البيانات في جدول", "2. Organise the data in a table"], d: ["نكتب الزمن في العمود الأول (المتغير المستقل) والموقع في الثاني، مع الوحدات في رأس كل عمود.", "Time goes in the first column (independent variable) and position in the second, with units in each header."],
      s: () => svg(`<g transform="translate(150 40)"><rect width="260" height="230" rx="10" fill="#fff" stroke="#d8cfbd"/><rect width="260" height="34" rx="10" fill="${INK}"/>${lbl(65, 23, "t (s)", "#fff")}${lbl(195, 23, "x (m)", "#fff")}` + [[0, 0], [2, 9.2], [4, 34.0], [6, 83.8], [8, 152.8], [10, 232.0]].map(([t, x], i) => `<g opacity="0">${fadeIn(0.4 + i * 0.4)}${lbl(65, 60 + i * 30, t, INK, "middle", 14, 500)}${lbl(195, 60 + i * 30, x.toFixed(1), INK, "middle", 14, 500)}</g>`).join("") + `<line x1="130" y1="34" x2="130" y2="230" stroke="#e5dcc8"/></g>`) },
    { t: ["٣. نحسب السرعة في منتصف كل فترة", "3. Velocity at the middle of each interval"], d: ["السرعة المتوسطة بين قراءتين = فرق الموقع ÷ فرق الزمن، ونسجّلها عند منتصف الفترة.", "Average velocity between two readings = Δx ÷ Δt, recorded at the middle time of the interval."],
      s: () => svg(note("v = Δx / Δt   at   t_mid = (t₁ + t₂)/2") + `<g transform="translate(60 70)">${lbl(0, 30, "x = 34.0 m at t = 4 s", BLUE, "start", 15)}${lbl(0, 62, "x = 83.8 m at t = 6 s", BLUE, "start", 15)}<g opacity="0">${fadeIn(0.8)}${lbl(0, 115, "v = (83.8 − 34.0) / (6 − 4) = 24.9 m/s", INK, "start", 17, 800)}</g><g opacity="0">${fadeIn(1.6)}${lbl(0, 150, "recorded at t_mid = 5 s", GREEN, "start", 15)}</g></g>`) },
    { t: ["٤. نرسم في الإكسل: Scatter with only Markers", "4. Excel: Scatter with only Markers"], d: ["نختار عمودي t_mid و v ثم Insert ← Scatter with only Markers. لا نوصل النقاط ببعضها.", "Select the t_mid and v columns, then Insert → Scatter with only Markers. Never join the points."],
      s: () => svg(fitPlot([[0.07, 0.07], [0.2, 0.15], [0.33, 0.3], [0.47, 0.42], [0.6, 0.48], [0.73, 0.6], [0.87, 0.75], [1, 0.9]], { xl: "Time t (s)", yl: "Velocity v (m/s)", noLine: true })) },
    { t: ["٥. نضيف خط أفضل مطابقة ونقرأ الميل والمقطع", "5. Add the trendline; read slope and intercept"], d: ["Add Trendline ← Linear ← Display Equation. الميل = التسارع، والمقطع = السرعة الابتدائية.", "Add Trendline → Linear → Display Equation. Slope = acceleration, intercept = initial velocity."],
      s: () => svg(fitPlot([[0.07, 0.07], [0.2, 0.15], [0.33, 0.3], [0.47, 0.42], [0.6, 0.48], [0.73, 0.6], [0.87, 0.75], [1, 0.9]], { xl: "Time t (s)", yl: "Velocity v (m/s)", m: 0.9, c: 0.0, eq: "y = 4.886x − 1.253" })) },
  ];

  // ===================== Exp 2 — Measurements & density
  T.p1_exp2 = [
    { t: ["١. أدوات القياس", "1. The measuring tools"], d: ["الورنية (دقة 0.02 mm) للأطوال المتوسطة، والميكرومتر (دقة 0.01 mm) للأشياء الرقيقة، والميزان الرقمي للكتلة.", "Vernier calliper (0.02 mm) for medium lengths, micrometer (0.01 mm) for thin objects, digital balance for mass."],
      s: () => svg(bench() + `<g transform="scale(.62) translate(30 170)">${vernier(40)}</g>` + `<g transform="translate(330 150)"><path d="M0 60 a50 50 0 0 1 50 -50 h20 v24 h-20 a26 26 0 0 0 -26 26 z" fill="#9aa3ab"/><rect x="70" y="14" width="40" height="16" fill="#cfd4d8"/><rect x="108" y="8" width="70" height="28" rx="4" fill="#b7bdc2"/></g><g transform="translate(430 205)"><rect width="110" height="50" rx="8" fill="${INK}"/><rect x="14" y="10" width="82" height="22" rx="3" fill="#bfe3c4"/>${lbl(55, 27, "24.80 g", INK, "middle", 13, 800)}</g>` + lbl(110, 290, "Vernier · 0.02 mm", INK, "middle", 12) + lbl(390, 290, "Micrometer · 0.01 mm", INK, "middle", 12) + lbl(485, 290, "Balance", INK, "middle", 12)) },
    { t: ["٢. نفحص الخطأ الصفري", "2. Check the zero error"], d: ["نغلق الفكين تمامًا: إذا انطبق صفر الورنية على صفر المسطرة فلا خطأ صفري، وإلا نطرحه من كل قراءة.", "Close the jaws fully: if the vernier zero lines up with the main zero there is no zero error; otherwise subtract it from every reading."],
      s: () => svg(`<g>${vernier(0)}</g>` + `<circle cx="104" cy="135" r="30" fill="none" stroke="${RED}" stroke-width="3"><animate attributeName="r" values="26;32;26" dur="1.4s" repeatCount="indefinite"/></circle>` + lbl(280, 270, "true reading = reading − zero error", RED, "middle", 15, 800)) },
    { t: ["٣. نقيس القطر والطول بالورنية", "3. Measure diameter and length with the vernier"], d: ["نضع الأسطوانة بين الفكين ونغلقهما بلطف، ثم نقرأ المسطرة الرئيسية + رقم خط الورنية المنطبق × 0.02 mm.", "Place the cylinder between the jaws and close gently; reading = main scale + coinciding vernier line × 0.02 mm."],
      s: () => svg(`<g>${vernier(70, 70)}<animateTransform attributeName="transform" type="translate" values="0 0;0 0" dur="1s"/></g>` + `<g opacity="0">${fadeIn(0.6)}${lbl(280, 270, "d = 12 mm + 35 × 0.02 mm = 12.70 mm", INK, "middle", 16, 800)}</g>`) },
    { t: ["٤. الميكرومتر مع السقّاطة", "4. Micrometer with the ratchet"], d: ["ندير السقّاطة (ratchet) حتى تصدر صوت طقطقة، فيكون الضغط ثابتًا. القراءة = المسطرة + الأسطوانة × 0.01 mm.", "Turn the ratchet until it clicks for a constant pressure. Reading = sleeve + thimble × 0.01 mm."],
      s: () => svg(bench() + `<g transform="translate(90 100)"><path d="M0 120 a90 90 0 0 1 90 -90 h40 v36 h-40 a54 54 0 0 0 -54 54 z" fill="#9aa3ab"/><rect x="128" y="36" width="12" height="24" fill="${STEEL}"/><circle cx="160" cy="48" r="16" fill="${GOLD}"/><rect x="176" y="34" width="110" height="28" fill="#cfd4d8"/>${Array.from({ length: 19 }, (_, i) => `<line x1="${180 + i * 5.5}" y1="48" x2="${180 + i * 5.5}" y2="${i % 2 ? 54 : 40}" stroke="${INK}"/>`).join("")}<g><rect x="286" y="26" width="90" height="44" rx="6" fill="#b7bdc2"/>${Array.from({ length: 9 }, (_, i) => `<line x1="286" y1="${30 + i * 4.5}" x2="${i % 5 ? 294 : 300}" y2="${30 + i * 4.5}" stroke="${INK}"/>`).join("")}<animateTransform attributeName="transform" type="translate" values="0 0;-6 0;0 0" dur="2s" repeatCount="indefinite"/></g><rect x="376" y="34" width="40" height="28" rx="4" fill="${STEEL}"/></g>` + lbl(280, 290, "3.00 mm + 9 × 0.01 mm = 3.09 mm", INK, "middle", 15, 800)) },
    { t: ["٥. نقيس الكتلة ثم نحسب الكثافة", "5. Weigh, then compute the density"], d: ["الحجم من القياسات، ثم الكثافة = الكتلة ÷ الحجم. ونرسم الكتلة مقابل الحجم: الميل = الكثافة.", "Volume from the measurements, then density = mass ÷ volume. Plot mass vs volume: slope = density."],
      s: () => svg(fitPlot([[0.15, 0.18], [0.35, 0.33], [0.55, 0.52], [0.8, 0.74], [1, 0.92]], { xl: "Volume V (cm³)", yl: "Mass m (g)", origin: true, m: 0.92, c: 0, eq: "slope = ρ = 7.87 g/cm³", eqw: 220 })) },
  ];

  // ===================== Exp 3 — Free fall
  const timer = (on) => `<g transform="translate(250 40)"><rect x="-40" y="0" width="80" height="44" rx="6" fill="${INK}"/>${lbl(0, 27, "50 Hz", on ? GOLD : "#aaa", "middle", 13, 800)}${on ? `<rect x="36" y="16" width="14" height="6" fill="${GOLD}">${anim("x", "36;42;36", 0.1)}</rect>` : ""}</g>`;
  T.p1_exp3 = [
    { t: ["١. تركيب المؤقت والشريط", "1. Set up the timer and tape"], d: ["نثبّت المؤقت أعلى الحامل، ونمرّر الشريط الورقي في الموجّهات تحت قرص الكربون، ونعلّق الثقل في طرفه.", "Clamp the timer high on the stand, thread the paper tape through the guides under the carbon disc, and hang the mass on its end."],
      s: () => svg(bench() + stand(250, 20) + timer(false) + `<rect x="246" y="84" width="8" height="120" fill="#f4efe2" stroke="#cfc6b2"/><rect x="236" y="204" width="28" height="30" rx="4" fill="${INK}"/>` + lbl(330, 70, "ticker timer", INK, "start") + lbl(275, 150, "paper tape", INK, "start", 12) + lbl(275, 225, "100 g mass", INK, "start", 12)) },
    { t: ["٢. نشغّل المؤقت: 50 نقطة في الثانية", "2. Switch on: 50 dots per second"], d: ["المطرقة تتذبذب مع التيار المتردد 50 Hz، فالزمن بين كل نقطتين = 1/50 = 0.02 s.", "The hammer vibrates with the 50 Hz AC supply, so the time between two dots = 1/50 = 0.02 s."],
      s: () => svg(bench() + stand(250, 20) + timer(true) + `<rect x="246" y="84" width="8" height="120" fill="#f4efe2" stroke="#cfc6b2"/><rect x="236" y="204" width="28" height="30" rx="4" fill="${INK}"/>` + lbl(380, 140, "Δt = 1/50 s = 0.02 s", RED, "middle", 17, 800)) },
    { t: ["٣. نترك الثقل يسقط", "3. Release the mass"], d: ["نمسك الشريط عموديًا (لتقليل الاحتكاك) ثم نفلته. المسافات بين النقاط تكبر لأن الجسم يتسارع.", "Hold the tape vertical (less friction), then release. The dot spacing grows because the mass accelerates."],
      s: () => { let dots = ""; [0, 2, 6, 12, 20, 30, 42, 56, 72, 90].forEach((y, i) => (dots += `<circle cx="250" cy="${92 + y * 1.6}" r="3" fill="${INK}" opacity="0">${anim("opacity", "0;0;1;1", 2.4, `keyTimes="0;${(0.1 + i * 0.08).toFixed(2)};${(0.12 + i * 0.08).toFixed(2)};1"`)}</circle>`));
        return svg(bench() + stand(250, 20) + timer(true) + `<rect x="246" y="84" width="8" height="170" fill="#f4efe2" stroke="#cfc6b2"/>` + dots + `<rect x="236" y="100" width="28" height="30" rx="4" fill="${INK}">${anim("y", "100;100;230;230", 2.4, 'keyTimes="0;.1;.9;1" calcMode="spline" keySplines="0 0 1 1;.5 0 1 1;0 0 1 1"')}</rect>`); } },
    { t: ["٤. نحلّل الشريط", "4. Analyse the tape"], d: ["نتجاهل أول النقاط المتلاصقة ونختار نقطة واضحة كبداية t = 0، ثم نقيس المسافة y من نقطة الصفر لكل نقطة، والزمن k/50.", "Skip the crowded first dots, choose a clear dot as t = 0, then measure y from the zero dot for each dot; time = k/50."],
      s: () => { const ys = [0, 0.7, 2.0, 3.5, 5.2, 7.4]; return svg(`<rect x="30" y="80" width="500" height="44" fill="#ecebe6" stroke="${STEEL}"/>` + ys.map((y, i) => `<circle cx="${80 + y * 58}" cy="102" r="5" fill="${INK}"/><g opacity="0">${fadeIn(0.3 + i * 0.35)}<line x1="${80 + y * 58}" y1="128" x2="${80 + y * 58}" y2="170" stroke="${RED}" stroke-dasharray="3 3"/>${lbl(80 + y * 58, 188, `${i}/50`, RED, "middle", 12)}${lbl(80 + y * 58, 208, `${y.toFixed(2)}`, BLUE, "middle", 12)}</g>`).join("") + lbl(22, 188, "t (s)", RED, "start", 12) + lbl(22, 208, "y (cm)", BLUE, "start", 11) + note("t = 0 at a clear dot · y measured from that dot")); } },
    { t: ["٥. نرسم y/t مقابل t", "5. Plot y/t against t"], d: ["خط مستقيم: الميل = g/2 والمقطع = v₀. إذن g = 2 × الميل.", "A straight line: slope = g/2, intercept = v₀. So g = 2 × slope."],
      s: () => svg(fitPlot([[0.2, 0.32], [0.4, 0.5], [0.6, 0.6], [0.8, 0.7], [1, 0.82]], { xl: "t (s)", yl: "y/t (cm/s)", m: 0.6, c: 0.22, eq: "y = 465x + 28.6  →  g = 930 cm/s²", eqw: 280 })) },
  ];

  // ===================== Exp 4 — Hooke's law
  const spring = (len, x = 250, top = 50, coils = 12) => { let p = `M${x} ${top}`; const step = len / (coils * 2); for (let i = 0; i < coils * 2; i++) p += ` L${x + (i % 2 ? -14 : 14)} ${top + step * (i + 0.5)}`; return `<path d="${p} L${x} ${top + len}" fill="none" stroke="${INK}" stroke-width="2.2"/>`; };
  const hanger = (len, n, x = 250, top = 50) => `${spring(len, x, top)}<line x1="${x}" y1="${top + len}" x2="${x}" y2="${top + len + 10}" stroke="${INK}" stroke-width="2"/>${Array.from({ length: n }, (_, i) => `<rect x="${x - 22}" y="${top + len + 10 + i * 13}" width="44" height="12" rx="2" fill="${i ? GOLD : STEEL}" stroke="${INK}" stroke-width=".6"/>`).join("")}<line x1="${x + 14}" y1="${top + len + 6}" x2="${x + 62}" y2="${top + len + 6}" stroke="${RED}" stroke-width="2.5"/>`;
  const ruler = (x = 320, top = 50, h = 200) => `<rect x="${x}" y="${top}" width="26" height="${h}" fill="#f3e9c9" stroke="#b9a978"/>${Array.from({ length: h / 10 + 1 }, (_, i) => `<line x1="${x}" y1="${top + i * 10}" x2="${x + (i % 5 ? 8 : 14)}" y2="${top + i * 10}" stroke="${INK}" stroke-width=".8"/>`).join("")}`;
  T.p1_exp4 = [
    { t: ["١. نعلّق كتلة مرجعية 100 g", "1. Hang a 100 g reference mass"], d: ["تشدّ الكتلة الابتدائية النابض وتفك لفاته المتلاصقة، ونعتبر موضع المؤشر عندها الصفر (m₀ = 0).", "The first mass stretches the spring and opens its coils; the pointer position here is taken as zero (m₀ = 0)."],
      s: () => svg(bench() + stand(180, 26) + `<rect x="176" y="40" width="80" height="10" fill="${STEEL}"/>` + hanger(100, 1) + ruler() + lbl(400, 166, "reference: x = 0", RED, "start", 14, 800)) },
    { t: ["٢. نضيف الكتل ونقرأ الاستطالة", "2. Add masses and read the extension"], d: ["نضيف كتلًا متساوية (مثل 20 g) ونقرأ موضع المؤشر على المسطرة بعد كل إضافة.", "Add equal masses (e.g. 20 g) and read the pointer on the ruler after each addition."],
      s: () => svg(bench() + stand(180, 26) + `<rect x="176" y="40" width="80" height="10" fill="${STEEL}"/>` + `<g>${hanger(100, 1)}<animate attributeName="opacity" values="1;0;0;0;1" keyTimes="0;.25;.5;.75;1" dur="4s" repeatCount="indefinite"/></g><g opacity="0">${hanger(106, 2)}<animate attributeName="opacity" values="0;1;0;0;0" keyTimes="0;.25;.5;.75;1" dur="4s" repeatCount="indefinite"/></g><g opacity="0">${hanger(112, 3)}<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.25;.5;.75;1" dur="4s" repeatCount="indefinite"/></g><g opacity="0">${hanger(118, 4)}<animate attributeName="opacity" values="0;0;0;1;0" keyTimes="0;.25;.5;.75;1" dur="4s" repeatCount="indefinite"/></g>` + ruler() + lbl(400, 120, "x ∝ m", INK, "start", 18, 800)) },
    { t: ["٣. نتأكد أننا لم نتجاوز حد المرونة", "3. Stay within the elastic limit"], d: ["عند إزالة الكتل يجب أن يعود المؤشر إلى الصفر؛ إذا لم يعد فقد تجاوز النابض حد المرونة.", "When the masses are removed the pointer must return to zero; if not, the spring passed its elastic limit."],
      s: () => svg(bench() + stand(180, 26) + `<rect x="176" y="40" width="80" height="10" fill="${STEEL}"/>` + `<g>${hanger(100, 1)}</g>` + ruler() + lbl(400, 150, "back to x = 0 ✓", GREEN, "start", 16, 800)) },
    { t: ["٤. نرسم الاستطالة مقابل الكتلة", "4. Plot extension against mass"], d: ["خط مستقيم يمر بالأصل، ميله = g/k. إذن k = g ÷ الميل (بعد تحويل الوحدات إلى m و kg).", "A straight line through the origin with slope g/k, so k = g ÷ slope (convert to m and kg first)."],
      s: () => svg(fitPlot([[0.2, 0.16], [0.4, 0.31], [0.6, 0.47], [0.8, 0.62], [1, 0.78]], { xl: "Mass m (kg)", yl: "Extension x (m)", origin: true, m: 0.78, c: 0, eq: "k = g / slope", eqw: 170 })) },
  ];

  // ===================== Exp 5 — Center of mass
  const stick = (cx = 280, y = 150, ball) => `<rect x="${cx - 220}" y="${y - 7}" width="440" height="14" rx="3" fill="${WOOD}" stroke="#a5814a"/>${Array.from({ length: 11 }, (_, i) => `<line x1="${cx - 220 + i * 44}" y1="${y - 7}" x2="${cx - 220 + i * 44}" y2="${y}" stroke="${INK}" stroke-width=".8"/>${lbl(cx - 220 + i * 44, y + 22, i * 10, "#6b6151", "middle", 10, 500)}`).join("")}${ball !== undefined ? `<circle cx="${cx - 220 + ball * 4.4}" cy="${y - 17}" r="10" fill="${STEEL}" stroke="${INK}"/>` : ""}`;
  const wedge = (x, y = 157) => `<path d="M${x} ${y} l-14 30 h28 z" fill="${INK}"/>`;
  T.p1_exp5 = [
    { t: ["١. خدعة الإصبعين", "1. The two-finger trick"], d: ["نضع المسطرة على إصبعين متباعدين ونقرّبهما ببطء: يلتقيان دائمًا تحت مركز الكتلة.", "Rest the stick on two separated fingers and slide them together slowly: they always meet under the centre of mass."],
      s: () => svg(stick() + `<g><rect x="80" y="157" width="22" height="40" rx="10" fill="#e9b996">${anim("x", "80;269;80", 4)}</rect><rect x="440" y="157" width="22" height="40" rx="10" fill="#e9b996">${anim("x", "440;291;440", 4)}</rect></g>` + lbl(280, 240, "fingers meet at the CM (50 cm)", INK, "middle", 15, 800)) },
    { t: ["٢. مركز كتلة المسطرة وحدها", "2. CM of the stick alone"], d: ["نوازن المسطرة على حافة حادة: تتزن عند 50 cm تقريبًا لأن كثافتها منتظمة.", "Balance the stick on a knife edge: it balances near 50 cm because its density is uniform."],
      s: () => svg(stick() + wedge(280) + lbl(280, 240, "x₁ = 50 cm  (uniform stick)", INK, "middle", 15, 800)) },
    { t: ["٣. نضيف الكرة بالمعجون", "3. Add the ball with putty"], d: ["نثبّت الكرة عند موضع X₂ فيتحرك مركز الكتلة نحوها، ونبحث عن نقطة الاتزان الجديدة X_s-com.", "Fix the ball at X₂; the CM shifts toward it. Find the new balance point X_s-com."],
      s: () => svg(stick(280, 150, 80) + wedge(338) + `<line x1="338" y1="100" x2="338" y2="130" stroke="${RED}" stroke-width="2"/>` + lbl(338, 92, "X_s-com", RED, "middle", 13, 800) + lbl(412, 118, "X₂", INK, "middle", 13, 800)) },
    { t: ["٤. نكرر ونرسم", "4. Repeat and plot"], d: ["نغيّر موضع الكرة ونسجّل نقطة الاتزان كل مرة، ثم نرسم X_s-com مقابل X₂: الميل = m₂/M.", "Move the ball, record the balance point each time, then plot X_s-com vs X₂: slope = m₂/M."],
      s: () => svg(fitPlot([[0.1, 0.42], [0.3, 0.5], [0.5, 0.58], [0.7, 0.66], [0.9, 0.74]], { xl: "X₂ (cm)", yl: "X_s-com (cm)", m: 0.4, c: 0.38, eq: "slope = m₂ / M", eqw: 160 })) },
  ];

  // ===================== Exp 6 — Simple pendulum
  const pend = (L, amp, dur, x = 280, top = 40, color = INK) => `<g><line x1="${x}" y1="${top}" x2="${x}" y2="${top + L}" stroke="${color}" stroke-width="1.6"/><circle cx="${x}" cy="${top + L + 12}" r="12" fill="${GOLD}" stroke="${INK}"/><animateTransform attributeName="transform" type="rotate" values="${amp} ${x} ${top};${-amp} ${x} ${top};${amp} ${x} ${top}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g>`;
  const clamp = (x = 280, top = 40) => `<rect x="${x - 60}" y="${top - 12}" width="120" height="12" fill="${STEEL}"/>`;
  T.p1_exp6 = [
    { t: ["١. نقيس طول البندول", "1. Measure the pendulum length"], d: ["الطول L من نقطة التعليق إلى مركز الكرة (وليس إلى أعلاها).", "Length L is from the suspension point to the centre of the bob (not its top)."],
      s: () => svg(clamp() + `<line x1="280" y1="40" x2="280" y2="220" stroke="${INK}" stroke-width="1.6"/><circle cx="280" cy="232" r="12" fill="${GOLD}" stroke="${INK}"/><line x1="320" y1="40" x2="320" y2="232" stroke="${RED}" stroke-width="2" marker-end="url(#a)" marker-start="url(#a)"/><defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${RED}"/></marker></defs>` + lbl(335, 140, "L (to the centre)", RED, "start", 14, 800)) },
    { t: ["٢. نزيحه بزاوية صغيرة ونتركه", "2. Displace by a small angle and release"], d: ["زاوية صغيرة (أقل من 10° تقريبًا) حتى تبقى الحركة توافقية بسيطة وتصح العلاقة.", "A small angle (below about 10°) keeps the motion simple harmonic so the formula holds."],
      s: () => svg(clamp() + pend(180, 9, 2.4) + lbl(420, 120, "θ < 10°", INK, "start", 18, 800)) },
    { t: ["٣. نقيس زمن 20 ذبذبة", "3. Time 20 oscillations"], d: ["نقيس زمن عدة ذبذبات (10 أو 20) ثم نقسم على عددها؛ هذا يقلل خطأ زمن رد الفعل.", "Time several oscillations (10 or 20) and divide by their number; this reduces the reaction-time error."],
      s: () => svg(clamp() + pend(180, 9, 2.4) + `<g transform="translate(430 150)"><circle r="44" fill="#fff" stroke="${INK}" stroke-width="3"/><line x1="0" y1="0" x2="0" y2="-34" stroke="${RED}" stroke-width="3"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.4s" repeatCount="indefinite"/></line>${lbl(0, 66, "T = t₂₀ / 20", INK, "middle", 14, 800)}</g>`) },
    { t: ["٤. نغيّر الطول ونكرر", "4. Change the length and repeat"], d: ["البندول الأقصر يتذبذب أسرع: الدورة تتناسب مع الجذر التربيعي للطول ولا تعتمد على الكتلة.", "A shorter pendulum swings faster: the period grows with √L and does not depend on the mass."],
      s: () => svg(`<rect x="100" y="28" width="360" height="12" fill="${STEEL}"/>` + pend(80, 12, 1.6, 190) + pend(200, 8, 2.53, 370) + lbl(190, 160, "short L → small T", BLUE, "middle", 13, 800) + lbl(370, 285, "long L → large T", RED, "middle", 13, 800)) },
    { t: ["٥. نرسم T² مقابل L", "5. Plot T² against L"], d: ["خط مستقيم يمر بالأصل، ميله = 4π²/g. إذن g = 4π² ÷ الميل.", "A straight line through the origin with slope 4π²/g, so g = 4π² ÷ slope."],
      s: () => svg(fitPlot([[0.12, 0.1], [0.37, 0.3], [0.62, 0.5], [0.87, 0.7], [1, 0.8]], { xl: "L (m)", yl: "T² (s²)", origin: true, m: 0.8, c: 0, eq: "g = 4π² / slope", eqw: 170 })) },
  ];

  function mount(host, key, { AR, T: Tr }) {
    const steps = T[key]; if (!steps) return;
    let i = 0, timer = null;
    host.innerHTML = `<div class="lt"><div class="ltdots">${steps.map((_, k) => `<button type="button" class="ltdot" data-k="${k}" aria-label="${k + 1}">${k + 1}</button>`).join("")}</div>
      <div class="ltstage"></div><h4 class="ltt"></h4><p class="ltd"></p>
      <div class="acts"><button class="btn ghost" type="button" data-a="prev">${Tr("السابق", "Previous")}</button><button class="btn gold" type="button" data-a="next">${Tr("التالي", "Next")}</button><button class="btn ghost" type="button" data-a="play">${Tr("▶ تشغيل تلقائي", "▶ Auto-play")}</button></div></div>`;
    const show = k => {
      i = (k + steps.length) % steps.length; const st = steps[i];
      host.querySelector(".ltstage").innerHTML = st.s();
      host.querySelector(".ltt").textContent = AR ? st.t[0] : st.t[1];
      host.querySelector(".ltd").textContent = AR ? st.d[0] : st.d[1];
      host.querySelectorAll(".ltdot").forEach((b, k2) => b.setAttribute("aria-pressed", k2 === i));
    };
    host.addEventListener("click", e => {
      const d = e.target.closest(".ltdot"); if (d) { stop(); show(+d.dataset.k); return; }
      const a = e.target.closest("[data-a]"); if (!a) return;
      if (a.dataset.a === "prev") { stop(); show(i - 1); }
      if (a.dataset.a === "next") { stop(); show(i + 1); }
      if (a.dataset.a === "play") { if (timer) stop(); else { timer = setInterval(() => show(i + 1), 5500); a.textContent = Tr("⏸ إيقاف", "⏸ Pause"); } }
    });
    function stop() { if (timer) { clearInterval(timer); timer = null; host.querySelector('[data-a="play"]').textContent = Tr("▶ تشغيل تلقائي", "▶ Auto-play"); } }
    show(0);
  }
  window.LABTOUR = { steps: T, mount };
})();
