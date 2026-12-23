/* Catalogue: chapters in book order. READY = lesson file exists in c/ */
export const COURSES = {
  p1: { code: "PHYS2107 · PHYS2101", n: "١", ar: "الفيزياء الأولى", en: "Physics I", sub: "الميكانيكا: كيف تتحرك الأجسام، ولماذا.", drive: "101G2K2Ur5OIYXv5UuyVbY2npVctICprc", chapters: [
    [1, "القياس والوحدات", "Measurement"],
    [2, "المتجهات", "Vectors"],
    [3, "الحركة في خط مستقيم", "Motion Along a Straight Line"],
    [4, "الحركة في بعدين وثلاثة", "Motion in Two and Three Dimensions"],
    [5, "قوانين نيوتن للحركة", "Newton’s Laws of Motion"],
    [6, "تطبيقات قوانين نيوتن", "Applications of Newton’s Laws"],
    [7, "الشغل والطاقة الحركية", "Work and Kinetic Energy"],
    [8, "طاقة الوضع وحفظ الطاقة", "Potential Energy and Conservation of Energy"],
    [9, "الزخم الخطي والتصادمات", "Linear Momentum and Collisions"],
    [10, "الدوران حول محور ثابت", "Fixed-Axis Rotation"],
    [11, "الزخم الزاوي", "Angular Momentum"],
    [12, "الاتزان السكوني والمرونة", "Static Equilibrium and Elasticity", "PHYS2107"],
    [13, "الجاذبية", "Gravitation", "PHYS2101"],
    [15, "الاهتزازات", "Oscillations"]
  ] },
  p2: { code: "PHYS2108 · PHYS2102", n: "٢", ar: "الفيزياء الثانية", en: "Physics II", sub: "الكهرباء والمغناطيسية، ثم الحرارة.", drive: "13IUs6hwsGd4yngxT-_3fyBMiIiU1o4iy", chapters: [
    [1, "درجة الحرارة والحرارة", "Temperature and Heat"],
    [2, "النظرية الحركية للغازات", "The Kinetic Theory of Gases"],
    [3, "القانون الأول للديناميكا الحرارية", "The First Law of Thermodynamics"],
    [4, "القانون الثاني للديناميكا الحرارية", "The Second Law of Thermodynamics"],
    [5, "الشحنات والمجالات الكهربائية", "Electric Charges and Fields"],
    [6, "قانون جاوس", "Gauss’s Law"],
    [7, "الجهد الكهربائي", "Electric Potential"],
    [8, "السعة الكهربائية", "Capacitance"],
    [9, "التيار والمقاومة", "Current and Resistance"],
    [10, "دوائر التيار المستمر", "Direct-Current Circuits"],
    [11, "القوى والمجالات المغناطيسية", "Magnetic Forces and Fields"],
    [12, "مصادر المجال المغناطيسي", "Sources of Magnetic Fields"],
    [13, "الحث الكهرومغناطيسي", "Electromagnetic Induction"],
    [14, "المحاثة", "Inductance"]
  ] }
};
export const READY = ["p1c1", "p1c2", "p1c3", "p1c4", "p1c5", "p1c6", "p1c7", "p1c8", "p1c9", "p1c10", "p1c11", "p1c12", "p1c13", "p1c15"];
