/* Final — formula sheet, theory and timed mock exams (steps are taken from the chapters so numbers never diverge) */
import { R, say, ex, mcq, num, write, sum, T, li, N, F } from "./_h.js";
import n10 from "./n10.js"; import n17 from "./n17.js"; import n18 from "./n18.js"; import n21 from "./n21.js"; import n22 from "./n22.js"; import n23 from "./n23.js"; import n25 from "./n25.js"; import n27 from "./n27.js"; import n29 from "./n29.js"; import nm from "./nm.js";
const take = (c, l, s, id, tag) => { const { min, ...q } = c.lessons.find(x => x.id === l).steps.find(x => x.id === s); return { ...q, id, tag }; };
const th = (id, q, a) => ex(id, "نظري", q, a);
export default {
  intro: "ثلاثة اختبارات كاملة بوقت، وورقة القوانين، والأسئلة النظرية. افتحها بعد أن تنهي الشباتر.",
  see: { L1c: "nf/L1/b", L5a: "n27/L1/a2", Ta: "n25/L1/a1", Tb: "n22/L1/a1", Tc: "n21/L1/a1", Td: "n5/L2/a1", Te: "n3/L1/b1", Tf: "n6/L2/a1", Tg: "n10/L1/b1", Th: "n17/L1/e1", Ti: "n18/L2/c1", Tj: "n25/L3/a1", Tk: "n21/L2/a1", Tl: "n21/L3/a1", Tm: "n23/L1/a1", Tn: "n29/L1/b1", To: "n29/L4/d1", Tp: "n25/L4/a1", Tq: "n27/L1/c1", Tr: "n4/L3/c1", Ts: "n22/L1/b", Tt: "n22/L2/a" },
  lessons: [
    { id: "L1", t: "ورقة القوانين", en: "Formula sheet", min: 8, steps: [
      say("a", "ما يعطونك إياه", "<p>هذه موجودة في ورقة قوانين الفاينل. لا تحفظها، لكن تدرّب على إيجادها بسرعة:</p>" + li(["تايلور، و $\\varepsilon_a$.", "Newton's divided differences ولاجرانج، وشروط السبلاين.", "شبه المنحرف وسمبسون (مفرد ومركب) وأخطاؤها.", "Romberg: $O(h^4)$ و $O(h^6)$ و $O(h^8)$، وريتشاردسون.", "كل الفروق المحدودة: أمامي وخلفي ومركزي.", "أويلر، والمنتصف، وهيون، و RK4."])),
      say("b", "ما يجب أن تحفظه", T(["Topic", "Formula"], [["True error", R`$\varepsilon_t=\left|\frac{\text{true}-\text{approx}}{\text{true}}\right|100\%$`], ["Bisection", R`$x_m=\frac{x_l+x_u}{2}$`], ["False position", R`$x_m=x_u-\frac{f(x_u)(x_l-x_u)}{f(x_l)-f(x_u)}$`], ["Newton-Raphson", R`$x_{i+1}=x_i-\frac{f(x_i)}{f'(x_i)}$`], ["Secant", R`$x_{i+1}=x_i-\frac{f(x_i)(x_{i-1}-x_i)}{f(x_{i-1})-f(x_i)}$`], ["Regression", R`$a_1=\frac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2},\ a_0=\bar y-a_1\bar x$`], ["Fit quality", R`$r^2=\frac{S_t-S_r}{S_t}$`], ["Unequal spacing", "derivative of the Lagrange parabola"], ["Shooting", R`$z_0=z_1+\frac{z_2-z_1}{y_2-y_1}(y_L-y_1)$`], ["Laplace", R`$T_{i,j}=\frac{T_{i+1,j}+T_{i-1,j}+T_{i,j+1}+T_{i,j-1}}{4}$`], ["Relaxation", R`$T^{new}=\lambda T^{new}+(1-\lambda)T^{old}$`], ["Explicit heat", R`$T_i^{l+1}=T_i^l+\lambda(T_{i+1}^l-2T_i^l+T_{i-1}^l)$`]]), { after: "<p>هذه القائمة من مقارنة ورقة القوانين الموجودة عندنا بالمنهج. تأكد من ورقة فصلك.</p>" }),
      mcq("c", "سؤال فهم", "Which of these is NOT in the final formula sheet we have?", ["RK4", "Simpson's 3/8", "Newton-Raphson", "Lagrange polynomial"], 2, ["موجودة.", "موجودة.", null, "موجودة."], { sol: "<p>طرق الجذور كلها غير موجودة. احفظها.</p>" }),
      sum("s", ["احفظ العمود الثاني كما هو.", "تدرّب والورقة أمامك، كما في الاختبار."])] },
    { id: "L2", t: "الأسئلة النظرية", en: "Theory questions", min: 15, steps: [
      th("a", "What are the two types of errors in numerical computation? Give an example of each. (FALL 26)", [["Round-off", "<p>من عدد الأرقام المحدود في الحاسوب. مثال: $\\pi\\approx3.1416$.</p>"], ["Truncation", "<p>من قطع عملية لا نهائية. مثال: أول 3 حدود من تايلور، أو خطوة $h$ في التكامل.</p>"]]),
      th("b", "Why can we not use Newton-Raphson when f′(x) = 0? (FALL 26)", [["الجواب", "<p>لأن القانون يقسم على $f'(x_i)$. هندسيًا المماس أفقي فلا يقطع محور x.</p>"]]),
      th("c", "List the pitfalls of the Newton-Raphson method. (CIVL5146, FALL 24)", [["الجواب", "<p>ميل صفري أو صغير، نقطة انعطاف قرب الجذر، تذبذب حول قمة، القفز إلى جذر آخر، وبطء مع الجذور المتكررة.</p>"]]),
      th("d", "Distinguish between an initial-value problem and a boundary-value problem. (FALL 24 Final)", [["الجواب", "<p>IVP: كل الشروط عند نقطة واحدة. BVP: الشروط عند نقاط مختلفة، غالبًا طرفي المجال.</p>"]]),
      th("e", "Why can't RK4 be applied directly to a BVP, and how can it be used? (FALL 24 Final)", [["السبب", "<p>لأن الميل الابتدائي $z(0)$ غير معلوم.</p>"], ["الحل", "<p>طريقة التصويب: نخمّن $z(0)$ مرتين، نحل بـ RK4، ونستكمل خطيًا حتى يتحقق الشرط عند الطرف الآخر.</p>"]]),
      th("f", "How can the accuracy of numerical integration be increased? (FALL 24 Final)", [["الجواب", "<p>زيادة عدد القطع (إلى حد خطأ التدوير)، استعمال رتبة أعلى مثل سمبسون، واستعمال Romberg أو Gauss quadrature.</p>"]]),
      th("g", "Why do Heun's and the midpoint methods perform better than Euler's? (FALL 24 Final)", [["الجواب", "<p>أويلر يفترض أن ميل بداية الخطوة ثابت فيها كلها. هيون يأخذ متوسط ميلي البداية والنهاية، والمنتصف يأخذ ميل الوسط. الخطأ الكلي $O(h^2)$ بدل $O(h)$.</p>"]]),
      th("h", "What is the relation between step size and numerical errors? Sketch it. (CIVL5146, FALL 25)", [["الجواب", "<p>تصغير $h$ يقلل خطأ البتر ويزيد خطأ التدوير. الخطأ الكلي له أقل قيمة في المنتصف. ارسم منحنى على شكل V.</p>"]]),
      th("i", "What is the purpose of partial pivoting?", [["الجواب", "<p>تجنب القسمة على صفر أو رقم صغير جدًا، وتقليل خطأ التدوير.</p>"]]),
      th("j", "When does Gauss-Seidel converge for sure?", [["الجواب", "<p>عندما يكون عنصر القطر في كل صف أكبر من مجموع القيم المطلقة لبقية الصف. الشرط كافٍ وليس ضروريًا.</p>"]]),
      sum("s", ["جملتان قويتان أفضل من فقرة.", "اذكر السبب، ثم اذكر الرتبة $O(h^n)$ إن وُجدت."])] },
    { id: "L3", t: "الميد التجريبي", en: "Mock midterm (FALL 24)", min: 60, big: 60, steps: [
      take(n10, "L1", "d", "a", "FALL 24 · Midterm · 1"), take(n10, "L2", "b", "b", "FALL 24 · Midterm · 2"), take(n17, "L1", "h", "c", "FALL 24 · Midterm · 3"), take(n18, "L1", "e", "d", "FALL 24 · Midterm · 4a"), take(n18, "L2", "c", "e", "FALL 24 · Midterm · 4b"), take(nm, "L5", "d", "f", "MATLAB")] },
    { id: "L4", t: "فاينل FALL 23", en: "Final exam, FALL 23", min: 90, big: 90, steps: [
      take(n21, "L3", "e", "a", "FINAL · FALL 23 · Q1"), take(n22, "L1", "f", "b", "FINAL · FALL 23 · Q2"), take(n25, "L3", "c", "c", "FINAL · FALL 23 · Q3"), take(n23, "L4", "b", "d", "FINAL · FALL 23 · Q4"), take(n27, "L2", "d", "e", "FINAL · FALL 23 · Q5")] },
    { id: "L5", t: "فاينل على نمط FALL 24 مع كود", en: "FALL 24-style final with a full program", min: 100, big: 100, steps: [
      mcq("a", "FINAL · FALL 24 · Q1", "Which statement is correct?", ["RK4 solves a BVP directly", "BVP conditions are all given at one point", "RK4 can solve a BVP through the shooting method", "Heun's method is first order"], 2, ["الميل الابتدائي مجهول.", "هذا تعريف IVP.", null, "هيون من الرتبة الثانية."], { sol: "<p>في الورقة يُطلب الشرح. راجع درس الأسئلة النظرية.</p>" }),
      take(n23, "L4", "b", "b", "FINAL · FALL 24 · Q2"), take(n21, "L3", "e", "c", "على نمط FALL 24 · Q3"), take(n25, "L4", "d", "d", "على نمط FALL 24 · Q4"), take(n29, "L2", "d", "e", "على نمط FALL 24 · Q5"), take(nm, "L13", "c", "f", "صفحة الكود الكاملة")] },
    { id: "T", t: "اختبار شامل: 20 سؤالًا", en: "Comprehensive test", min: 40, exam: true, steps: [
      mcq("a", "", R`$\dfrac{dx}{dt}=2t$, $x(0)=0$. Using Euler with $h=1$, $x(2)$ is:`, ["2", "4", "3", "0"], 0, [], { sol: R`$$x(1)=0+0=0\qquad x(2)=0+2(1)=2$$` }),
      mcq("b", "", R`Richardson extrapolation: $I=2$ with $h=0.4$ and $I=2.2$ with $h=0.2$ gives:`, ["2.10", "2.27", "2.40", "2.13"], 1, [], { sol: R`$$\frac43(2.2)-\frac13(2)=2.267$$` }),
      mcq("c", "", R`$\displaystyle\int_0^3(3x-x^2)dx$ by the trapezoidal rule with $n=3$ has a true error of:`, ["0 %", "11.1 %", "5.5 %", "20 %"], 1, [], { sol: R`$$I=\frac12[0+2(2+2)+0]=4\quad\text{true}=4.5\quad\varepsilon_t=11.1\%$$` }),
      mcq("d", "", "Which method always converges when f is continuous and the root is bracketed?", ["Newton-Raphson", "Secant", "Bisection", "Fixed-point"], 2, [], { sol: "<p>التنصيف مضمون.</p>" }),
      mcq("e", "", R`The number of significant figures in $0.02030$ is:`, ["3", "4", "5", "6"], 1, [], { sol: "<p>2، 0، 3، 0. الصفر الأخير بعد الفاصلة يُحسب.</p>" }),
      mcq("f", "", R`$f(x)=x^3-5$, $x_0=2$. The first Newton estimate is:`, ["1.71", "1.75", "2.25", "1.5"], 1, [], { sol: R`$$2-\frac{3}{12}=1.75$$` }),
      mcq("g", "", R`$[L]=\begin{bmatrix}1&0\\2&1\end{bmatrix}$, $[U]=\begin{bmatrix}3&1\\0&4\end{bmatrix}$. $\det[A]$ is:`, ["7", "12", "8", "24"], 1, [], { sol: R`$$3\times4=12$$` }),
      mcq("h", "", R`A regression gives $S_t=20$ and $S_r=1$. The correlation coefficient r is about:`, ["0.95", "0.975", "0.05", "0.90"], 1, [], { sol: R`$$r=\sqrt{0.95}=0.975$$` }),
      mcq("i", "", "Points (1, 2) and (3, 8). Linear interpolation at x = 2.5:", ["5", "6", "6.5", "7"], 2, [], { sol: R`$$2+3(1.5)=6.5$$` }),
      mcq("j", "", R`$y'=y$, $y(0)=1$, $h=1$. RK4 gives $y(1)$:`, ["2", "2.5", "2.7083", "2.7183"], 2, [], { sol: R`$$k=1,\ 1.5,\ 1.75,\ 2.75\qquad1+\frac{1+3+3.5+2.75}{6}=2.7083$$` }),
      mcq("k", "", "Simpson's 1/3 rule is exact for polynomials up to order:", ["1", "2", "3", "4"], 2, [], { sol: "<p>الدرجة الثالثة.</p>" }),
      mcq("l", "", "Data at x = 0, 1, 2, 3, 4, 5 (5 segments). Best combination:", ["trapezoid only", "1/3 on 2 segments + 3/8 on 3 segments", "1/3 on all 5", "3/8 on all 5"], 1, [], { sol: "<p>$2+3=5$.</p>" }),
      mcq("m", "", R`f(1.9)=6.859, f(2)=8, f(2.1)=9.261. Centered $f'(2)$ is:`, ["11.41", "12.61", "12.01", "12.00"], 2, [], { sol: R`$$\frac{9.261-6.859}{0.2}=12.01$$` }),
      mcq("n", "", "Interior node with neighbours 100, 0, 75, 25 °C (Laplace):", ["50", "100", "200", "25"], 0, [], { sol: R`$$\frac{200}{4}=50$$` }),
      mcq("o", "", R`$k=1$, $\Delta x=1$. The largest stable $\Delta t$ in the explicit method:`, ["1", "0.5", "0.25", "2"], 1, [], { sol: R`$$\lambda=\Delta t\le0.5$$` }),
      mcq("p", "", R`$y''+3y'+2y=0$ as a system:`, [R`$y'=z,\ z'=3z+2y$`, R`$y'=z,\ z'=-3z-2y$`, R`$y'=z,\ z'=-3y-2z$`, R`$z'=y,\ y'=-3z$`], 1, [], { sol: R`$$y''=-3y'-2y$$` }),
      mcq("q", "", "Shots: z(0)=1 → y(L)=10, z(0)=3 → y(L)=30. For y(L)=16:", ["1.6", "2", "1.8", "2.2"], 0, [], { sol: R`$$1+\frac{2}{20}(6)=1.6$$` }),
      mcq("r", "", R`Condition number of $f(x)=e^x$ at $x=5$:`, ["1", "5", R`$e^5$`, "0.2"], 1, [], { sol: R`$$\frac{x\,e^x}{e^x}=x=5$$` }),
      mcq("s", "", "<code>for j = 2:i, R(i,j) = R(i,j-1) + (R(i,j-1)-R(i-1,j-1))/(4^(j-1)-1); end</code> is part of:", ["Simpson's rule", "Romberg integration", "Gauss-Seidel", "Finite difference"], 1, [], { sol: "<p>تحسين الأعمدة في رومبيرج.</p>" }),
      mcq("t", "", R`2-point Gauss quadrature points on $[-1,1]$ are:`, ["±1", "±0.5774", "±0.7746", "0 and 1"], 1, [], { sol: R`$$\pm\frac{1}{\sqrt3}$$` })] }]
};
