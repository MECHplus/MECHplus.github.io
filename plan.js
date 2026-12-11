/* المرشد الأكاديمي: Mechanical Engineering degree plan (SQU, cohorts 2022+; from the department's study plans in the Drive).
   pre: list of AND groups, each group is a list of alternatives (OR). A code ending in * may be taken at the same time (co-requisite).
   cat: UR university req, UE university elective, CR college req, CE college elective, DR department req, AR major req, AE major elective. */

export const TOTAL = 136;
export const CATS = {
  UR: { name: "متطلبات الجامعة", need: 6 },
  UE: { name: "اختياري جامعة", need: 6 },
  CR: { name: "متطلبات الكلية", need: 32 },
  CE: { name: "اختياري الكلية", need: 3 },
  DR: { name: "متطلبات القسم", need: 11 },
  AR: { name: "متطلبات التخصص", need: 63 },
  AE: { name: "اختياري التخصص", need: 15 }
};

// [code, cr, cat, en, ar, pre, alt codes that count the same]
const C = [
  ["HIST1010", 2, "UR", "Oman and Islamic Civilization / Islamic Culture", "الحضارة العمانية والإسلامية", "", "ISLM1010"],
  ["ARAB1060", 2, "UR", "Arabic", "اللغة العربية", "", "ARAB1019 ARAB1001"],
  ["SOCY1005", 2, "UR", "Contemporary Omani State and People", "عمان الدولة والإنسان", "", "SOCY1007 SOCY1001"],
  ["ENGR1501", 1, "CR", "Introduction to Engineering", "مقدمة في الهندسة", ""],
  ["ENGR1600", 1, "CR", "Workshop I", "الورش ١", ""],
  ["CHEM1071", 3, "CR", "General Chemistry for Engineering", "الكيمياء العامة", ""],
  ["LANC2160", 3, "CR", "English for Engineering I", "الإنجليزية للهندسة ١", ""],
  ["MATH2107", 4, "CR", "Calculus I", "تفاضل وتكامل ١", ""],
  ["LANC2161", 3, "CR", "English for Engineering II", "الإنجليزية للهندسة ٢", "LANC2160"],
  ["MATH2109", 3, "CR", "Calculus II for Science and Eng.", "تفاضل وتكامل ٢", "MATH2107"],
  ["PHYS2107", 4, "CR", "Physics for Engineering I", "فيزياء هندسية ١", "MATH2107*"],
  ["PHYS2108", 4, "CR", "Physics for Engineering II", "فيزياء هندسية ٢", "PHYS2107"],
  ["MATH3171", 3, "CR", "Linear Algebra and Multivariate Calculus", "الجبر الخطي والتفاضل متعدد المتغيرات", "MATH2109"],
  ["MATH4174", 3, "CR", "Differential Equations for Engineers", "المعادلات التفاضلية", "MATH2109, LANC2161"],
  ["ENGR4007", 0, "CR", "Industrial Training", "التدريب الصناعي", ""],
  ["COMP2002", 3, "CE", "Intro. to Computer Programming for Eng.", "مقدمة في البرمجة", "", "ENGR2217"],
  ["MEIE3281", 3, "DR", "Probability and Statistics for Engineers", "الاحتمالات والإحصاء", "MATH2107"],
  ["MEIE3103", 2, "DR", "Engineering Tools and Graphics", "الأدوات والرسم الهندسي", ""],
  ["MEIE4285", 3, "DR", "Engineering Economics", "الاقتصاد الهندسي", "MATH2107"],
  ["MEIE5288", 3, "DR", "Innovation and Entrepreneurship", "الابتكار وريادة الأعمال", "MEIE4285"],
  ["MEIE3100", 3, "AR", "Engineering Mechanics", "الميكانيكا الهندسية", "PHYS2107, MATH2107"],
  ["MEIE3102", 3, "AR", "Solid Mechanics", "ميكانيكا المواد الصلبة", "MEIE3100"],
  ["MEIE3109", 3, "AR", "Product Design", "تصميم المنتجات", "MEIE3103"],
  ["MEIE3141", 3, "AR", "Thermodynamics I", "الديناميكا الحرارية ١", "PHYS2108*"],
  ["MEIE3162", 3, "AR", "Materials Science and Engineering", "علم وهندسة المواد", "CHEM1071"],
  ["MEIE3181", 3, "AR", "Electromechanical Systems", "الأنظمة الكهروميكانيكية", "MATH2107, PHYS2108"],
  ["MEIE3122", 3, "AR", "Machine Dynamics", "ديناميكا الآلات", "MEIE3100"],
  ["MEIE3142", 3, "AR", "Thermodynamics II", "الديناميكا الحرارية ٢", "MEIE3141"],
  ["MEIE4141", 3, "AR", "Fluid Mechanics", "ميكانيكا الموائع", "PHYS2108"],
  ["MEIE4126", 3, "AR", "Instrumentation and Measurements", "الأجهزة والقياسات", "MEIE3181, MEIE3281"],
  ["MEIE4104", 3, "AR", "Design of Machine Elements", "تصميم عناصر الآلات", "MEIE3102, MEIE3103"],
  ["MEIE4183", 3, "AR", "Numerical Methods for Engineers", "الطرق العددية", "COMP2002|ENGR2217, MATH3171"],
  ["MEIE4162", 3, "AR", "Manufacturing Processes", "عمليات التصنيع", "MEIE3162"],
  ["MEIE4122", 3, "AR", "Engineering Systems and Control", "الأنظمة الهندسية والتحكم", "MEIE3100, MATH4174"],
  ["MEIE4144", 3, "AR", "Heat Transfer", "انتقال الحرارة", "MEIE4141, MEIE3141"],
  ["MEIE4188", 2, "AR", "Data Analytics in Engineering", "تحليل البيانات الهندسية", "MEIE3281, COMP2002|ENGR2217"],
  ["MEIE5149", 3, "AR", "Capstone Design", "مشروع التصميم الختامي", "MEIE3109, MEIE4104"],
  ["MEIE4123", 2, "AR", "Control Systems Design", "تصميم أنظمة التحكم", "MEIE4122"],
  ["MEIE4163", 3, "AR", "Modern Materials and Manufacture", "المواد الحديثة وتصنيعها", "MEIE4162"],
  ["MEIE5193", 2, "AR", "Project I", "مشروع التخرج ١", "MEIE4104, MEIE4144"],
  ["MEIE5145", 3, "AR", "Design of Thermal Systems", "تصميم الأنظمة الحرارية", "MEIE3142, MEIE4144, MEIE4183"],
  ["MEIE5194", 3, "AR", "Project II", "مشروع التخرج ٢", "MEIE5193"],
  // major electives (list F)
  ["MEIE5001", 0, "AE", "Cooperative Training I", "التدريب التعاوني ١", "ENGR4007*"],
  ["MEIE5002", 6, "AE", "Cooperative Training II", "التدريب التعاوني ٢", "MEIE5001"],
  ["MEIE5013", 3, "AE", "Refrigeration and Air Conditioning", "التبريد والتكييف", "MEIE4144, MEIE3142"],
  ["MEIE5019", 3, "AE", "Internal Combustion Engines and Control", "محركات الاحتراق الداخلي", "MEIE3142"],
  ["MEIE5101", 3, "AE", "Engineering Vibration", "الاهتزازات الهندسية", "MEIE3100"],
  ["MEIE5106", 3, "AE", "Pressure Vessel and Piping System Design", "تصميم أوعية الضغط والأنابيب", "MEIE4104"],
  ["MEIE5110", 3, "AE", "Applied Finite Element Methods", "طريقة العناصر المحدودة", "MEIE3102"],
  ["MEIE5121", 3, "AE", "Modeling and Simulation of Eng. Systems", "نمذجة ومحاكاة الأنظمة", "MATH4174"],
  ["MEIE5122", 3, "AE", "Applied Multibody Dynamics", "ديناميكا الأجسام المتعددة", "MEIE3122"],
  ["MEIE5124", 3, "AE", "Condition Monitoring and Diagnosis", "مراقبة الحالة والتشخيص", "MEIE3122"],
  ["MEIE5127", 3, "AE", "Analysis and Design of Control Systems", "تحليل وتصميم أنظمة التحكم", "MEIE4122|MCTE4450"],
  ["MEIE5128", 3, "AE", "Theory and Practice of Rotor Dynamics", "ديناميكا الدوّارات", "MEIE3122"],
  ["MEIE5129", 3, "AE", "System Models and Identification", "نماذج الأنظمة والتعرف عليها", "MEIE3281"],
  ["MEIE5130", 3, "AE", "Mechatronics Systems and Applications", "الميكاترونكس وتطبيقاتها", "MEIE4126, MEIE4104"],
  ["MEIE5131", 3, "AE", "Legged Locomotion of Robots and Animals", "حركة الروبوتات بالأرجل", "MEIE3122"],
  ["MEIE5132", 3, "AE", "Smart Materials and Structures", "المواد والهياكل الذكية", "MEIE4126|MCTE4145"],
  ["MEIE5141", 3, "AE", "Solar Energy Systems", "أنظمة الطاقة الشمسية", "MEIE4144"],
  ["MEIE5142", 3, "AE", "Solar Thermal Processes", "العمليات الحرارية الشمسية", "MEIE4144"],
  ["MEIE5146", 3, "AE", "Renewable Energy", "الطاقة المتجددة", "MEIE3142|MCTE4230"],
  ["MEIE5147", 3, "AE", "Energy Conservation and Management", "ترشيد وإدارة الطاقة", "MEIE3141"],
  ["MEIE5148", 3, "AE", "Desalination", "تحلية المياه", "MEIE4144"],
  ["MEIE5151", 3, "AE", "Fundamentals of Turbomachinery", "أساسيات الآلات التوربينية", "MEIE3142, MEIE4141"],
  ["MEIE5152", 3, "AE", "Thermal Energy Storage Systems", "أنظمة تخزين الطاقة الحرارية", "MEIE3142"],
  ["MEIE5162", 3, "AE", "Corrosion Engineering", "هندسة التآكل", "MEIE4162"],
  ["MEIE5165", 3, "AE", "Introduction to Fracture Mechanics", "مقدمة في ميكانيكا الكسر", "MEIE3162, MEIE3102|MCTE3230"],
  ["MEIE5166", 3, "AE", "Introduction to Nanotechnology Engineering", "مقدمة في هندسة النانو", "MEIE4162"],
  ["MEIE5167", 3, "AE", "Mechanics of Composite Materials", "ميكانيكا المواد المركبة", "MEIE3162, MEIE3102|MCTE3230"],
  ["MEIE5168", 3, "AE", "Introduction to Polymers", "مقدمة في البوليمرات", "MEIE3161|MEIE3162|MEIE4263"],
  ["MEIE5169", 3, "AE", "Fundamentals of Sustainable Engineering", "أساسيات الهندسة المستدامة", "MEIE4162"],
  ["MEIE5182", 3, "AE", "Fundamentals of Biomechanics", "أساسيات الميكانيكا الحيوية", "MEIE3102, MEIE3100"],
  ["MEIE5183", 3, "AE", "Emerging Technologies in ME", "التقنيات الناشئة في الميكانيك", "MEIE4188|MEIE4288"],
  ["MEIE5184", 3, "AE", "Bioinspired Design for Engineers", "التصميم المستوحى من الطبيعة", ""],
  ["MEIE5190", 3, "AE", "Special Topics", "مواضيع خاصة", ""],
  ["MEIE5233", 3, "AE", "Maintenance and Reliability Engineering", "هندسة الصيانة والاعتمادية", "MEIE3281"],
  ["MEIE5264", 3, "AE", "CAD/CAM", "التصميم والتصنيع بالحاسوب", "MEIE3102, MEIE3103"],
  ["MEIE5287", 3, "AE", "Project Management", "إدارة المشاريع", "MEIE4161"]
];

const parsePre = s => s ? s.split(",").map(g => g.trim().split("|").map(x => x.trim())) : [];
export const COURSES = C.map(([code, cr, cat, en, ar, pre, alt]) =>
  ({ code, cr, cat, en, ar, pre: parsePre(pre), alt: alt ? alt.split(" ") : [] }));
export const BY_CODE = Object.fromEntries(COURSES.map(c => [c.code, c]));
export const ALIAS = Object.fromEntries(COURSES.flatMap(c => c.alt.map(a => [a, c.code])));

export const FALL_ONLY = new Set(["MEIE5193"]);

// the plan by semester (Scheme I). "UE" / "AE" are elective slots.
const PLAN_25 = [
  ["HIST1010", "ENGR1501", "ENGR1600", "CHEM1071", "LANC2160", "MATH2107"],
  ["UE", "ARAB1060", "SOCY1005", "LANC2161", "MATH2109", "PHYS2107"],
  ["COMP2002", "MEIE3281", "PHYS2108", "MEIE3100", "MEIE3103"],
  ["MEIE3102", "MEIE3109", "MEIE3141", "MEIE3162", "MEIE3181"],
  ["MATH3171", "MEIE3122", "MEIE3142", "MEIE4141", "MEIE4126"],
  ["MATH4174", "MEIE4104", "MEIE4183", "MEIE4162", "UE"],
  ["MEIE4122", "MEIE4144", "MEIE4188", "MEIE4285", "MEIE5149", "ENGR4007"],
  ["MEIE4123", "MEIE4163", "MEIE5288", "MEIE5193", "AE", "AE"],
  ["UE", "MEIE5145", "MEIE5194", "AE", "AE", "AE"]
];
const PLAN_26 = [
  ["HIST1010", "ENGR1501", "ENGR1600", "CHEM1071", "LANC2160", "MATH2107"],
  ["UE", "ARAB1060", "SOCY1005", "LANC2161", "MATH2109", "PHYS2107"],
  ["COMP2002", "UE", "MEIE3281", "PHYS2108", "MEIE3100", "MEIE3103"],
  ["UE", "MEIE3102", "MEIE3109", "MEIE3141", "MEIE3162", "MEIE3181"],
  ["MATH3171", "MEIE3122", "MEIE3142", "MEIE4141", "MEIE4126"],
  ["MATH4174", "MEIE4104", "MEIE4183", "MEIE4162", "MEIE4285"],
  ["MEIE4122", "MEIE4144", "MEIE4188", "MEIE5288", "MEIE5149", "ENGR4007"],
  ["MEIE4123", "MEIE4163", "MEIE5193", "AE", "AE"],
  ["MEIE5145", "MEIE5194", "AE", "AE", "AE"]
];
export const planFor = cohort => cohort >= 2026 ? PLAN_26 : PLAN_25;

// official study plan PDFs in the Drive, by cohort
export const PLAN_PDF = {
  2015: "1OlspvB0dKArZSwxbnVGTY7YjtSu2vK4M", 2016: "1vJqtat05CI-i2DA0l2llQG98WY2yokhx", 2017: "1X1wz8XCer4V5wW9vkS0lH6TbjCmYtaUe",
  2018: "1_BAVm20mVYPXNbpRyKc69wUevKmncMol", 2019: "1JfaGq4KAQZQCCgcI8suKxkdksyLcYYB5", 2020: "1KX3gY5p9lGfrhbowahjSWrX30aMhpiUU",
  2021: "1NZJlbDbsuKtKwKvCOlXAKE1Xid4pbylr", 2022: "1JXfg1r_OIBiAK8j_OEB_TqOVTvRS-HYv", 2023: "1WMMDP65KmW3N8IObKaRca2jDuXTeAJhy",
  2024: "1bpwm-CeD56Z0agYXv2hdartQdaTDYwPE", 2025: "11l4xo32rnpj6Sjuy-QB45kup2rHwKNfU", 2026: "1X03xWe_7dJ2B3aUwMywk3C7WG_bm5dWG"
};
export const FULL_SUPPORT = 2022; // cohorts from here follow this plan; older ones may differ

// SQU grade points
export const POINTS = { "A": 4, "A-": 3.7, "B+": 3.3, "B": 3, "B-": 2.7, "C+": 2.3, "C": 2, "C-": 1.7, "D+": 1.3, "D": 1, "F": 0 };
export const PASS_NO_GPA = new Set(["P", "S", "T", "TR", "EX", "CR"]);
export const NO_CREDIT = new Set(["F", "W", "WF", "WP", "NP", "U", "I", "IP", "AU", "NR", "FA"]);
