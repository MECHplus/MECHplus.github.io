/* Courses and site data */
export const DRIVE = "https://drive.google.com/drive/folders/";
export const ROOT_FOLDER = "1gjd3x6PrF3bBU_Q9Xf9uvHq4oztCAnyt";

export const CATS = [
  { id: "sci",    name: "الرياضيات والعلوم" },
  { id: "mech",   name: "الميكانيكا والمواد" },
  { id: "thermo", name: "الحراريات والموائع" },
  { id: "design", name: "التصميم والتصنيع" },
  { id: "ctrl",   name: "الأنظمة والتحكم" },
  { id: "proj",   name: "المشاريع والتدريب" },
  { id: "gen",    name: "متطلبات عامة ولغة" }
];

export const COURSES = [
  // الرياضيات والعلوم
  ["MATH2107", "Calculus I", "تفاضل وتكامل ١", "sci", "14M5X-3K8Z6S1t5nx4EEolz812BEG08uc"],
  ["MATH2109", "Calculus II", "تفاضل وتكامل ٢", "sci", "1gpqLWmBCmeWCM-IEzIvu-T9OuQBAWcKp"],
  ["MATH3171", "Linear Algebra and Multivariate Calculus for Engineers", "الجبر الخطي والتفاضل متعدد المتغيرات", "sci", "1AEtFTJAgoutnvJhLftb8OAHPJlaTtBXb"],
  ["MATH4174", "Differential Equations for Engineers", "المعادلات التفاضلية", "sci", "15L9XXHccLNz6PVvHTDHEGKZyXB6xbjPT"],
  ["PHYS2107", "Physics for Engineering I", "فيزياء هندسية ١", "sci", "101G2K2Ur5OIYXv5UuyVbY2npVctICprc"],
  ["PHYS2108", "Physics for Engineering II", "فيزياء هندسية ٢", "sci", "13IUs6hwsGd4yngxT-_3fyBMiIiU1o4iy"],
  ["CHEM1071", "General Chemistry for Engineering", "الكيمياء العامة", "sci", "1-NegJRyygxB3WQAwe1UsXdrpLT5uOkUy"],
  ["COMP2002", "Introduction to Computer Programming for Engineers", "مقدمة في البرمجة", "sci", "1DswO2BwYGfnWRK0XUzKiDnpthecoaCV7"],
  ["MEIE3281", "Probability and Statistics for Engineers", "الاحتمالات والإحصاء", "sci", "1PP8VC8Mz13HhhrMJI42b9W2XoJM-eCZc"],
  ["MEIE4183", "Numerical Methods for Engineers", "الطرق العددية", "sci", "1zDP9dDH4XOP7ljjgKh4JrHWf6yzaqWWP"],
  // الميكانيكا والمواد
  ["MEIE3100", "Engineering Mechanics", "الميكانيكا الهندسية", "mech", "1lOFqqpNpp8UYbfgiHdphpBJ7iPbSzHuE"],
  ["MEIE3102", "Solid Mechanics", "ميكانيكا المواد الصلبة", "mech", "1kEqjZezHi4kfDb7CtAosol6VL8dtDHLY"],
  ["MEIE3162", "Materials Science and Engineering", "علم وهندسة المواد", "mech", "183I7rGo4WKljcfusfO3VrldgDSpyRcxe"],
  ["MEIE3122", "Machine Dynamics", "ديناميكا الآلات", "mech", "1330ETD2U2PzY8DMwLIpbtJqOdeaKuFnr"],
  ["MEIE4104", "Design of Machine Elements", "تصميم عناصر الآلات", "mech", "1A7D2eybNNb0Z-t-_gZ9TzdHcK_uWHTGw"],
  ["MEIE4163", "Modern Materials and Manufacture", "المواد الحديثة وتصنيعها", "mech", "1vP6J7TqRiq3-S3Bjm26cXrUdk48brt84"],
  ["MEIE5165", "Introduction to Fracture Mechanics", "مقدمة في ميكانيكا الكسر", "mech", "1_ZuqY1mbejchgiJbX7pqVA2kMoTUzgIH"],
  ["MEIE5162", "Corrosion Engineering", "هندسة التآكل", "mech", "14NOlJf5_PSpEs6t9DYu8jGOps8FdRnOB"],
  // الحراريات والموائع
  ["MEIE3141", "Thermodynamics I", "الديناميكا الحرارية ١", "thermo", "1dc-Yqe4VUdPuezndceT45nMuOaFxMlYO"],
  ["MEIE3142", "Thermodynamics II", "الديناميكا الحرارية ٢", "thermo", "1hJoph51h410L9kwff8jWj7hoX4g5NFpo"],
  ["MEIE4141", "Fluid Mechanics", "ميكانيكا الموائع", "thermo", "1YyBZsjWUzxtEt5AfxEKVvNB5rOdvzHzm"],
  ["MEIE4144", "Heat Transfer", "انتقال الحرارة", "thermo", "1zrzW1YAVqEIow-f9GQTRs0icoR3_4kYG"],
  ["MEIE5145", "Design of Thermal Systems", "تصميم الأنظمة الحرارية", "thermo", "1Sxcgwb0cT52jSW3TodaADOQpMU0i7iQX"],
  ["MEIE5169", "Fundamentals of Sustainable Engineering", "أساسيات الهندسة المستدامة", "thermo", "19LxqP7QkwX2iUeetoCR3TmwKhZUBm_qV"],
  // التصميم والتصنيع
  ["MEIE3103", "Engineering Tools and Graphics", "الأدوات والرسم الهندسي", "design", "1qg_2TRPTamZQD4w4-N-clfFsBU6RCr7l"],
  ["MEIE3109", "Product Design", "تصميم المنتجات", "design", "1akahLhwNut2Bp2LmMV3Ecj2O_xsf3arA"],
  ["MEIE4162", "Manufacturing Processes", "عمليات التصنيع", "design", "1-P06nUIJsiKkeSOWhk-U4Fg-OelZFKwC"],
  ["MEIE5264", "CAD/CAM", "التصميم والتصنيع بالحاسوب", "design", "1ls39SpR58WYiuMHNMttSdnezBqf8nUn8"],
  ["MEIE5149", "Capstone Design", "مشروع التصميم الختامي", "design", "1RjskhZlvellcfm1qTXxkM6fcZiDtWMUV"],
  // الأنظمة والتحكم
  ["MEIE3181", "Electromechanical Systems", "الأنظمة الكهروميكانيكية", "ctrl", "1lYvNeAT6DKP4Tsn2bN0Xf00AMfMfhtaU"],
  ["MEIE4122", "Engineering Systems and Control", "الأنظمة الهندسية والتحكم", "ctrl", "1dp4Mmj_ALQJGtiY4lNTdvIIrpRxAcvDz"],
  ["MEIE4123", "Control Systems Design", "تصميم أنظمة التحكم", "ctrl", "1c9iJdlqy6lIJBWXKp1ks1ODPfRUR4Q2e"],
  ["MEIE4126", "Instrumentation and Measurements", "الأجهزة والقياسات", "ctrl", "151gp21RkEImo3yEqRDna4eWeEUCMryEq"],
  ["MEIE4188", "Data Analytics in Engineering", "تحليل البيانات الهندسية", "ctrl", "1DW87XGASS3xRg2bRTrNmzVKyZLjkB6uQ"],
  // المشاريع والتدريب
  ["MEIE5193 / 5194", "Project I & Project II", "مشروع التخرج ١ و ٢", "proj", "1yKUOo7qJpZXv9UWY8dHMpTdp5ThSPw2Q"],
  ["ENGR4007", "Industrial Training", "التدريب الصناعي", "proj", "1ZmJhbgDK79f5jj_NSB5vLc6QN1zmQjCG"],
  // متطلبات عامة ولغة
  ["ENGR1501", "Introduction to Engineering", "مقدمة في الهندسة", "gen", "1vf3pj6wnzQomr0yEXuSLvRPSFn9bzQ2s"],
  ["ENGR1600", "Workshop I", "الورش ١", "gen", "1y5PhvOmWG-s7tRQAVz_9Ry-LL3oZVGIA"],
  ["LANC2160", "English for Engineering I", "الإنجليزية للهندسة ١", "gen", "1N06Z_W6Zl4jWHbrv0rru-tAZppFcpPV8"],
  ["LANC2161", "English for Engineering II", "الإنجليزية للهندسة ٢", "gen", "1cEDN6PdVlTvMSAM7Mq7daoIt1kLhRmvW"],
  ["MEIE4285", "Engineering Economics", "الاقتصاد الهندسي", "gen", "1gAGjhZ6DByoeN0K_PJyza3SXEsMmZ1me"],
  ["MEIE5288", "Innovation and Entrepreneurship", "الابتكار وريادة الأعمال", "gen", "1c-MMplw6rB7gAcFr-bAK0ntLwbKx_SgK"],
  ["ISLM1020", "Human Rights in Islam", "حقوق الإنسان في الإسلام", "gen", "1nTbgxD5crCMQT5cXRszSYwmWhfqUoEDF"],
  ["SOCY1005", "Oman: State and Human", "عمان الدولة والإنسان", "gen", "1fnrL8B8y2rAzfG1RYtnQwgs-lOP-m_1k"]
].map(([code, en, ar, cat, id]) => ({ code, en, ar, cat, id }));

export const EXTRAS = [
  ["شرح الفيزياء ١ و ٢ خطوة بخطوة", "physics/", "lab"],
  ["شرح Numerical Methods خطوة بخطوة", "numerical/", "lab"],
  ["فاينل لاب فيزياء ١ و ٢", "physics-lab/", "lab"],
  ["الخطط الدراسية", "1xuMoyU5-RJxxfjZBKHnf5KOqAI65LMyG", "plan"],
  ["تقويم ميكانيك بلس والمخطط الأسبوعي", "1tLhSjuT96lmdTdp54yoRRCVjS4Ibqbjm", "cal"],
  ["دليل الفصل الصيفي", "1i6QGA3HMPFZQpr-9qrx6yPt9GACD_A-3", "sun"],
  ["حول قسم الميكانيك", "1hp-uP2GJVNHugIMo6LydcHkSDnYchCsO", "info"],
  ["مُساعد ميكانيك بلس", "1XG3x8xhRNfkpp_Af3flQ5h9YDggbn3wn", "help"],
  ["الدرايف كامل", ROOT_FOLDER, "drive"]
];

export const TAGS = ["الاختبارات السابقة", "الملخصات", "الحلول", "التسجيلات", "الترتيب", "سهولة الوصول"];

