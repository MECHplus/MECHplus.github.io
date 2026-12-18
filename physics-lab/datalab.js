(() => {
// ---------------------------------------------------------------- specs
// col: {h, def:[...]} input  |  {h, f:"A{r}/50", js:(g,i)=>value, last:false}  (last:false → no value on last row)
// res: {l:[ar,en], f:"SLOPE(...)", js:(c)=>value, d:digits}   tokens: {a}{b} first/last data row, {b1} last-1, {R0} result cell, {P0} param cell
const PI = Math.PI;
const S = {
p1_exp1: { title: "PHYS2107 · Exp 1 — Graph Plotting", file: "Exp1_Graph_Plotting",
  cols: [{ h: "t (s)", def: [0, 2, 4, 6, 8, 10, 12, 14, 16] }, { h: "x (m)", def: [0, 9.2, 34.0, 83.8, 152.8, 232.0, 331.2, 455.2, 605.2] },
         { h: "t_mid (s)", f: "(A{r}+A{r1})/2", js: (g, i) => (g(0, i) + g(0, i + 1)) / 2, last: false, d: 1 },
         { h: "v (m/s)", f: "(B{r1}-B{r})/(A{r1}-A{r})", js: (g, i) => (g(1, i + 1) - g(1, i)) / (g(0, i + 1) - g(0, i)), last: false, d: 2 }],
  params: [], chart: { x: 2, y: 3, title: "Velocity of the car vs time", xt: "Time t (s)", yt: "Velocity v (m/s)" }, rowsLess: 1,
  res: [{ l: ["الميل = التسارع (m/s²)", "slope = acceleration (m/s²)"], f: "SLOPE(D{a}:D{b1},C{a}:C{b1})", js: c => c.fit(2, 3).m, d: 3 },
        { l: ["المقطع = السرعة الابتدائية (m/s)", "intercept = v₀ (m/s)"], f: "INTERCEPT(D{a}:D{b1},C{a}:C{b1})", js: c => c.fit(2, 3).c, d: 2 },
        { l: ["متوسط t", "mean t"], f: "AVERAGE(C{a}:C{b1})", js: c => c.fit(2, 3).mx, d: 2 },
        { l: ["متوسط v", "mean v"], f: "AVERAGE(D{a}:D{b1})", js: c => c.fit(2, 3).my, d: 2 },
        { l: ["تحقق: c = ȳ − m x̄", "check: c = ȳ − m x̄"], f: "{R3}-{R0}*{R2}", js: c => c.fit(2, 3).my - c.fit(2, 3).m * c.fit(2, 3).mx, d: 2 }],
  steps: [["اكتب الزمن t في العمود A والموقع x في العمود B.", "Type time t in column A and position x in column B."],
          ["العمود C هو منتصف الفترة الزمنية: =(A6+A7)/2، ثم اسحب الصيغة للأسفل.", "Column C is the mid-time: =(A6+A7)/2, then drag the formula down."],
          ["العمود D هو السرعة المتوسطة: =(B7-B6)/(A7-A6)، ثم اسحب الصيغة للأسفل.", "Column D is the average velocity: =(B7-B6)/(A7-A6), then drag down."],
          ["ظلّل العمودين C و D، ثم Insert ← Scatter ← Scatter with only Markers.", "Select columns C and D, then Insert → Scatter → Scatter with only Markers."],
          ["اضغط على النقاط بالزر الأيمن ← Add Trendline ← Linear، وفعّل Display Equation on chart.", "Right-click the points → Add Trendline → Linear, and tick Display Equation on chart."],
          ["من Chart Elements أضف Chart Title و Axis Titles واكتب الكميات بالوحدات.", "From Chart Elements add the Chart Title and Axis Titles, with units."],
          ["الميل في المعادلة هو التسارع، والمقطع هو السرعة الابتدائية. ويمكن التحقق بالدالتين SLOPE و INTERCEPT.", "The slope of the equation is the acceleration and the intercept is v₀; check with SLOPE and INTERCEPT."],
          ["لحساب c يدويًا: c = ȳ − m x̄ باستخدام AVERAGE، ويجب أن يساوي مقطع الإكسل.", "To get c by hand: c = ȳ − m x̄ using AVERAGE; it must equal Excel's intercept."]] },
p1_exp2: { title: "PHYS2107 · Exp 2 — Measurements & Density", file: "Exp2_Density",
  cols: [{ h: "d (cm)", def: [0.952, 1.270, 1.588, 1.905] }, { h: "l (cm)", def: [2.010, 2.505, 3.010, 3.495] }, { h: "m (g)", def: [11.33, 24.80, 47.10, 78.16] },
         { h: "V (cm³)", f: "PI()*(A{r}/2)^2*B{r}", js: (g, i) => PI * (g(0, i) / 2) ** 2 * g(1, i), d: 3 }],
  params: [{ l: ["الكثافة المقبولة (g/cm³)", "accepted density (g/cm³)"], v: 7.87 }], chart: { x: 3, y: 2, title: "Mass vs Volume", xt: "Volume V (cm³)", yt: "Mass m (g)" },
  res: [{ l: ["الكثافة = الميل (g/cm³)", "density = slope (g/cm³)"], f: "SLOPE(C{a}:C{b},D{a}:D{b})", js: c => c.fit(3, 2).m, d: 3 },
        { l: ["نسبة الفرق %", "% difference"], f: "ABS({P0}-{R0})/{P0}*100", js: c => Math.abs(c.p[0] - c.fit(3, 2).m) / c.p[0] * 100, d: 2 }],
  steps: [["قِس القطر d والطول l لكل أسطوانة واكتبهما بالسنتيمتر، والكتلة m بالغرام.", "Enter diameter d and length l (cm) and mass m (g) for each cylinder."],
          ["العمود D يحسب الحجم: =PI()*(A6/2)^2*B6.", "Column D computes the volume: =PI()*(A6/2)^2*B6."],
          ["ارسم الكتلة (y) مقابل الحجم (x) بنوع Scatter with only Markers، وأضف Linear trendline.", "Plot mass (y) vs volume (x) as Scatter with only Markers and add a Linear trendline."],
          ["الميل هو الكثافة؛ قارنه بجدول الكثافات لتحديد المادة.", "The slope is the density; compare with the table to identify the material."]] },
p1_exp3: { title: "PHYS2107 · Exp 3 — Free Fall", file: "Exp3_Free_Fall",
  cols: [{ h: "dot n", def: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, { h: "y (cm)", def: [1.43, 3.27, 5.41, 8.05, 10.97, 14.37, 18.05, 22.21, 26.65, 31.58] },
         { h: "t (s)", f: "A{r}/50", js: (g, i) => g(0, i) / 50, d: 2 }, { h: "y/t (cm/s)", f: "B{r}/C{r}", js: (g, i) => g(1, i) / (g(0, i) / 50), d: 1 }],
  params: [], chart: { x: 2, y: 3, title: "y/t versus t", xt: "t (s)", yt: "y/t (cm/s)" },
  res: [{ l: ["الميل (cm/s²)", "slope (cm/s²)"], f: "SLOPE(D{a}:D{b},C{a}:C{b})", js: c => c.fit(2, 3).m, d: 1 }, { l: ["g = 2 × الميل", "g = 2 × slope"], f: "2*{R0}", js: c => 2 * c.fit(2, 3).m, d: 1 },
        { l: ["v₀ = المقطع (cm/s)", "v₀ = intercept (cm/s)"], f: "INTERCEPT(D{a}:D{b},C{a}:C{b})", js: c => c.fit(2, 3).c, d: 1 }, { l: ["الفرق عن 980 %", "% diff from 980"], f: "ABS(980-{R1})/980*100", js: c => Math.abs(980 - 2 * c.fit(2, 3).m) / 9.8, d: 2 }],
  steps: [["اكتب رقم النقطة n والمسافة y من نقطة البداية بالسنتيمتر.", "Enter the dot number n and its distance y from the start dot (cm)."], ["t = n/50 لأن المؤقت 50 Hz.", "t = n/50 because the timer is 50 Hz."],
          ["العمود D يحسب y/t، ثم ارسم y/t مقابل t وأضف Linear trendline.", "Column D computes y/t; plot y/t vs t and add a Linear trendline."], ["g = 2 × الميل، والمقطع هو v₀.", "g = 2 × slope and the intercept is v₀."]] },
p1_exp4: { title: "PHYS2107 · Exp 4 — Hooke's Law", file: "Exp4_Hookes_Law",
  cols: [{ h: "m (g)", def: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200] }, { h: "x (mm)", def: [0.0, 16.0, 31.0, 47.2, 63.2, 78.1, 94.5, 109.3, 125.7, 140.9, 157.2] }],
  params: [{ l: ["g (m/s²)", "g (m/s²)"], v: 9.8 }], chart: { x: 0, y: 1, title: "Extension vs mass", xt: "Mass m (g)", yt: "Extension x (mm)" },
  res: [{ l: ["الميل (mm/g = m/kg)", "slope (mm/g = m/kg)"], f: "SLOPE(B{a}:B{b},A{a}:A{b})", js: c => c.fit(0, 1).m, d: 4 }, { l: ["k = g / الميل (N/m)", "k = g / slope (N/m)"], f: "{P0}/{R0}", js: c => c.p[0] / c.fit(0, 1).m, d: 2 }],
  steps: [["اكتب الكتلة المضافة بالغرام والاستطالة بالملّيمتر.", "Enter the added mass (g) and the extension (mm)."], ["ارسم الاستطالة مقابل الكتلة وأضف Linear trendline.", "Plot extension vs mass and add a Linear trendline."],
          ["الميل بوحدة mm/g يساوي m/kg، و k = g / الميل.", "The slope in mm/g equals m/kg, and k = g / slope."]] },
p1_exp5: { title: "PHYS2107 · Exp 5 — Center of Mass", file: "Exp5_Center_of_Mass",
  cols: [{ h: "X2 (cm)", def: [15, 30, 45, 60, 75, 90] }, { h: "trial 1", def: [36.0, 41.7, 48.0, 53.8, 60.0, 66.2] }, { h: "trial 2", def: [36.1, 41.8, 48.5, 54.2, 59.7, 65.5] }, { h: "trial 3", def: [35.9, 41.7, 47.8, 54.1, 60.0, 65.8] },
         { h: "average (cm)", f: "AVERAGE(B{r}:D{r})", js: (g, i) => (g(1, i) + g(2, i) + g(3, i)) / 3, d: 2 }],
  params: [{ l: ["الكتلة الكلية M (g)", "total mass M (g)"], v: 200 }, { l: ["كتلة المسطرة m₁ (g)", "stick mass m₁ (g)"], v: 130 }], chart: { x: 0, y: 4, title: "Center of mass of the system vs X2", xt: "X2 (cm)", yt: "X s-com (cm)" },
  res: [{ l: ["الميل = m₂/M", "slope = m₂/M"], f: "SLOPE(E{a}:E{b},A{a}:A{b})", js: c => c.fit(0, 4).m, d: 4 }, { l: ["المقطع = m₁x₁/M (cm)", "intercept = m₁x₁/M (cm)"], f: "INTERCEPT(E{a}:E{b},A{a}:A{b})", js: c => c.fit(0, 4).c, d: 2 },
        { l: ["m₂ = الميل × M (g)", "m₂ = slope × M (g)"], f: "{R0}*{P0}", js: c => c.fit(0, 4).m * c.p[0], d: 1 }, { l: ["x₁ = المقطع × M / m₁ (cm)", "x₁ = intercept × M / m₁ (cm)"], f: "{R1}*{P0}/{P1}", js: c => c.fit(0, 4).c * c.p[0] / c.p[1], d: 1 }],
  steps: [["اكتب موضع الكرة X₂ وقراءات نقطة الاتزان الثلاث.", "Enter the ball position X₂ and the three balance readings."], ["العمود E يحسب المتوسط.", "Column E computes the average."],
          ["ارسم المتوسط مقابل X₂ وأضف Linear trendline.", "Plot the average vs X₂ and add a Linear trendline."], ["m₂ = الميل × M، و x₁ = المقطع × M ÷ m₁.", "m₂ = slope × M and x₁ = intercept × M ÷ m₁."]] },
p1_exp6: { title: "PHYS2107 · Exp 6 — Simple Pendulum", file: "Exp6_Simple_Pendulum",
  cols: [{ h: "L (m)", def: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] }, { h: "t20 (s)", def: [13.09, 18.52, 22.68, 26.19, 29.28, 32.07, 34.64, 37.03] },
         { h: "T (s)", f: "B{r}/20", js: (g, i) => g(1, i) / 20, d: 4 }, { h: "T² (s²)", f: "C{r}^2", js: (g, i) => (g(1, i) / 20) ** 2, d: 4 }],
  params: [], chart: { x: 0, y: 3, title: "T² versus L", xt: "L (m)", yt: "T² (s²)" },
  res: [{ l: ["الميل (s²/m)", "slope (s²/m)"], f: "SLOPE(D{a}:D{b},A{a}:A{b})", js: c => c.fit(0, 3).m, d: 3 }, { l: ["g = 4π² / الميل", "g = 4π² / slope"], f: "4*PI()^2/{R0}", js: c => 4 * PI * PI / c.fit(0, 3).m, d: 2 },
        { l: ["الفرق عن 9.8 %", "% diff from 9.8"], f: "ABS(9.8-{R1})/9.8*100", js: c => Math.abs(9.8 - 4 * PI * PI / c.fit(0, 3).m) / 0.098, d: 2 }],
  steps: [["اكتب الطول L بالمتر وزمن 20 اهتزازة.", "Enter the length L (m) and the time for 20 oscillations."], ["T = t₂₀/20، ثم T².", "T = t₂₀/20, then T²."],
          ["ارسم T² مقابل L وأضف Linear trendline.", "Plot T² vs L and add a Linear trendline."], ["g = 4π² ÷ الميل.", "g = 4π² ÷ slope."]] },
p2_exp1: { title: "PHYS2108 · Exp 1 — Error Analysis", file: "Exp1_Error_Analysis",
  cols: [{ h: "x (cm)", def: [0.49, 1.04, 1.72, 2.26] }, { h: "Δx (cm)", def: [0.05, 0.05, 0.05, 0.05] }, { h: "F (N)", def: [80, 150, 240, 300] }, { h: "ΔF (N)", def: [10, 10, 10, 10] }],
  params: [], chart: { x: 0, y: 2, title: "Load vs extension", xt: "x (cm)", yt: "F (N)" },
  res: [{ l: ["الميل k (N/cm)", "slope k (N/cm)"], f: "INDEX(LINEST(C{a}:C{b},A{a}:A{b},TRUE,TRUE),1,1)", js: c => c.fit(0, 2).m, d: 2 }, { l: ["خطأ الميل", "slope error"], f: "INDEX(LINEST(C{a}:C{b},A{a}:A{b},TRUE,TRUE),2,1)", js: c => c.fit(0, 2).sm, d: 2 },
        { l: ["المقطع (N)", "intercept (N)"], f: "INDEX(LINEST(C{a}:C{b},A{a}:A{b},TRUE,TRUE),1,2)", js: c => c.fit(0, 2).c, d: 2 }, { l: ["خطأ المقطع", "intercept error"], f: "INDEX(LINEST(C{a}:C{b},A{a}:A{b},TRUE,TRUE),2,2)", js: c => c.fit(0, 2).sc, d: 2 }],
  steps: [["اكتب القيم وأخطاءها في الأعمدة.", "Enter the values and their errors."], ["ارسم F مقابل x، ثم أضف Error Bars من Chart Elements ← More Options ← Custom، واختر عمودي الخطأ.", "Plot F vs x, then add Error Bars: Chart Elements → More Options → Custom, and select the error columns."],
          ["LINEST يعطي الميل وخطأه في الخلايا الخضراء.", "LINEST gives the slope and its error in the green cells."], ["قرّب الخطأ إلى رقم معنوي واحد ثم قرّب القيمة.", "Round the error to one significant figure, then the value."]] },
p2_exp3: { title: "PHYS2108 · Exp 3 — Electrical Circuits", file: "Exp3_Circuits",
  cols: [{ h: "R1 (Ω)", def: [25, 33, 47, 56, 68, 86] }, { h: "V (V)", def: [0.66, 0.86, 1.15, 1.30, 1.49, 1.64] },
         { h: "1/R1 (1/Ω)", f: "1/A{r}", js: (g, i) => 1 / g(0, i), d: 5 }, { h: "1/V (1/V)", f: "1/B{r}", js: (g, i) => 1 / g(1, i), d: 4 }],
  params: [], chart: { x: 2, y: 3, title: "1/V versus 1/R1", xt: "1/R1 (1/Ω)", yt: "1/V (1/V)" },
  res: [{ l: ["الميل = R₂/ε", "slope = R₂/ε"], f: "SLOPE(D{a}:D{b},C{a}:C{b})", js: c => c.fit(2, 3).m, d: 3 }, { l: ["المقطع = 1/ε", "intercept = 1/ε"], f: "INTERCEPT(D{a}:D{b},C{a}:C{b})", js: c => c.fit(2, 3).c, d: 4 },
        { l: ["ε (V)", "ε (V)"], f: "1/{R1}", js: c => 1 / c.fit(2, 3).c, d: 3 }, { l: ["R₂ (Ω)", "R₂ (Ω)"], f: "{R0}*{R2}", js: c => c.fit(2, 3).m / c.fit(2, 3).c, d: 1 }],
  steps: [["اكتب R₁ والجهد V المقيس عليها.", "Enter R₁ and the measured V across it."], ["الأعمدة C و D تحسب 1/R₁ و 1/V.", "Columns C and D compute 1/R₁ and 1/V."], ["ارسم 1/V مقابل 1/R₁ وأضف Linear trendline.", "Plot 1/V vs 1/R₁ with a Linear trendline."], ["ε = 1 ÷ المقطع، و R₂ = الميل × ε.", "ε = 1 ÷ intercept and R₂ = slope × ε."]] },
p2_exp4: { title: "PHYS2108 · Exp 4 — Capacitor Discharge", file: "Exp4_RC",
  cols: [{ h: "t (ms)", def: [0, 2, 4, 6, 8, 10] }, { h: "V (V)", def: [4.90, 3.14, 1.89, 1.08, 0.79, 0.35] }, { h: "ln V", f: "LN(B{r})", js: (g, i) => Math.log(g(1, i)), d: 4 }],
  params: [], chart: { x: 0, y: 2, title: "ln V versus t", xt: "t (ms)", yt: "ln V" },
  res: [{ l: ["الميل (1/ms)", "slope (1/ms)"], f: "SLOPE(C{a}:C{b},A{a}:A{b})", js: c => c.fit(0, 2).m, d: 4 }, { l: ["المقطع = ln V₀", "intercept = ln V₀"], f: "INTERCEPT(C{a}:C{b},A{a}:A{b})", js: c => c.fit(0, 2).c, d: 4 },
        { l: ["τ = −1 / الميل (ms)", "τ = −1 / slope (ms)"], f: "-1/{R0}", js: c => -1 / c.fit(0, 2).m, d: 3 }, { l: ["V₀ (V)", "V₀ (V)"], f: "EXP({R1})", js: c => Math.exp(c.fit(0, 2).c), d: 3 }],
  steps: [["اكتب الزمن والجهد أثناء التفريغ.", "Enter the time and voltage during discharge."], ["العمود C يحسب ln V.", "Column C computes ln V."], ["ارسم ln V مقابل t وأضف Linear trendline.", "Plot ln V vs t with a Linear trendline."], ["τ = −1 ÷ الميل.", "τ = −1 ÷ slope."]] },
p2_exp6: { title: "PHYS2108 · Exp 6 — Heat Capacity of Water", file: "Exp6_Heat_Capacity",
  cols: [{ h: "t (min)", def: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18] }, { h: "t (s)", f: "A{r}*60", js: (g, i) => g(0, i) * 60, d: 0 },
         { h: "T (°C)", def: [22.9, 24.3, 26.8, 28.9, 30.8, 33.2, 35.4, 37.3, 39.4, 41.3] }, { h: "V (V)", def: [4.55, 4.53, 4.54, 4.52, 4.55, 4.54, 4.52, 4.53, 4.56, 4.53] }],
  params: [{ l: ["m_cal (kg)", "m_cal (kg)"], v: 0.0284 }, { l: ["m_cal + water (kg)", "m_cal + water (kg)"], v: 0.179 }, { l: ["R (Ω)", "R (Ω)"], v: 2.4 }, { l: ["c_Al (J/kg·°C)", "c_Al (J/kg·°C)"], v: 908 }],
  chart: { x: 1, y: 2, title: "Temperature vs time", xt: "t (s)", yt: "T (°C)" },
  res: [{ l: ["كتلة الماء (kg)", "water mass (kg)"], f: "{P1}-{P0}", js: c => c.p[1] - c.p[0], d: 4 }, { l: ["V_avr (V)", "V_avr (V)"], f: "AVERAGE(D{a}:D{b})", js: c => c.avg(3), d: 3 },
        { l: ["الميل ΔT/Δt (°C/s)", "slope ΔT/Δt (°C/s)"], f: "SLOPE(C{a}:C{b},B{a}:B{b})", js: c => c.fit(1, 2).m, d: 5 }, { l: ["V²/R (W)", "V²/R (W)"], f: "{R1}^2/{P2}", js: c => c.avg(3) ** 2 / c.p[2], d: 3 },
        { l: ["c_water (J/kg·°C)", "c_water (J/kg·°C)"], f: "(1/{R0})*({R3}/{R2}-{P0}*{P3})", js: c => (1 / (c.p[1] - c.p[0])) * (c.avg(3) ** 2 / c.p[2] / c.fit(1, 2).m - c.p[0] * c.p[3]), d: 0 },
        { l: ["الخطأ % عن 4180", "% error vs 4180"], f: "ABS({R4}-4180)/4180*100", js: c => Math.abs((1 / (c.p[1] - c.p[0])) * (c.avg(3) ** 2 / c.p[2] / c.fit(1, 2).m - c.p[0] * c.p[3]) - 4180) / 41.8, d: 2 }],
  steps: [["اكتب الزمن بالدقائق والحرارة والجهد، والكتل والمقاومة في الخانات الصفراء.", "Enter time (min), temperature and voltage, and the masses and R in the yellow cells."], ["العمود B يحوّل الزمن إلى الثواني.", "Column B converts time to seconds."],
          ["ارسم T مقابل t (s) وأضف Linear trendline دون إجبار المقطع على الصفر.", "Plot T vs t (s) with a Linear trendline without forcing the intercept to zero."], ["النتيجة c_water ونسبة الخطأ في الخلايا الخضراء.", "c_water and the % error are in the green cells."]] },
p2_exp7: { title: "PHYS2108 · Exp 7 — Series LRC", file: "Exp7_LRC", trend: false,
  cols: [{ h: "f (kHz)", def: [100, 150, 180, 200, 215, 225, 232, 240, 250, 265, 290, 330, 400] }, { h: "V_R (V)", def: [0.36, 0.76, 1.32, 2.23, 4.07, 7.39, 10.0, 7.18, 4.20, 2.50, 1.51, 0.95, 0.60] },
         { h: "I (mA)", f: "B{r}/{P1}*1000", js: (g, i, c) => g(1, i) / c.p[1] * 1000, d: 3 }],
  params: [{ l: ["C (F)", "C (F)"], v: 47e-12 }, { l: ["R (Ω)", "R (Ω)"], v: 1000 }], chart: { x: 0, y: 2, title: "Current vs frequency", xt: "f (kHz)", yt: "I (mA)", smooth: true },
  res: [{ l: ["f₀ عند أكبر تيار (kHz)", "f₀ at max I (kHz)"], f: "INDEX(A{a}:A{b},MATCH(MAX(C{a}:C{b}),C{a}:C{b},0))", js: c => c.argmax(2, 0), d: 1 },
        { l: ["ω₀ (rad/s)", "ω₀ (rad/s)"], f: "2*PI()*{R0}*1000", js: c => 2 * PI * c.argmax(2, 0) * 1000, d: 0 }, { l: ["L = 1/(ω₀²C) (H)", "L = 1/(ω₀²C) (H)"], f: "1/({R1}^2*{P0})", js: c => 1 / ((2 * PI * c.argmax(2, 0) * 1000) ** 2 * c.p[0]), d: 6 }],
  steps: [["اكتب التردد بالكيلوهيرتز والجهد على المقاومة.", "Enter frequency (kHz) and the resistor voltage."], ["العمود C يحسب التيار I = V/R.", "Column C computes I = V/R."], ["ارسم I مقابل f بنوع Scatter with Smooth Lines and Markers.", "Plot I vs f as Scatter with Smooth Lines and Markers."], ["تردد أعلى قمة هو f₀، ثم L = 1/(ω₀²C).", "The peak frequency is f₀; then L = 1/(ω₀²C)."]] },
};

// ---------------------------------------------------------------- xlsx writer (store-only zip)
const enc = new TextEncoder();
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const parts = [], cd = []; let off = 0;
  for (const [name, str] of files) {
    const nb = enc.encode(name), db = enc.encode(str), c = crc32(db);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint32(14, c, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(h.buffer), nb, db);
    const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint32(16, c, true); d.setUint32(20, db.length, true); d.setUint32(24, db.length, true); d.setUint16(28, nb.length, true); d.setUint32(42, off, true);
    cd.push(new Uint8Array(d.buffer), nb); off += 30 + nb.length + db.length;
  }
  const cdl = cd.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdl, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const colL = i => String.fromCharCode(65 + i);
const SB = t => String(t).replace(/([A-Za-zΔ])_([A-Za-z0-9]+)/g, "$1<sub>$2</sub>");
const USUB = { a: "ₐ", e: "ₑ", o: "ₒ", x: "ₓ", h: "ₕ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", p: "ₚ", s: "ₛ", t: "ₜ", i: "ᵢ", r: "ᵣ", u: "ᵤ", v: "ᵥ", j: "ⱼ", 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const XS = t => String(t).replace(/([A-Za-zΔ])_([A-Za-z0-9]+)/g, (m, a, b) => [...b.toLowerCase()].every(ch => USUB[ch]) ? a + [...b.toLowerCase()].map(ch => USUB[ch]).join("") : a + " " + b);
function buildXlsx(sp, rows, params, AR) {
  const n = rows.length, A = 6, B = A + n - 1, nc = sp.cols.length, sheet = [];
  const cell = (r, c, v, s, isF) => ({ r, c, v, s, isF });
  const b = sp.rowsLess ? B - sp.rowsLess : B;
  const p0 = B + 3; const pRow = k => p0 + k;
  const put = (r, c, v, s = 0, isF = false) => sheet.push(cell(r, c, !isF && typeof v === "string" ? XS(v) : v, s, isF));
  put(1, 0, sp.title, 1); put(2, 0, AR ? "MECH + | ميكانيك بلس — الخانات الصفراء بياناتك، والخضراء النتائج. الخطوات في الورقة Steps." : "MECH + | Mechanic Plus — yellow cells = your data, green = results. See the Steps sheet.", 2);
  sp.cols.forEach((c, j) => put(5, j, c.h, 3));
  rows.forEach((row, i) => sp.cols.forEach((c, j) => {
    const r = A + i;
    if (c.f) { if (c.last === false && i === n - 1) return; put(r, j, c.f.replace(/\{r\}/g, r).replace(/\{r1\}/g, r + 1).replace(/\{P(\d)\}/g, (_, k) => `$B$${pRow(+k)}`), 6, true); }
    else put(r, j, row[j], 4);
  }));
  (params || []).forEach((p, k) => { put(pRow(k), 0, AR ? p.l[0] : p.l[1], 7); put(pRow(k), 1, p.v, 4); });
  const r0 = p0 + (params || []).length + (params && params.length ? 1 : 0);
  const sub = f => f.replace(/\{a\}/g, A).replace(/\{b1\}/g, b).replace(/\{b\}/g, B).replace(/\{R(\d)\}/g, (_, k) => `B${r0 + +k}`).replace(/\{P(\d)\}/g, (_, k) => `B${pRow(+k)}`);
  sp.res.forEach((rs, k) => { put(r0 + k, 0, AR ? rs.l[0] : rs.l[1], 7); put(r0 + k, 1, sub(rs.f), 5, true); });
  const byRow = {}; sheet.forEach(c => (byRow[c.r] = byRow[c.r] || []).push(c));
  const xml = Object.keys(byRow).sort((a, b) => a - b).map(r => `<row r="${r}">${byRow[r].sort((a, b) => a.c - b.c).map(c => {
    const ref = colL(c.c) + c.r;
    if (c.isF) return `<c r="${ref}" s="${c.s}"><f>${esc(c.v)}</f></c>`;
    if (typeof c.v === "number" && isFinite(c.v)) return `<c r="${ref}" s="${c.s}"><v>${c.v}</v></c>`;
    return `<c r="${ref}" s="${c.s}" t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
  }).join("")}</row>`).join("");
  const cols = `<cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="${nc + 1}" width="14" customWidth="1"/></cols>`;
  const s1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${cols}<sheetData>${xml}</sheetData><drawing r:id="rId1"/></worksheet>`;
  // steps sheet
  const steps = sp.steps.map((s, i) => `<row r="${i + 3}"><c r="A${i + 3}" s="8"><v>${i + 1}</v></c><c r="B${i + 3}" s="9" t="inlineStr"><is><t>${esc(AR ? s[0] : s[1])}</t></is></c></row>`).join("");
  const s2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${AR ? ' rightToLeft="1"' : ""}/></sheetViews><cols><col min="1" max="1" width="6" customWidth="1"/><col min="2" max="2" width="110" customWidth="1"/></cols><sheetData><row r="1"><c r="A1" s="1" t="inlineStr"><is><t>${esc((AR ? "خطوات العمل في الإكسل — " : "Excel steps — ") + sp.title)}</t></is></c></row>${steps}</sheetData></worksheet>`;
  // chart
  const ch = sp.chart, rng = (j) => `Data!$${colL(j)}$${A}:$${colL(j)}$${sp.rowsLess ? b : B}`;
  const xr = rng(ch.x), yr = rng(ch.y);
  const ax = (id, cross, pos, title) => `<c:valAx><c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/><c:majorGridlines/><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${esc(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:numFmt formatCode="General" sourceLinked="1"/><c:tickLblPos val="nextTo"/><c:crossAx val="${cross}"/><c:crosses val="autoZero"/><c:crossBetween val="midCat"/></c:valAx>`;
  const trend = sp.trend === false ? "" : `<c:trendline><c:trendlineType val="linear"/><c:dispRSqr val="0"/><c:dispEq val="1"/></c:trendline>`;
  const chart = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${esc(ch.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:scatterChart><c:scatterStyle val="${ch.smooth ? "smoothMarker" : "lineMarker"}"/><c:varyColors val="0"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>${esc(ch.yt)}</c:v></c:tx>${ch.smooth ? "" : `<c:spPr><a:ln><a:noFill/></a:ln></c:spPr>`}<c:marker><c:symbol val="circle"/><c:size val="7"/></c:marker>${trend}<c:xVal><c:numRef><c:f>${xr}</c:f></c:numRef></c:xVal><c:yVal><c:numRef><c:f>${yr}</c:f></c:numRef></c:yVal><c:smooth val="${ch.smooth ? 1 : 0}"/></c:ser><c:axId val="10"/><c:axId val="20"/></c:scatterChart>${ax(10, 20, "b", ch.xt)}${ax(20, 10, "l", ch.yt)}</c:plotArea><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
  const drawing = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:twoCellAnchor><xdr:from><xdr:col>${nc + 1}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>3</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${nc + 9}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>22</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Chart 1"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`;
  const fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF26303B"/><name val="Calibri"/></font><font><i/><sz val="9"/><color rgb="FF8C959E"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill("26303B")}${fill("FFF6DC")}${fill("E3F0E4")}</fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFC9C2B2"/></left><right style="thin"><color rgb="FFC9C2B2"/></right><top style="thin"><color rgb="FFC9C2B2"/></top><bottom style="thin"><color rgb="FFC9C2B2"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="10"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" applyFont="1"/><xf fontId="3" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" wrapText="1"/></xf>
<xf fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf><xf fillId="4" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf><xf borderId="1" applyBorder="1"><alignment horizontal="center"/></xf><xf borderId="1" applyBorder="1"/><xf fontId="1" applyFont="1"><alignment horizontal="center" vertical="top"/></xf><xf><alignment wrapText="1" vertical="top"/></xf></cellXfs></styleSheet>`;
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>`;
  const R = (id, t, tg) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${tg}"/>`;
  const rels = x => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${x}</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/><sheet name="Steps" sheetId="2" r:id="rId2"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`;
  return zip([["[Content_Types].xml", ct], ["_rels/.rels", rels(R("rId1", "officeDocument", "xl/workbook.xml"))], ["xl/workbook.xml", wb],
    ["xl/_rels/workbook.xml.rels", rels(R("rId1", "worksheet", "worksheets/sheet1.xml") + R("rId2", "worksheet", "worksheets/sheet2.xml") + R("rId3", "styles", "styles.xml"))],
    ["xl/styles.xml", styles], ["xl/worksheets/sheet1.xml", s1], ["xl/worksheets/sheet2.xml", s2], ["xl/worksheets/_rels/sheet1.xml.rels", rels(R("rId1", "drawing", "../drawings/drawing1.xml"))],
    ["xl/drawings/drawing1.xml", drawing], ["xl/drawings/_rels/drawing1.xml.rels", rels(R("rId1", "chart", "../charts/chart1.xml"))], ["xl/charts/chart1.xml", chart]]);
}

// ---------------------------------------------------------------- UI
function fitXY(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
  const m = sxy / sxx, c = my - m * mx; let sse = 0; xs.forEach((x, i) => (sse += (ys[i] - m * x - c) ** 2));
  const s2 = n > 2 ? sse / (n - 2) : 0; return { m, c, mx, my, sm: Math.sqrt(s2 / sxx), sc: Math.sqrt(s2 * (1 / n + mx * mx / sxx)) };
}
function mount(host, key, ctx) {
  const sp = S[key]; if (!sp) return false;
  const { AR, T } = ctx; const K = window.SIMKIT;
  const inputs = sp.cols.map((c, j) => (c.def ? j : -1)).filter(j => j >= 0);
  let rows = sp.cols[inputs[0]].def.map((_, i) => sp.cols.map(c => (c.def ? c.def[i] : null)));
  let params = (sp.params || []).map(p => p.v);
  host.innerHTML = `<p>${T("اكتب بياناتك في الجدول (أو اترك بيانات المثال)، وشاهد الجراف والنتائج مباشرة، ثم حمّل ملف الإكسل كاملًا بالجراف وورقة الخطوات.", "Type your data in the table (or keep the sample data), watch the graph and results update, then download the complete Excel file with the chart and a Steps sheet.")}</p>
    <div class="simbox dlbox"><div><div class="tblw" dir="ltr"><table class="tbl ltr dlt"></table></div>
    <div class="dl" style="margin-top:8px"><button class="btn ghost" type="button" data-a="add">+ ${T("صف", "row")}</button><button class="btn ghost" type="button" data-a="del">− ${T("صف", "row")}</button><button class="btn ghost" type="button" data-a="clr">${T("مسح البيانات", "Clear data")}</button><button class="btn ghost" type="button" data-a="def">${T("بيانات المثال", "Sample data")}</button></div>
    <div class="prm"></div></div><div class="simout"><div class="dlc"></div><div class="read"></div>
    <button class="btn gold" type="button" data-a="xl">${T("تحميل ملف الإكسل (.xlsx) ببياناتي", "Download the Excel file (.xlsx) with my data")}</button></div></div>
    <details class="learn" style="margin-top:14px"><summary>${T("خطوات العمل في الإكسل", "Steps in Excel")}</summary><ol class="ol2" style="padding:0 34px 14px">${sp.steps.map(s => `<li>${AR ? s[0] : s[1]}</li>`).join("")}</ol></details>`;
  const tbl = host.querySelector(".dlt"), prm = host.querySelector(".prm");
  const num = v => { const x = parseFloat(String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace("٫", ".").replace(",", ".")); return isFinite(x) ? x : NaN; };
  function drawTable() {
    tbl.innerHTML = `<tr>${sp.cols.map(c => `<th>${SB(c.h)}</th>`).join("")}</tr>` + rows.map((r, i) => `<tr>${sp.cols.map((c, j) => c.def ? `<td><input data-i="${i}" data-j="${j}" value="${r[j] ?? ""}" inputmode="decimal" style="width:68px;border:1px solid var(--line);border-radius:8px;background:#FFF6DC;color:#26303B;text-align:center;padding:3px"></td>` : `<td class="cv" data-i="${i}" data-j="${j}"></td>`).join("")}</tr>`).join("");
    prm.innerHTML = (sp.params || []).map((p, k) => `<label class="sl"><span>${SB(AR ? p.l[0] : p.l[1])}</span><input data-p="${k}" value="${params[k]}" inputmode="decimal" style="min-height:38px;border:1px solid var(--line);border-radius:10px;background:#FFF6DC;color:#26303B;padding:4px 10px;direction:ltr"></label>`).join("");
    calc();
  }
  function ctxCalc() {
    const good = rows.filter(r => inputs.every(j => isFinite(num(r[j]))));
    const n = good.length, vals = sp.cols.map(() => []);
    const c = { p: params.map(num) };
    const g = (j, i) => (sp.cols[j].def ? num(good[i][j]) : vals[j][i]);
    sp.cols.forEach((col, j) => { for (let i = 0; i < n; i++) vals[j][i] = col.def ? num(good[i][j]) : col.last === false && i === n - 1 ? NaN : col.js(g, i, c); });
    const pairs = (x, y) => vals[x].map((v, i) => [v, vals[y][i]]).filter(([a, b]) => isFinite(a) && isFinite(b));
    c.n = n; c.vals = vals; c.pairs = pairs;
    c.fit = (x, y) => { const p = pairs(x, y); return fitXY(p.map(a => a[0]), p.map(a => a[1])); };
    c.avg = j => vals[j].reduce((a, b) => a + b, 0) / vals[j].length;
    c.argmax = (y, x) => { let k = 0; vals[y].forEach((v, i) => { if (v > vals[y][k]) k = i; }); return vals[x][k]; };
    return c;
  }
  function calc() {
    const c = ctxCalc();
    host.querySelectorAll(".cv").forEach(td => { const i = +td.dataset.i, j = +td.dataset.j, v = c.vals[j][i]; td.textContent = isFinite(v) ? (+v).toFixed(sp.cols[j].d ?? 3) : ""; });
    const pts = c.pairs(sp.chart.x, sp.chart.y);
    if (pts.length >= 2) {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), F = fitXY(xs, ys);
      const xmin = Math.min(0, ...xs), xmax = Math.max(...xs), ymin = Math.min(0, ...ys), ymax = Math.max(...ys);
      const padx = (xmax - xmin) * 0.08 || 1, pady = (ymax - ymin) * 0.1 || 1;
      const x1 = xmax + padx, x0 = xmin < 0 ? xmin - padx : 0, y1 = ymax + pady, y0 = ymin < 0 ? ymin - pady : 0;
      const series = [{ pts, color: "var(--ink)", dots: true }];
      if (sp.trend === false) series.push({ pts: [...pts].sort((a, b) => a[0] - b[0]), color: "#3D6A9E", line: true });
      else series.push({ pts: [[x0, F.m * x0 + F.c], [x1, F.m * x1 + F.c]], color: "#E6A23C", line: true });
      host.querySelector(".dlc").innerHTML = `<div style="text-align:center;font-weight:700">${sp.chart.title}</div>` + K.chart({ x0, x1, y0, y1, xl: sp.chart.xt, yl: sp.chart.yt, series }) + (sp.trend === false ? "" : `<div class="note" dir="ltr" style="text-align:center">y = ${F.m.toPrecision(5)}x ${F.c < 0 ? "−" : "+"} ${Math.abs(F.c).toPrecision(4)}</div>`);
      host.querySelector(".read").innerHTML = sp.res.map(r => { let v; try { v = r.js(c); } catch (e) { v = NaN; } return `<div><small>${SB(AR ? r.l[0] : r.l[1])}</small><b>${isFinite(v) ? (Math.abs(v) < 1e-3 && v !== 0 ? v.toExponential(3) : v.toFixed(r.d ?? 3)) : "—"}</b></div>`; }).join("");
    } else { host.querySelector(".dlc").innerHTML = `<p class="empty2">${T("أدخل نقطتين على الأقل.", "Enter at least two points.")}</p>`; host.querySelector(".read").innerHTML = ""; }
  }
  host.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.p != null) params[+t.dataset.p] = t.value;
    else if (t.dataset.i != null) rows[+t.dataset.i][+t.dataset.j] = t.value;
    calc();
  });
  host.addEventListener("click", e => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    const k = a.dataset.a;
    if (k === "add") rows.push(sp.cols.map(c => (c.def ? "" : null)));
    if (k === "del" && rows.length > 2) rows.pop();
    if (k === "clr") rows = rows.map(() => sp.cols.map(c => (c.def ? "" : null)));
    if (k === "def") { rows = sp.cols[inputs[0]].def.map((_, i) => sp.cols.map(c => (c.def ? c.def[i] : null))); params = (sp.params || []).map(p => p.v); }
    if (k === "xl") {
      const good = rows.filter(r => inputs.every(j => isFinite(num(r[j])))).map(r => r.map(v => (v == null ? null : num(v))));
      if (good.length < 2) return alert(T("أدخل نقطتين على الأقل.", "Enter at least two points."));
      const blob = buildXlsx(sp, good, (sp.params || []).map((p, i) => ({ l: p.l, v: num(params[i]) })), AR);
      const u = URL.createObjectURL(blob), l = document.createElement("a"); l.href = u; l.download = `${sp.file}_MECHplus.xlsx`; document.body.appendChild(l); l.click(); setTimeout(() => { URL.revokeObjectURL(u); l.remove(); }, 500);
      return;
    }
    drawTable();
  });
  drawTable();
  return true;
}
window.DATALAB = { mount, specs: S, buildXlsx };
})();
