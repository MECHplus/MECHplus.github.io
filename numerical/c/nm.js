/* MATLAB — every program of the course, explained line by line, then written from memory */
import { R, say, ex, mcq, code, write, fill, sum, T, li } from "./_h.js";
import { solve } from "../nm.js";
const L = s => s.trim().split("\n").map(l => { const i = l.indexOf(" @@ "); return i < 0 ? [l, ""] : [l.slice(0, i).replace(/\s+$/, ""), l.slice(i + 4)]; });
const bis = L(R`
clc; clear; @@ ننظف الشاشة والذاكرة. سطر البداية في كل برنامج.
f = @(x) exp(-x)*(2-x) - 1; @@ نعرّف الدالة مرة واحدة. بعدها نكتب f(xl) أو f(xm) متى نريد.
xl = 0; xu = 2; @@ حدود الفترة التي تحصر الجذر.
xm = xl; ea = 100; @@ قيمة أولى للمنتصف، وخطأ كبير حتى تبدأ الحلقة.
while ea > 1 @@ كرّر ما دام الخطأ أكبر من 1%.
    old = xm; @@ احفظ التقدير السابق قبل أن نغيّره. نحتاجه للخطأ.
    xm = (xl + xu)/2; @@ قانون التنصيف. هذا هو السطر الوحيد الذي يتغير في الموضع الزائف.
    ea = abs((xm - old)/xm)*100; @@ الخطأ التقريبي. المقام هو الجديد.
    fprintf('%8.4f %8.4f %8.4f %8.4f %8.2f\n', xl, xu, xm, f(xm), ea); @@ نطبع صفًا من الجدول.
    if f(xm) == 0 @@ أصبنا الجذر بالضبط؟
        break @@ اخرج من الحلقة.
    end
    if f(xl)*f(xm) < 0 @@ الإشارة تتغير بين xl و xm، فالجذر في النصف الأيسر.
        xu = xm; @@ نحرّك الطرف الأيمن.
    else
        xl = xm; @@ وإلا نحرّك الطرف الأيسر.
    end
end @@ نهاية الحلقة. عُدّ end: واحدة لكل if و while و for.
fprintf('Approximate root = %.6f\n', xm); @@ الجواب النهائي خارج الحلقة.`);
const gau = L(R`
clc; clear;
A = [25 5 1; 64 8 1; 144 12 1]; @@ الفاصلة المنقوطة داخل القوس تعني صفًا جديدًا.
b = [106.8; 177.2; 279.2]; @@ عمود الطرف الأيمن.
Ab = [A b]; @@ المصفوفة الموسعة: نلصق b بجانب A.
n = length(b); @@ عدد المعادلات.
for k = 1:n-1 @@ k يختار عمود الـ pivot. لا نحتاج آخر عمود.
    for i = k+1:n @@ i يمر على الصفوف تحت الـ pivot.
        m = Ab(i,k)/Ab(k,k); @@ المعامل = العنصر الذي نصفّره ÷ الـ pivot.
        Ab(i,:) = Ab(i,:) - m*Ab(k,:); @@ النقطتان تعنيان «الصف كاملًا». لذلك لا نحتاج حلقة ثالثة.
    end
end
disp(Ab) @@ تظهر مصفوفة مثلثية علوية.
a = zeros(n,1); @@ نحجز مكانًا للحل.
for i = n:-1:1 @@ نصعد من آخر معادلة إلى الأولى. الخطوة −1.
    a(i) = (Ab(i,end) - Ab(i,i+1:n)*a(i+1:n)) / Ab(i,i); @@ الطرف الأيمن ناقص الحدود المعروفة، ثم نقسم على القطر.
end
disp(a) @@ 0.2905 ثم 19.6905 ثم 1.0857.`);
const lu = L(R`
clc; clear;
A = [25 5 1; 64 8 1; 144 12 1];
b = [106.8; 177.2; 279.2];
n = 3;
L = eye(n); @@ نبدأ L كمصفوفة الوحدة: القطر واحدات.
U = A; @@ و U نسخة من A سنحذف منها.
for k = 1:n-1 @@ نفس حلقتي جاوس تمامًا.
    for i = k+1:n
        factor = U(i,k)/U(k,k);
        L(i,k) = factor; @@ هذا هو الفرق الوحيد عن جاوس: نحفظ المعامل في L.
        U(i,:) = U(i,:) - factor*U(k,:);
    end
end
d = zeros(n,1); @@ الخطوة الثانية: حل L d = b من الأعلى.
for i = 1:n
    d(i) = b(i);
    for j = 1:i-1 @@ نطرح ما عرفناه من قبل.
        d(i) = d(i) - L(i,j)*d(j);
    end
end
x = zeros(n,1); @@ الخطوة الثالثة: حل U x = d من الأسفل.
for i = n:-1:1
    x(i) = d(i);
    for j = i+1:n
        x(i) = x(i) - U(i,j)*x(j);
    end
    x(i) = x(i)/U(i,i); @@ هنا نقسم على القطر. في d لم نقسم لأن قطر L واحدات.
end
disp(L); disp(U); disp(x)`);
const gsd = L(R`
clc; clear;
x1 = 0; x2 = 0; x3 = 0; @@ التخمين الأول.
error = 100; iteration = 0; @@ خطأ كبير لندخل الحلقة، وعدّاد.
while error > 1 @@ حتى تصبح كل الأخطاء 1% أو أقل.
    old1 = x1; old2 = x2; old3 = x3; @@ نحفظ القديم للأخطاء فقط.
    x1 = (7.85 + 0.1*x2 + 0.2*x3)/3;
    x2 = (-19.3 - 0.1*x1 + 0.3*x3)/7; @@ يستعمل x1 الجديدة. لو كتبت old1 لأصبحت جاكوبي.
    x3 = (71.4 - 0.3*x1 + 0.2*x2)/10;
    e1 = abs((x1 - old1)/x1)*100;
    e2 = abs((x2 - old2)/x2)*100;
    e3 = abs((x3 - old3)/x3)*100;
    error = max([e1 e2 e3]); @@ أكبر خطأ بين الثلاثة هو الذي يقرر.
    iteration = iteration + 1;
    fprintf('%5d %10.5f %10.5f %10.5f %10.4f\n', iteration, x1, x2, x3, error);
end`);
const trp = L(R`
clc; clear;
f = @(x) 6*x.^2 + 3*sin(x); @@ النقطة قبل ^ تجعل الدالة تعمل على متجه أيضًا.
a = 0; b = pi/2;
n = 6; @@ عدد القطع.
h = (b-a)/n;
I = f(a) + f(b); @@ الطرفان وزنهما 1.
for i = 1:n-1 @@ النقاط الداخلية فقط.
    x = a + i*h; @@ موقع النقطة.
    I = I + 2*f(x); @@ وزنها 2.
end
I = h*I/2; @@ في النهاية نضرب في h/2.
fprintf('Integral = %.8f\n', I);`);
const s13 = L(R`
clc; clear;
f = @(x) 6*x.^2 + 3*sin(x);
a = 0; b = pi/2;
n = 6;
if mod(n,2) ~= 0 @@ باقي القسمة على 2 لا يساوي صفرًا: n فردي.
    error('n must be even'); @@ نوقف البرنامج برسالة.
end
h = (b-a)/n;
I = f(a) + f(b);
for i = 1:n-1
    x = a + i*h;
    if mod(i,2) == 1 @@ رقم النقطة فردي: وزن 4.
        I = I + 4*f(x);
    else @@ زوجي: وزن 2.
        I = I + 2*f(x);
    end
end
I = h*I/3; @@ لاحظ: 3 هنا، و 2 في شبه المنحرف.
fprintf('Integral = %.8f\n', I);`);
const rom = L(R`
clc; clear;
f = @(x) 6*x.^2 + 3*sin(x);
a = 0; b = pi/2;
n = 4; @@ أقصى عدد قطع.
R = []; @@ جدول النتائج فارغ.
m = 1; i = 1; @@ m عدد القطع، و i رقم الصف.
while m <= n @@ m تأخذ 1 ثم 2 ثم 4.
    h = (b-a)/m;
    T = (f(a) + f(b))/2; @@ شبه منحرف: الطرفان نصف، والداخل واحد.
    for k = 1:m-1
        T = T + f(a + k*h);
    end
    R(i,1) = h*T; @@ العمود الأول: شبه المنحرف.
    for j = 2:i @@ نحسّن: كل عمود من العمود الذي قبله.
        R(i,j) = R(i,j-1) + (R(i,j-1) - R(i-1,j-1))/(4^(j-1) - 1); @@ قانون رومبيرج في سطر واحد. نفس قانون الورقة لكن مرتب بشكل آخر.
    end
    m = 2*m; @@ نضاعف القطع.
    i = i + 1; @@ صف جديد.
end
I = R(end,end); @@ أفضل قيمة في الزاوية السفلى.
disp(R);
fprintf('I = %.8f\n', I);`);
const eul = L(R`
clc; clear;
f = @(x) -2*x^3 + 12*x^2 - 20*x + 8.5;
x = 0; @@ نقطة البداية.
y = 1; @@ الشرط الابتدائي.
h = 0.5;
for i = 1:8 @@ من 0 إلى 4 بخطوة 0.5: ثماني خطوات.
    y = y + h*f(x); @@ أويلر. y قبل x، لأن الميل عند x القديمة.
    x = x + h;
    disp([x y]); @@ القوسان المربعان يجمعان القيمتين في صف واحد.
end`);
const heu = L(R`
clc; clear;
f = @(x,y) 4*exp(0.8*x) - 0.5*y; @@ الدالة هنا بمتغيرين.
x = 0; y = 2; h = 1;
for i = 1:4
    yp = y + h*f(x,y); @@ Predictor: خطوة أويلر.
    y = y + h/2*(f(x,y) + f(x+h,yp)); @@ Corrector: متوسط الميلين. الثاني عند x+h و yp.
    x = x + h;
    disp([x y]);
end`);
const sys = L(R`
clc; clear;
t = 0; y = 3; z = 1; @@ z هي dy/dt، وقيمتها الابتدائية معطاة.
h = 0.1; n = 20;
for i = 1:n
    yn = y + h*z; @@ نحسب الجديد في متغيرات مؤقتة.
    zn = z + h*(4*z - 4*y); @@ y هنا قديمة. لو حدّثناها قبل هذا السطر لكان خطأ.
    y = yn; @@ الآن نحدّث الاثنين معًا.
    z = zn;
    t = t + h;
    disp([t y z]);
end`);
const sho = L(R`
clc; clear;
h = 0.1; n = 10/h; @@ 100 خطوة.
guess = [10 15]; @@ تخمينان للميل الابتدائي.
for j = 1:2 @@ نطلق مرتين.
    T = 40; @@ الشرط المعلوم عند البداية.
    z = guess(j);
    for i = 1:n
        Tnew = T + h*z;
        z = z + h*0.01*(T - 20); @@ يستعمل T القديمة، لذلك حفظنا الجديدة في Tnew.
        T = Tnew;
    end
    Tend(j) = T; @@ أين وصلنا عند الطرف؟
    fprintf('Guess = %.2f, T(10) = %.2f\n', guess(j), T);
end
z0 = guess(1) + (200 - Tend(1))*(guess(2) - guess(1))/(Tend(2) - Tend(1)); @@ استكمال خطي نحو 200.
fprintf('Correct initial slope = %.4f\n', z0);
T = 40; z = z0; @@ نطلق مرة أخيرة بالميل الصحيح.
for i = 1:n
    Tnew = T + h*z;
    z = z + h*0.01*(T - 20);
    T = Tnew;
end
fprintf('Final T(10) = %.4f\n', T); @@ يجب أن تكون 200.`);
const fdm = L(R`
clc; clear;
h = 0.5;
x = (0.5:0.5:9.5)'; @@ النقاط الداخلية فقط: 19 نقطة. الفاصلة العليا تحوّل الصف إلى عمود.
a = -6*x.^2 + 4 - h*x; @@ معامل y(i−1) عند كل نقطة.
b = 12*x.^2 - 8 + 8*h^2; @@ معامل y(i).
c = -6*x.^2 + 4 + h*x; @@ معامل y(i+1).
A = zeros(19);
A(1,1) = b(1); @@ أول عنصر على القطر نضعه وحده.
for i = 2:19
    A(i,i) = b(i); @@ القطر الرئيسي.
    A(i,i-1) = a(i); @@ تحت القطر.
    A(i-1,i) = c(i-1); @@ فوق القطر.
end
B = 10*h^2*x + 76*h^2; @@ الطرف الأيمن.
B(1) = B(1) - a(1)*8.5; @@ الشرط الحدي y(0) = 8.5 ينتقل يمينًا.
B(19) = B(19) - c(19)*118.5; @@ والشرط y(10) = 118.5.
y = A\B @@ الشرطة المائلة للخلف تحل النظام. وبلا فاصلة منقوطة ليطبع.`);
const lie = L(R`
clc; clear;
T = zeros(5,5); @@ 3×3 عقد داخلية + الحواف = 5×5.
T(1,:) = 75; @@ الحافة اليسرى، i = 1.
T(5,:) = 50; @@ اليمنى.
T(:,1) = 0; @@ السفلى، j = 1.
T(:,5) = 100; @@ العليا.
lambda = 1.5; es = 1; ea = 100; iter = 0;
while ea > es
    iter = iter + 1;
    ea = 0; @@ نصفّر الخطأ في بداية كل دورة لنبحث عن الأكبر.
    for j = 2:4 @@ العقد الداخلية فقط.
        for i = 2:4
            Told = T(i,j);
            Tgs = (T(i+1,j) + T(i-1,j) + T(i,j+1) + T(i,j-1))/4; @@ متوسط الجارات.
            T(i,j) = lambda*Tgs + (1 - lambda)*Told; @@ الاسترخاء.
            err = abs((T(i,j) - Told)/T(i,j))*100;
            ea = max(ea, err); @@ نحتفظ بالأكبر.
        end
    end
    fprintf('Iteration %d: max error = %.2f %%\n', iter, ea); @@ علامتا %% تطبعان % واحدة.
end
disp(flipud(T(2:4,2:4)')) @@ نقلب الترتيب ليظهر كما على الصفيحة.`);
const rod = L(R`
clc; clear;
L = 10; dx = 2; dt = 0.1;
k = 0.835; tend = 12;
x = 0:dx:L; @@ مواقع العقد.
n = length(x); @@ 6 عقد.
lambda = k*dt/dx^2 @@ بلا فاصلة منقوطة لنرى قيمتها ونتأكد أنها أقل من 0.5.
T = zeros(1,n); @@ القضيب بارد في البداية.
T(1) = 100; T(n) = 50; @@ الطرفان ثابتان.
nt = round(tend/dt); @@ عدد الخطوات الزمنية.
for l = 1:nt
    Tnew = T; @@ ننسخ لتبقى قيم الطرفين.
    for i = 2:n-1
        Tnew(i) = T(i) + lambda*(T(i+1) - 2*T(i) + T(i-1)); @@ الطرف الأيمن كله من T القديمة.
    end
    T = Tnew; @@ الجديد يصبح الحالي.
end
disp(T)
plot(x, T, 'o-'), xlabel('x (cm)'), ylabel('T (C)')`);
const nwt = L(R`
clc; clear;
f = @(x) 2*x - 2 - sin(x);
df = @(x) 2 - cos(x); @@ المشتقة نحسبها بأنفسنا.
x = 0.75; ea = 100; iter = 0;
while ea > 0.01 && iter < 50 @@ شرط ثانٍ يحمي من التباعد: 50 تكرارًا كحد أقصى.
    old = x;
    x = old - f(old)/df(old); @@ قانون نيوتن.
    ea = abs((x - old)/x)*100;
    iter = iter + 1;
    fprintf('%d %.6f %.4f\n', iter, x, ea);
end`);
const rk = L(R`
clc; clear;
f = @(x,y) x^2 - 2*y;
x = 0; y = 1; h = 0.2;
for i = 1:3
    k1 = f(x, y);
    k2 = f(x + h/2, y + k1*h/2);
    k3 = f(x + h/2, y + k2*h/2);
    k4 = f(x + h, y + k3*h); @@ خطوة كاملة هنا، لا نصف.
    y = y + h/6*(k1 + 2*k2 + 2*k3 + k4);
    x = x + h;
    disp([x y]);
end`);
const cW = [["حلقة while على الخطأ", /while\w*\(?\w*(ea|err|error|e)\w*>/i], ["حفظ التقدير السابق", /(old|prev|xo|xold)\w*=/i], ["الخطأ التقريبي بالقيمة المطلقة", /abs\(/]];
const X6 = solve([[5, -1, -1], [-1, 6, -2], [-2, -1, 7]], [300, 500, 400])[0];
const X4 = solve([[1, 0, 2, 3], [-1, 2, 2, -3], [0, 1, 1, 4], [6, 2, 2, 4]], [1, -1, 2, 1]);
export default {
  intro: "كل برنامج في ملفي الماتلاب مشروح سطرًا سطرًا. ثم تكمل الأسطر الناقصة، ثم تكتبه كاملًا من ذاكرتك ونشغّله ونصححه هنا.",
  see: { L1d: "nm/L1/c", L7b: "nm/L7/a", L11b: "nm/L11/a", Ta: "nm/L1/c1", Tb: "nm/L1/c1", Tc: "nm/L1/c1", Td: "nm/L8/b", Te: "nm/L1/b", Tf: "nm/L1/c1", Tg: "nm/L12/b" },
  lessons: [
    { id: "L1", t: "أساسيات الماتلاب", en: "MATLAB essentials", min: 22, steps: [
      say("a", "ما تحتاجه فقط", `<p>الماتلاب ينفذ الأسطر بالترتيب. هذه كل الأدوات التي تظهر في برامج المقرر:</p>` + T(["Command", "Meaning"], [["<code>x = 3;</code>", "store 3 in x (; hides the output)"], ["<code>f = @(x) x^2 - 2;</code>", "define a function"], ["<code>for i = 1:n … end</code>", "repeat a known number of times"], ["<code>while ea &gt; es … end</code>", "repeat until a condition fails"], ["<code>if … else … end</code>", "make a decision"], ["<code>abs, max, mod, sqrt, exp, log</code>", "log is ln"], ["<code>zeros(n,1), eye(n), length(b)</code>", "empty column, identity, count"], ["<code>disp(x), fprintf('%.4f\\n', x)</code>", "show results"]]), { warn: "<code>log(x)</code> في الماتلاب هو $\\ln x$. واللوغاريتم العشري <code>log10(x)</code>. والزوايا دائمًا بالراديان." }),
      code("b", "متجهات ومصفوفات", "<p>اضغط «اشرح السطر التالي»، ثم شغّل البرنامج.</p>", L(R`
r = [1 2 3 4 5] @@ متجه صف: مسافات أو فواصل.
c = [10; 20; 30] @@ متجه عمود: فواصل منقوطة.
v = 0:0.5:2 @@ من 0 إلى 2 بخطوة 0.5.
w = 5:-1:1 @@ عد تنازلي. نستعمله في التعويض الخلفي.
A = [10 20 30; 40 50 60; 70 80 90];
A(2,3) @@ الصف 2 والعمود 3. الترقيم يبدأ من 1 لا من 0.
A(1,:) @@ الصف الأول كاملًا.
A(:,2) @@ العمود الثاني كاملًا.
A(end,end) @@ آخر عنصر.
A' @@ المنقول transpose.`)),
      say("c", "النقطة قبل العملية", "<p>دون نقطة: قواعد المصفوفات. مع النقطة: عنصر بعنصر.</p>" + T(["Code", "Result"], [["<code>[1 2 3] .* [4 5 6]</code>", "[4 10 18]"], ["<code>[1 2 3] .^ 2</code>", "[1 4 9]"], ["<code>[1 2 3] * [4 5 6]'</code>", "32 (dot product)"], ["<code>[1 2 3] ^ 2</code>", "error"]])),
      code("c1", "الحلقات والشروط", "<p>ثلاثة تراكيب تكفي لكل برامج المقرر. تتبّع قيمة كل متغير بيدك قبل أن تشغّل.</p>", L(R`
I = 0; @@ نبدأ المجموع من الصفر.
for i = 1:3 @@ i تأخذ 1 ثم 2 ثم 3. العدد معروف، لذلك for.
    I = I + 5*i; @@ I تصبح 5، ثم 15، ثم 30. القديم + الجديد.
end
disp(I) @@ 30.
for i = 7:-3:1 @@ بداية 7، والخطوة −3، ولا نتجاوز 1. القيم: 7 ثم 4 ثم 1.
    disp(i)
end
x = 8; ea = 100; @@ نبدأ بخطأ كبير لندخل الحلقة.
while ea > 10 @@ لا نعرف عدد التكرارات، لذلك while مع شرط الخطأ.
    old = x; @@ نحفظ القديم قبل أن نغيّره. دون هذا السطر لا نستطيع حساب الخطأ.
    x = (x + 9/x)/2; @@ القانون.
    ea = abs((x - old)/x)*100;
end
disp(x)
if mod(6,2) == 0 @@ المقارنة بعلامتين ==. أما = الواحدة فتخزن قيمة. و mod باقي القسمة.
    disp('even')
else
    disp('odd')
end`)),
      mcq("d", "سؤال فهم", "If x is a vector, which line gives a correct result for $6x^2+3\\sin x$?", ["<code>6*x^2 + 3*sin(x)</code>", "<code>6*x.^2 + 3*sin(x)</code>", "<code>6x.^2 + 3sin(x)</code>", "<code>6*x.^2 + 3*sin*x</code>"], 1, ["تربيع متجه دون نقطة خطأ في الأبعاد.", null, "الضرب يُكتب دائمًا بالنجمة.", "sin دالة وتحتاج أقواسًا."], { sol: "<p>النقطة مع <code>^</code> و <code>*</code> و <code>/</code> بين متجهين. أما <code>6*</code> فرقم مع متجه، فلا تحتاجها.</p>" }),
      code("e", "الطباعة: fprintf", "<p>نستعملها لنكتب الناتج بعدد الخانات الذي نريده.</p>", L(R`
x = 0.4428539; n = 7;
fprintf('Root = %.4f\n', x); @@ %.4f يعني أربع خانات عشرية. و \n سطر جديد.
fprintf('Iterations = %d\n', n); @@ %d للأعداد الصحيحة.
fprintf('%8.4f %8.2f\n', x, 3.14159); @@ الرقم 8 يحجز ثماني خانات فتصطف الأعمدة.
disp([n x]) @@ disp أسرع في الكتابة: صف فيه القيمتان.`)),
      say("f", "هيكل كل برنامج في المقرر", `<ol class="pts"><li><b>التنظيف:</b> <code>clc; clear;</code></li><li><b>المعطيات:</b> الدالة، الحدود، التخمين، الخطوة.</li><li><b>التهيئة:</b> <code>ea = 100;</code> أو <code>I = f(a)+f(b);</code> أو <code>zeros</code>.</li><li><b>الحلقة:</b> <code>while</code> إذا كان التوقف بالخطأ، و <code>for</code> إذا كان العدد معروفًا.</li><li><b>القانون:</b> سطر أو سطران من ورقتك.</li><li><b>التحديث والطباعة.</b></li></ol>`, { after: "<p>في سؤال الصفحة الكاملة اكتب هذا الهيكل أولًا، ثم املأ القانون. الهيكل واحد في كل البرامج، والقانون فقط هو الذي يتغير.</p>", warn: "أكثر ثلاثة أخطاء شيوعًا: نسيان <code>end</code>، ونسيان نجمة الضرب، وتحديث $x$ قبل $y$." }),
      sum("s", ["for للعدد المعروف، و while للخطأ.", "النقطة للعمليات عنصرًا بعنصر.", "كل for و while و if لها end."])] },
    { id: "L2", t: "الرسم والطريقة البيانية", en: "Plotting and the graphical method", min: 14, steps: [
      code("a", "مثال 5.1: معامل السحب", "<p>نبحث عن $c$ الذي يجعل $f(c)=\\frac{9.8(68.1)}{c}\\left(1-e^{-10c/68.1}\\right)-40=0$.</p>", L(R`
c = 4:0.01:20; @@ قيم كثيرة متقاربة: 1601 قيمة.
f = zeros(size(c)); @@ نحجز متجهًا بنفس الحجم.
for i = 1:length(c)
    f(i) = (9.8*68.1/c(i))*(1 - exp(-c(i)*10/68.1)) - 40;
end
plot(c, f); yline(0); grid on @@ الجذر حيث يقطع المنحنى خط الصفر.
xlabel('c (kg/s)'); ylabel('f(c)');`)),
      write("b", "مثال 5.2 · الماتلاب", R`Plot $f(x)=\sin10x+\cos3x$ from $x=0$ to $x=5$ with a zero line, a grid and axis labels. Use a loop.`, L(R`
x = 0:0.01:5;
f = zeros(size(x));
for i = 1:length(x)
    f(i) = sin(10*x(i)) + cos(3*x(i));
end
plot(x, f);
yline(0, 'k--'); grid on;
xlabel('x'); ylabel('f(x)');`), [["متجه القيم من 0 إلى 5", /0:0?\.\d+:5|linspace\(0,5/], ["الدالة الصحيحة", /sin\(10\*x.*cos\(3\*x/], ["أمر الرسم plot", /plot\(x,/], ["تسمية المحورين", /xlabel\(.*ylabel\(/]], { min: 6 }),
      sum("s", ["متجه x، ثم متجه f، ثم plot.", "سمِّ المحورين دائمًا."])] },
    { id: "L3", t: "كود التنصيف والموضع الزائف", en: "Bisection and false-position codes", min: 32, steps: [
      code("a", "التنصيف سطرًا سطرًا", "<p>$f(x)=e^{-x}(2-x)-1$ على $[0,2]$ حتى خطأ 1%.</p>", bis),
      fill("b", "تدريب", "Complete the missing parts of the bisection code.", R`f = @(x) exp(-x)*(2-x) - 1;
xl = 0; xu = 2;
xm = xl; ea = 100;
while {{ea > 1|ea>1}}
    old = {{xm}};
    xm = {{(xl+xu)/2|(xu+xl)/2|0.5*(xl+xu)}};
    ea = abs((xm - old)/{{xm}})*100;
    if f(xl)*f(xm) {{< 0|<0}}
        xu = xm;
    else
        {{xl = xm;|xl=xm|xl = xm}}
    end
end
disp(xm)`, { min: 4, sol: "<p>المقام $x_m$ لأنه التقدير الجديد. والشرط $\\lt0$ يعني تغيّر الإشارة في النصف الأيسر.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a complete MATLAB program that uses the bisection method to find the root of $f(x)=e^{-x}(2-x)-1$ with $x_l=0$, $x_u=2$ until $\varepsilon_a\le1\%$. Print the root.`, bis, [["تعريف الدالة", /exp\(-/], ...cW, ["قانون المنتصف", /\((xl\+xu|xu\+xl)\)\/2|0?\.5\*\((xl\+xu|xu\+xl)\)/i], ["اختبار تغيّر الإشارة", /if.*\*.*(<|>)0/s], ["تحديث الطرفين", /xu=xm[\s\S]*xl=xm|xl=xm[\s\S]*xu=xm/i]], { expect: .44140625, min: 12 }),
      say("d", "الموضع الزائف: سطر واحد يتغير", `<p>كل شيء كما هو، ونستبدل قانون المنتصف. وفي الملف الخطأ المطلوب <code>es = 1e-7</code>:</p><pre class="fil" dir="ltr">xm = xu - fu*(xl - xu)/(fl - fu);</pre>`),
      write("e", "الماتلاب · الموضع الزائف", R`Write a program that uses the false-position method for $f(x)=e^{-x}(2-x)-1$ on $[0,2]$ with a tolerance of $\varepsilon_s=10^{-7}\,\%$.`, L(R`
clc; clear;
f = @(x) exp(-x)*(2-x) - 1;
xl = 0; xu = 2;
xm = xl; ea = 100; es = 1e-7;
while ea > es
    old = xm;
    fl = f(xl); fu = f(xu);
    xm = xu - fu*(xl - xu)/(fl - fu);
    fm = f(xm);
    ea = abs((xm - old)/xm)*100;
    if fm == 0
        break
    end
    if fl*fm < 0
        xu = xm;
    else
        xl = xm;
    end
end
fprintf('Root = %.8f\n', xm);`), [...cW, ["قانون الموضع الزائف", /xu-.*\*\(xl-xu\)\/\(|xl-.*\*\(xu-xl\)\/\(|\(xu\*.*-xl\*.*\)\/\(|\(xl\*.*-xu\*.*\)\/\(/i], ["تحديث الطرفين", /xu=xm[\s\S]*xl=xm|xl=xm[\s\S]*xu=xm/i]], { expect: .442854401, min: 12 }),
      sum("s", ["هيكل واحد لطريقتين.", "احفظ old قبل الحساب.", "الشرط: $f(x_l)f(x_m)<0$ ← حرّك $x_u$."])] },
    { id: "L4", t: "كود نيوتن-رافسون", en: "Newton-Raphson code", min: 16, steps: [
      code("a", "نيوتن في عشرة أسطر", "<p>$f(x)=2x-2-\\sin x$، وهو سؤال من CIVL5146.</p>", nwt),
      fill("b", "CIVL5146 · FALL 13 · Test 1", R`Fill in the blanks of this Newton-Raphson code for $f(x)=2x-2-\sin x$ starting at 0.75.`, R`x = 0.75; ea = 100;
while ea > 0.01
    old = x;
    fx = {{2*old - 2 - sin(old)|2*x-2-sin(x)|2*x - 2 - sin(x)}};
    df = {{2 - cos(old)|2-cos(x)|2 - cos(x)}};
    x = {{old - fx/df|x-fx/df|x - fx/df}};
    ea = {{abs((x-old)/x)*100|abs((x - old)/x)*100|100*abs((x-old)/x)}};
end
disp(x)`, { min: 5, sol: "<p>مشتقة $\\sin x$ هي $\\cos x$، والإشارة سالبة تبقى سالبة.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a program that finds the root of $f(x)=e^{-x}-x$ by the Newton-Raphson method with $x_0=0$, until $\varepsilon_a<0.01\%$.`, L(R`
clc; clear;
f = @(x) exp(-x) - x;
df = @(x) -exp(-x) - 1;
x = 0; ea = 100;
while ea > 0.01
    old = x;
    x = old - f(old)/df(old);
    ea = abs((x - old)/x)*100;
end
fprintf('Root = %.6f\n', x);`), [...cW, ["المشتقة الصحيحة", /-exp\(-\w+\)-1|-1-exp\(-\w+\)|-\(exp\(-\w+\)\+1\)|-\(1\+exp\(-\w+\)\)/], ["قانون نيوتن", /=\w+-.*\/.*/]], { expect: .567143, min: 8 }),
      sum("s", ["دالتان: f و df.", "أضف حدًا أقصى للتكرارات."])] },
    { id: "L5", t: "كود حذف جاوس", en: "Gauss elimination code", min: 28, steps: [
      code("a", "حلقتان ثم حلقة", "<p>مثال الصاروخ. $k$ يختار الـ pivot، و $i$ يمر على الصفوف تحته.</p>", gau),
      ex("b", "تتبّع", "For n = 3, list the values of k and i in the forward-elimination loops and what each pass does.", [["k = 1", "<p>$i=2$: يصفّر Ab(2,1). ثم $i=3$: يصفّر Ab(3,1). الـ pivot هو Ab(1,1)=25.</p>"], ["k = 2", "<p>$i=3$ فقط: يصفّر Ab(3,2). الـ pivot هو Ab(2,2)=−4.8.</p>"], ["المجموع", "<p>3 عمليات حذف. ولهذا $k$ تتوقف عند $n-1$.</p>"]]),
      fill("c", "تدريب", "Complete the missing parts.", R`A = [25 5 1; 64 8 1; 144 12 1]; b = [106.8; 177.2; 279.2];
Ab = {{[A b]|[A,b]}}; n = length(b);
for k = {{1:n-1}}
    for i = {{k+1:n}}
        m = {{Ab(i,k)/Ab(k,k)}};
        Ab(i,:) = Ab(i,:) - {{m*Ab(k,:)}};
    end
end
a = zeros(n,1);
for i = {{n:-1:1}}
    a(i) = (Ab(i,end) - Ab(i,i+1:n)*a(i+1:n)) / {{Ab(i,i)}};
end
disp(a)`, { min: 5, sol: "<p>المعامل: صف $i$ فوق، والـ pivot تحت.</p>" }),
      write("d", "الماتلاب · Example 1", R`Write a program that solves the system by Gauss elimination (forward elimination and back substitution; do not use the backslash): $$x_1+2x_3+3x_4=1$$$$-x_1+2x_2+2x_3-3x_4=-1$$$$x_2+x_3+4x_4=2$$$$6x_1+2x_2+2x_3+4x_4=1$$`, L(R`
clc; clear;
A = [1 0 2 3; -1 2 2 -3; 0 1 1 4; 6 2 2 4];
b = [1; -1; 2; 1];
Ab = [A b];
n = length(b);
for k = 1:n-1
    for i = k+1:n
        m = Ab(i,k)/Ab(k,k);
        Ab(i,:) = Ab(i,:) - m*Ab(k,:);
    end
end
x = zeros(n,1);
for i = n:-1:1
    x(i) = (Ab(i,end) - Ab(i,i+1:n)*x(i+1:n)) / Ab(i,i);
end
disp(x)`), [["المصفوفة الموسعة أو العمل على A و b", /\[A,?b\]|b\(i\)=/], ["حلقتان متداخلتان للحذف", /for\w+=1:\w+-1[\s\S]*for\w+=\w+\+1:\w+/], ["المعامل", /\w+\(\w,\w\)\/\w+\(\w,\w\)/], ["حلقة خلفية", /:-1:1/]], { expect: X4, min: 14 }),
      sum("s", ["$k$ من 1 إلى $n-1$، و $i$ من $k+1$ إلى $n$.", "التعويض الخلفي <code>n:-1:1</code>.", "<code>Ab(i,:)</code> الصف كاملًا."])] },
    { id: "L6", t: "كود LU", en: "LU decomposition code", min: 24, steps: [
      code("a", "أربع خطوات", "<p>تعريف، ثم تحليل، ثم أمامي، ثم خلفي.</p>", lu),
      fill("b", "تدريب", "Complete the LU code.", R`A = [25 5 1; 64 8 1; 144 12 1]; b = [106.8; 177.2; 279.2]; n = 3;
L = {{eye(n)|eye(3)}}; U = {{A}};
for k = 1:n-1
    for i = k+1:n
        factor = U(i,k)/U(k,k);
        {{L(i,k)}} = factor;
        U(i,:) = U(i,:) - factor*{{U(k,:)}};
    end
end
d = zeros(n,1);
for i = 1:n
    d(i) = b(i);
    for j = {{1:i-1}}
        d(i) = d(i) - {{L(i,j)*d(j)}};
    end
end
disp(L); disp(U); disp(d)`, { min: 5, sol: "<p>في الأمامي نطرح ما قبل $i$، وفي الخلفي ما بعد $i$.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a program that solves the system with LU decomposition, showing [L], [U], {D} and {X}: $$5P_1-P_2-P_3=300,\quad-P_1+6P_2-2P_3=500,\quad-2P_1-P_2+7P_3=400$$`, L(R`
clc; clear;
A = [5 -1 -1; -1 6 -2; -2 -1 7];
b = [300; 500; 400];
n = 3;
L = eye(n); U = A;
for k = 1:n-1
    for i = k+1:n
        factor = U(i,k)/U(k,k);
        L(i,k) = factor;
        U(i,:) = U(i,:) - factor*U(k,:);
    end
end
d = zeros(n,1);
for i = 1:n
    d(i) = b(i);
    for j = 1:i-1
        d(i) = d(i) - L(i,j)*d(j);
    end
end
x = zeros(n,1);
for i = n:-1:1
    x(i) = d(i);
    for j = i+1:n
        x(i) = x(i) - U(i,j)*x(j);
    end
    x(i) = x(i)/U(i,i);
end
disp(L); disp(U); disp(d); disp(x)`), [["L تبدأ بمصفوفة الوحدة", /=eye\(/], ["حفظ المعامل في L", /L\(\w,\w\)=/], ["تعويض أمامي", /for\w+=1:\w+[\s\S]*L\(/], ["تعويض خلفي", /:-1:1/]], { expect: [X6, 654.9655], min: 16 }),
      sum("s", ["جاوس + سطر واحد يحفظ المعامل.", "الأمامي من 1 إلى n، والخلفي من n إلى 1."])] },
    { id: "L7", t: "كود جاوس-سايدل", en: "Gauss-Seidel code", min: 18, steps: [
      code("a", "سطرًا سطرًا", "<p>مثال 11.3 حتى خطأ 1%.</p>", gsd),
      mcq("b", "سؤال فهم", "What changes this code from Gauss-Seidel to Jacobi?", ["use old1, old2, old3 on the right-hand sides", "remove the while loop", "use max instead of min", "start from ones instead of zeros"], 0, [null, "الطريقتان تكراريتان.", "max للخطأ في الاثنتين.", "التخمين لا يحدد الطريقة."], { sol: "<p>جاكوبي يستعمل قيم التكرار السابق كلها.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a Gauss-Seidel program for the system below starting from $x_1=x_2=x_3=4$, until the largest error is less than 1%: $$6x_1+2x_2+2x_3=34,\quad x_1+6x_2-2x_3=10,\quad3x_1+2x_2-6x_3=-2$$`, L(R`
clc; clear;
x1 = 4; x2 = 4; x3 = 4;
error = 100; iteration = 0;
while error > 1
    old1 = x1; old2 = x2; old3 = x3;
    x1 = (34 - 2*x2 - 2*x3)/6;
    x2 = (10 - x1 + 2*x3)/6;
    x3 = (-2 - 3*x1 - 2*x2)/(-6);
    e1 = abs((x1 - old1)/x1)*100;
    e2 = abs((x2 - old2)/x2)*100;
    e3 = abs((x3 - old3)/x3)*100;
    error = max([e1 e2 e3]);
    iteration = iteration + 1;
    fprintf('%d %.4f %.4f %.4f %.3f\n', iteration, x1, x2, x3, error);
end`), [["حلقة while على الخطأ", /while/], ["حفظ القيم السابقة", /(old|prev|o)\w*=/i], ["أكبر خطأ max", /max\(/], ["معادلة لكل مجهول", /=\(34-/]], { min: 11 }),
      sum("s", ["احفظ، احسب، خطأ، أكبر خطأ.", "الجديد يُستعمل فورًا."])] },
    { id: "L8", t: "أكواد التكامل", en: "Trapezoidal and Simpson codes", min: 36, steps: [
      code("a", "شبه المنحرف", "<p>$\\int_0^{\\pi/2}\\left(6x^2+3\\sin x\\right)dx$ بست قطع. القيمة المضبوطة $10.75157$.</p>", trp),
      code("b", "سمبسون 1/3", "<p>نفس الهيكل، والوزن يتغير حسب رقم النقطة.</p>", s13),
      fill("c", "السطر الناقص في السلايدات", "The slides leave the weight lines empty. Complete Simpson's 1/3.", R`f = @(x) 6*x.^2 + 3*sin(x);
a = 0; b = pi/2; n = 6; h = {{(b-a)/n}};
I = {{f(a) + f(b)|f(a)+f(b)|f(b)+f(a)}};
for i = 1:n-1
    x = {{a + i*h|a+i*h|a+h*i}};
    if mod(i,2) == {{1}}
        {{I = I + 4*f(x);|I=I+4*f(x)}}
    else
        {{I = I + 2*f(x);|I=I+2*f(x)}}
    end
end
I = {{h*I/3|I*h/3|h/3*I}};
disp(I)`, { min: 4, sol: "<p>الفردي 4، والزوجي 2، والكل في $\\frac h3$.</p>" }),
      fill("d", "السطر الناقص في السلايدات", "Complete Simpson's 3/8.", R`f = @(x) 6*x.^2 + 3*sin(x);
a = 0; b = pi/2; n = 6; h = (b-a)/n;
I = f(a) + f(b);
for i = 1:n-1
    x = a + i*h;
    if mod(i,{{3}}) == 0
        I = I + {{2*f(x)}};
    {{else}}
        I = I + {{3*f(x)}};
    end
end
I = {{3*h*I/8|3*h/8*I|3/8*h*I}};
disp(I)`, { min: 4, sol: "<p>كل ثالث نقطة داخلية وزنها 2، والباقي 3. و $n$ من مضاعفات 3.</p>" }),
      write("e", "على نمط سؤال الفاينل", R`Write a complete program that evaluates $\displaystyle\int_0^{\pi/2}\left(6x^2+3\sin x\right)dx$ by the composite Simpson's 1/3 rule with $n=6$. The program must stop if n is odd.`, s13, [["تعريف الدالة", /@\(\w\).*sin\(/], ["الخطوة", /\(b-a\)\/n|\(pi\/2\)?-?0?\)?\/n/], ["فحص n الزوجي", /mod\(n,2\)/], ["التمييز بين الفردي والزوجي", /mod\(\w,2\)==|1:2:|2:2:/], ["الأوزان 4 و 2", /4\*[\s\S]*2\*|2\*[\s\S]*4\*/], ["القسمة على 3", /\/3/]], { expect: 10.7515455, min: 10 }),
      write("f", "الماتلاب · شبه المنحرف", R`Write a program for the composite trapezoidal rule with $n=6$ for the same integral.`, trp, [["الخطوة", /\(b-a\)\/n/], ["حلقة على النقاط الداخلية", /for\w+=1:n-1/], ["الوزن 2", /2\*/]], { expect: 10.842076, min: 7 }),
      sum("s", ["الطرفان خارج الحلقة، والداخل فيها.", "mod(i,2) للثلث، و mod(i,3) للثلاثة أثمان.", "المقام الأخير: 2، 3، 8."])] },
    { id: "L9", t: "كود رومبيرج", en: "Romberg code", min: 22, steps: [
      code("a", "m, i, j, k", "<p>$m$ القطع، $i$ الصف، $j$ العمود، $k$ النقطة الداخلية.</p>", rom),
      fill("b", "تدريب", "Complete the Romberg code.", R`f = @(x) 6*x.^2 + 3*sin(x); a = 0; b = pi/2; n = 4;
R = []; m = 1; i = 1;
while {{m <= n|m<=n}}
    h = (b-a)/{{m}};
    T = (f(a) + f(b))/2;
    for k = {{1:m-1}}
        T = T + f(a + k*h);
    end
    R(i,1) = {{h*T|T*h}};
    for j = {{2:i}}
        R(i,j) = R(i,j-1) + (R(i,j-1) - {{R(i-1,j-1)}})/({{4^(j-1)}} - 1);
    end
    m = {{2*m|m*2}};
    i = i + 1;
end
disp(R)`, { min: 6, sol: "<p>العمود 2: القسمة على $4^1-1=3$. العمود 3: على $4^2-1=15$.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a complete program for Romberg integration of $\displaystyle\int_0^{\pi/2}\left(6x^2+3\sin x\right)dx$ using 1, 2 and 4 segments. Display the table and the best value.`, rom, [["العمود الأول شبه منحرف", /\/2/], ["مضاعفة القطع", /2\*m|m\*2|2\^/], ["تحسين الأعمدة", /for\w+=2:\w+/], ["المقام $4^{j-1}-1$", /4\^\(?\w+(-1)?\)?-1/], ["عرض الجدول", /disp\(|R$/]], { expect: 10.75154387, min: 14 }),
      sum("s", ["شبه منحرف داخل while، ثم for للأعمدة.", "أفضل قيمة <code>R(end,end)</code>."])] },
    { id: "L10", t: "أكواد أويلر وهيون و RK4", en: "Euler, Heun and RK4 codes", min: 28, steps: [
      code("a", "أويلر", "<p>مثال 25.1.</p>", eul),
      code("b", "هيون", "<p>مثال 25.5: توقّع ثم صحّح.</p>", heu),
      fill("c", "تدريب", "Complete Heun's method.", R`f = @(x,y) 4*exp(0.8*x) - 0.5*y;
x = 0; y = 2; h = 1;
for i = 1:4
    yp = {{y + h*f(x,y)|y+h*f(x,y)|y+f(x,y)*h}};
    y = y + {{h/2|h*0.5|0.5*h}}*(f(x,y) + {{f(x+h,yp)|f(x+h, yp)}});
    x = {{x + h|x+h}};
    disp([x y])
end`, { min: 3, sol: "<p>الميل الثاني عند نهاية الخطوة وبالقيمة المتوقعة.</p>" }),
      write("d", "على نمط سؤال الفاينل", R`Write a program that uses Heun's method to integrate $y'=4e^{0.8x}-0.5y$ from $x=0$ to $x=4$ with $h=1$ and $y(0)=2$.`, heu, [["دالة بمتغيرين", /@\(\w,\w\)/], ["الشرط الابتدائي", /y(\(1\))?=2/], ["Predictor", /=\w+(\(\w\))?\+h\*f\(|=\w+(\(\w\))?\+f\(.*\)\*h/], ["Corrector بمتوسط الميلين", /h\/2|0?\.5\*h|\)\/2/], ["تحديث x", /x(\(\w\+1\))?=x/]], { expect: 83.3377674, min: 9 }),
      code("e", "RK4", "<p>$y'=x^2-2y$ مع $y(0)=1$، من شابتر 25.</p>", rk),
      write("f", "من سؤال FINAL · FALL 23 · Q3", R`Write a program that solves $y'=x^2-2y$, $y(0)=1$ to $x=0.6$ with RK4 and $h=0.2$.`, rk, [["الميول الأربعة", /k1=[\s\S]*k2=[\s\S]*k3=[\s\S]*k4=/], ["نصف خطوة في k2 و k3", /h\/2|0?\.5\*h/], ["الأوزان 1 2 2 1", /k1\+2\*k2\+2\*k3\+k4|k1\+2\*\(k2\+k3\)\+k4/], ["القسمة على 6", /\/6/]], { expect: .356033, min: 9 }),
      sum("s", ["المعادلة أولًا، ثم حدّث $x$.", "for بعدد الخطوات: $n=\\frac{b-a}{h}$."])] },
    { id: "L11", t: "الرتبة الثانية والتصويب", en: "Second-order systems and shooting", min: 28, steps: [
      code("a", "نظام معادلتين بأويلر", "<p>$y''-4y'+4y=0$.</p>", sys),
      mcq("b", "سؤال فهم", "Why are <code>yn</code> and <code>zn</code> used instead of updating y and z directly?", ["to print them", "so that both new values are calculated from the old ones", "because MATLAB does not allow y = y + …", "to save memory"], 1, ["الطباعة لا تحتاج متغيرين.", null, "مسموح تمامًا.", "العكس، تستهلك أكثر."], { sol: "<p>لو تغيّرت y أولًا لاستعملت z قيمة y الجديدة.</p>" }),
      code("c", "طريقة التصويب", "<p>مثال 27.1: تخمينان، استكمال، ثم إطلاق أخير.</p>", sho),
      write("d", "على نمط سؤال الفاينل", R`Write a program that solves $\dfrac{d^2T}{dx^2}+0.01(20-T)=0$, $T(0)=40$, $T(10)=200$ by the shooting method using Euler's method with $h=0.1$ and two guesses 10 and 15 for the initial slope.`, sho, [["تخمينان", /\[10,?15\]|=10[\s\S]*=15/], ["نظام معادلتين", /0\.01\*\(/], ["حفظ T عند الطرف", /\(\w\)=T|T\w*=T/], ["الاستكمال الخطي", /200-/], ["الحل الأخير بالميل الصحيح", /200-[\s\S]*for/]], { expect: 200, min: 16 }),
      sum("s", ["متغيرات مؤقتة ثم تحديث.", "التصويب = حلقة خارجية للتخمينين حول حلقة الحل."])] },
    { id: "L12", t: "كود الفروق المحدودة", en: "Finite-difference code", min: 22, steps: [
      say("a", "المعاملات أولًا على الورق", R`<p>المسألة: $(-3x^2+2)y''+xy'+4y=5x+38$، مع $y(0)=8.5$ و $y(10)=118.5$ و $h=0.5$. نعوّض بالفروق ونضرب في $2h^2$:</p>$$\left[-6x_i^2+4-hx_i\right]y_{i-1}+\left[12x_i^2-8+8h^2\right]y_i+\left[-6x_i^2+4+hx_i\right]y_{i+1}=10h^2x_i+76h^2$$<p>هذه الأقواس الثلاثة هي <code>a</code> و <code>b</code> و <code>c</code> في الكود. الحل المضبوط $y=x^2+x+8.5$.</p>`),
      code("b", "الكود", "<p>19 نقطة داخلية = مصفوفة 19×19.</p>", fdm),
      fill("c", "تدريب", "Complete the tridiagonal matrix and the boundary conditions.", R`h = 0.5; x = (0.5:0.5:9.5)';
a = -6*x.^2 + 4 - h*x; b = 12*x.^2 - 8 + 8*h^2; c = -6*x.^2 + 4 + h*x;
A = zeros(19); A(1,1) = b(1);
for i = 2:19
    A(i,i) = {{b(i)}};
    A({{i,i-1}}) = a(i);
    A(i-1,i) = {{c(i-1)}};
end
B = 10*h^2*x + 76*h^2;
B(1) = B(1) - {{a(1)*8.5|8.5*a(1)}};
B(19) = B(19) - {{c(19)*118.5|118.5*c(19)}};
y = {{A\B|inv(A)*B}}`, { min: 6, sol: "<p>عند أول نقطة ينقص الحد $a(1)y_0$، وعند آخر نقطة $c(19)y_{20}$.</p>" }),
      write("d", "من سؤال FINAL · FALL 23 · Q5", R`Write a program that solves $u''+6u'-u=2$, $u(0)=10$, $u(2)=1$ by finite differences with $\Delta x=0.5$. You may use the backslash to solve the system.`, L(R`
clc; clear;
A = [-9 10 0; -2 -9 10; 0 -2 -9];
B = [2 + 2*10; 2; 2 - 10*1];
u = A\B;
disp(u)`), [["مصفوفة المعاملات", /-9/], ["الشروط الحدية في الطرف الأيمن", /22|2\*10|\*10/], ["حل النظام", /\\|inv\(/]], { expect: [-1.47107, .69421], min: 9, after: "<p>لثلاث نقاط يمكنك كتابة المصفوفة مباشرة. لعدد كبير استعمل حلقة الأقطار الثلاثة.</p>" }),
      sum("s", ["ثلاثة أقطار: a تحت، b رئيسي، c فوق.", "الأطراف تُطرح من أول وآخر عنصر في B."])] },
    { id: "L13", t: "كود Liebmann والقضيب", en: "Liebmann and explicit rod codes", min: 32, steps: [
      code("a", "الصفيحة الساخنة", "<p>مثال 29.1 مع $\\lambda=1.5$.</p>", lie),
      fill("b", "تدريب", "Complete the Liebmann loops.", R`T = zeros(5,5); T(1,:) = 75; T(5,:) = 50; T(:,1) = 0; T(:,5) = 100;
lambda = 1.5; es = 1; ea = 100; iter = 0;
while {{ea > es|ea>es}}
    iter = iter + 1; ea = {{0}};
    for j = {{2:4}}
        for i = 2:4
            Told = T(i,j);
            Tgs = (T(i+1,j) + {{T(i-1,j)}} + T(i,j+1) + {{T(i,j-1)}})/{{4}};
            T(i,j) = {{lambda*Tgs|Tgs*lambda}} + (1 - lambda)*Told;
            ea = {{max|max}}(ea, abs((T(i,j) - Told)/T(i,j))*100);
        end
    end
end
disp(iter); disp(T)`, { min: 6, sol: "<p>إذا نسيت <code>ea = 0</code> داخل while لن تتوقف الحلقة أبدًا.</p>" }),
      write("c", "على نمط سؤال الفاينل", R`Write a program that solves the Laplace equation for a square plate (3×3 interior nodes) with left 75, right 50, bottom 0, top 100 °C using Liebmann's method with $\lambda=1.5$ and $\varepsilon_s=1\%$.`, lie, [["شبكة 5×5", /zeros\(5/], ["الحواف الأربع", /=75[\s\S]*=50|=50[\s\S]*=75/], ["متوسط الجارات", /\/4|0?\.25\*/], ["الاسترخاء", /\(1-\w+\)\*|-0?\.5\*/], ["أكبر خطأ", /max\(|if/], ["حلقتان متداخلتان", /for[\s\S]*for/]], { expect: [43.0006, 56.1124], min: 16 }),
      code("d", "القضيب الصريح", "<p>25 سطرًا من ملف الفاينل، حتى $t=12$ s.</p>", rod),
      fill("e", "تدريب", "Complete the explicit-method code.", R`L = 10; dx = 2; dt = 0.1; k = 0.835; tend = 12;
x = 0:dx:L; n = {{length(x)}};
lambda = {{k*dt/dx^2}};
T = zeros(1,n); T(1) = 100; T(n) = 50;
nt = round({{tend/dt}});
for l = 1:nt
    Tnew = {{T}};
    for i = {{2:n-1}}
        Tnew(i) = T(i) + lambda*({{T(i+1) - 2*T(i) + T(i-1)|T(i-1)-2*T(i)+T(i+1)}});
    end
    {{T = Tnew;|T=Tnew}}
end
disp(T)`, { min: 5, sol: "<p>الطرفان لا يتغيران، لذلك الحلقة من 2 إلى n−1.</p>" }),
      write("f", "على نمط سؤال الفاينل", R`Write a program using the explicit method for a rod: $L=10$ cm, $k=0.835$ cm²/s, $\Delta x=2$ cm, $\Delta t=0.1$ s, initially 0 °C, ends at 100 and 50 °C. Find T after 12 s and plot it.`, rod, [["λ", /\*dt\/\(?dx|\*0?\.1\/2\^2|\*dt\/dx\^2/], ["الشروط الحدية", /=100[\s\S]*=50/], ["حلقة زمن وحلقة مكان", /for[\s\S]*for/], ["قانون الطريقة الصريحة", /-2\*T\(/], ["نقل الجديد إلى القديم", /T=T\w+/], ["الرسم", /plot\(/]], { min: 14 }),
      sum("s", ["Liebmann = while حول حلقتي شبكة.", "الصريح = for للزمن حول for للمكان.", "نسخة Tnew ضرورية في الصريح."])] },
    { id: "T", t: "اختبار قراءة الكود", en: "Code-reading test", min: 12, exam: true, steps: [
      mcq("a", "", "Which loop is right when the number of iterations is unknown?", ["for", "while", "if", "switch"], 1, [], { sol: "<p>while تتوقف بشرط الخطأ.</p>" }),
      mcq("b", "", "<code>for i = 5:-2:1</code> gives i =", ["5, 3, 1", "5, 4, 3, 2, 1", "1, 3, 5", "nothing"], 0, [], { sol: "<p>بداية، خطوة، نهاية.</p>" }),
      mcq("c", "", "<code>I = 0; for i = 1:4, I = I + 2*i; end</code> gives I =", ["10", "20", "8", "24"], 1, [], { sol: "<p>$2(1+2+3+4)=20$.</p>" }),
      mcq("d", "", "In Simpson's 1/3 code the condition for weight 4 is:", ["<code>mod(i,2) == 0</code>", "<code>mod(i,2) == 1</code>", "<code>mod(i,3) == 0</code>", "<code>i == 4</code>"], 1, [], { sol: "<p>النقاط الفردية.</p>" }),
      mcq("e", "", "<code>A = [1 2; 3 4]; A(2,:)</code> returns:", ["[2; 4]", "[3 4]", "[1 2]", "3"], 1, [], { sol: "<p>الصف الثاني كاملًا.</p>" }),
      mcq("f", "", "What is missing? <code>while ea > es, xm = (xl+xu)/2; ea = abs((xm-old)/xm)*100; … end</code>", ["<code>xm = 0</code>", "<code>old = xm</code> before computing the new xm", "<code>ea = 0</code>", "nothing"], 1, [], { sol: "<p>دون حفظ السابق لا معنى للخطأ.</p>" }),
      mcq("g", "", "<code>y = A\\B</code> means:", ["A divided by B element by element", "solve A y = B", "solve y A = B", "A times B"], 1, [], { sol: "<p>أي $y=A^{-1}B$.</p>" })] }]
};
