/* Catalogue: [id, number, arabic, english]. Every id has a lesson file in c/ */
export const PARTS = {
  t: { ar: "ابدأ من هنا", sub: "ثلاث مهارات ترفع سرعتك في كل الشباتر.", tools: true, chapters: [
    ["nc", "⌨", "الحاسبة fx-991ES PLUS", "Solve and check faster"],
    ["nm", "M", "MATLAB: اكتب الكود كاملًا", "Every course program, line by line"],
    ["nf", "F", "الفاينل التجريبي", "Formula sheet and timed finals"]] },
  a: { ar: "قبل الميد", sub: "الأخطاء، الجذور، أنظمة المعادلات، وتوفيق المنحنيات.", chapters: [
    ["n3", 3, "التقريب وأخطاء التدوير", "Approximations and Round-Off Errors"],
    ["n4", 4, "أخطاء البتر ومتسلسلة تايلور", "Truncation Errors and the Taylor Series"],
    ["n5", 5, "طرق الحصر", "Bracketing Methods"],
    ["n6", 6, "الطرق المفتوحة", "Open Methods"],
    ["n9", 9, "حذف جاوس", "Gauss Elimination"],
    ["n10", 10, "تحليل LU ومعكوس المصفوفة", "LU Decomposition and Matrix Inversion"],
    ["n11", 11, "طريقة جاوس-سايدل", "Gauss-Seidel Method"],
    ["n17", 17, "الانحدار بالمربعات الصغرى", "Least-Squares Regression"],
    ["n18", 18, "الاستكمال", "Interpolation"]] },
  b: { ar: "شباتر الفاينل", sub: "التكامل، الاشتقاق، والمعادلات التفاضلية.", chapters: [
    ["n21", 21, "صيغ نيوتن-كوتس للتكامل", "Newton-Cotes Integration Formulas"],
    ["n22", 22, "تكامل المعادلات", "Integration of Equations"],
    ["n23", 23, "الاشتقاق العددي", "Numerical Differentiation"],
    ["n25", 25, "طرق رونج-كوتا", "Runge-Kutta Methods"],
    ["n27", 27, "مسائل القيم الحدية", "Boundary-Value Problems"],
    ["n29", 29, "الفروق المحدودة: معادلة لابلاس", "Finite Difference: Elliptic Equations"]] }
};
export const ALL = Object.values(PARTS).flatMap(p => p.chapters);
export const READY = ALL.map(c => c[0]);
export const DRIVE = "1zDP9dDH4XOP7ljjgKh4JrHWf6yzaqWWP";
