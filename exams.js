/* اختبر نفسك: exam types per course (folders in the Drive) and papers you can solve on the site.
   TYPES[courseKey] = [[name, driveFolderId], ...]  (order: quizzes, tests, midterm, final)
   PAPERS: original exam pages + answer boxes. y is the box top in % of the page height; an answer is right within tol (relative). */

export const TYPES = {
  CHEM1071: [["Quiz 1", "18QOP2In1Z4eeqdDY9McK5iNmKYQTLerX"], ["Quiz 2", "1SUbSQtBavMOwrjWnlkI3VXc7bNht1BYq"], ["Quiz 3", "18JrSeOiiK_I0E033Wd4-9gDU3grPzmRN"], ["Quiz 4", "1G7wE1ovo1cixWhqgShpSH6hsRnPFb-pB"], ["Test I", "1_ZMknRKaeu72KOZmN-hcUZkBquqAt7TM"], ["Test II", "1e4VE-dhP0i8llXfZTLWhyKm0tpW1ae-S"], ["Final", "19H6BS6FFpJQdCDZrFmuL8395LCwgFTRn"]],
  COMP2002: [["Quiz", "1KvS4tlDCk4SuRkQhesk29Xa2xBpOgelD"], ["Midterm", "1RPEI-RgKs99IR3IGvpB6tm5BmMIo5-kc"], ["Lab Test", "1D3hADi4AaW777yvmQg0OdQ91qfuSTItc"], ["Final", "1gwtReHpdr0mFN6li5P6cdXdc_-XvmEES"]],
  ENGR1600: [["Safety Exam", "1rzupAEK7dT9v7apQq8jRuexlTTEznP01"]],
  LANC2160: [["Midterm", "1kXhm48VX6S7tc-oPvvqGpxCF6vaEXRLk"], ["Final", "1DZjDWUFaj7wBc5SiTUTw1r5qx-kFSTtu"]],
  LANC2161: [["Midterm", "11YoGcgx2SKrnpr0eIeTI78LTckO-H-PE"], ["Final", "1ep4V18y7vLnnnad-6QrjI0iqjZFHSXXK"]],
  MATH2107: [["Quiz 1", "1UgUqy4RFLDMM8rtCLlsux-OZf1vfXOJR"], ["Quiz 2", "1L7rlcROX7bBzkIhIHewrq2wrAUp12iux"], ["Quiz 3", "13kAcokooVaPGDlUj-EO4C1eIBXpsh0bS"], ["Midterm", "1D5bt_0XsVOBW7uFAZ8NfBLzBE_9nRQe4"], ["Active Learning Quiz", "1W1AttO3WKgHo1qAe31F8amhXzVx4-K-b"], ["Diagnostic Pre-Test", "1y5fMVORii0os05Le-WJ7pqpzC-isLiWs"], ["Self Study Quiz", "1Y_lUB25DuzsvVh6_PXL8XGV9YPWMMg1Z"], ["Final", "1p9nckszB0oJtVxNiT5t05x8uTmisNAxa"]],
  MATH2109: [["Quiz 1", "16bWNJQ08022_9QLoy5s0Et37bScq-vp2"], ["Quiz 2", "12yqpjkL6IIZ37WGY29NAzGZ7rz53LD4Y"], ["Quiz 3", "1TpGfB_F5hUTIM6puZajRph1S04hQDobv"], ["Midterm", "1W0_nNHKHdmqB2D5MRdAoWzYlD1sbPvfA"], ["Active Learning Quiz", "1NFafj75bgnqmOXAyF3rEA115bdxfbCbC"], ["Self Study Quiz", "1fm5STV2bIzSrOuQ6OZMfBE86uHiJk1ax"], ["Final", "1Pxwp4NnwKfUUd15yVvFB22bpigiObLOJ"]],
  MATH3171: [["Quiz 1", "1JnEHKssSQ8zaGhpbnfFLMmf6zw1R7pG3"], ["Quiz 2", "1d4qfdKZZrQ_dvL9XMbQejfUpqZcsgle2"], ["Quiz 3", "1uoaS3pKJOyuNiISv53W6Wsu1tl0V3ahR"], ["Midterm", "1eMkBnSeiLN345ktWv_sbn33UvRKf2l29"], ["Homework Assignment Quiz", "1HMfySdjTc6JPzvHZMYcPGWKZBbKWRAIC"], ["Self Study Quiz", "17B3y667qscjG0WqYu8T2VM9Py-84cF4Y"], ["Final", "1qbCdEeWD-LIzmosdEUUA90uy7kVZq2Ex"]],
  MATH4174: [["Quiz 1", "1kO_pGLR0eA0QUyszHu5dPHijjS9eLFrG"], ["Quiz 2", "1UYfYM1ZfHarLuQKMSAqfBDddmBpnWqWt"], ["Quiz 3", "1BK_v7gpIJTc_oDjNNgeLZtILuo2weVfi"], ["Midterm", "1VYZe2LPI0eJtvFTJ1-qsLsGT0rw4KMyK"], ["Homework Assignment Quiz", "1G_Q6gWpPmGklqhQpTfOJQcqQPTttt5CA"], ["Self Study Quiz", "16_R013JuiKfk7QxgMjKy148hz3PYL0m8"], ["Final", "1Dg1l6MntNk1KSSrJ1ikavHVvUqxzhy5N"]],
  MEIE3100: [["Quiz 1", "1bLkxc8IC4nAZHEMb9eOBS5f7E9c7JNac"], ["Quiz 2", "1uv6MQ0o7BkAhpONxuPt1aOI3BiI3h71C"], ["Quiz 3", "15oyAwNQFEbueyhGCNkQapIN7rGIy9R-N"], ["Quiz 4", "1mfbIEHJ_rZeuxbyPRDEEAVM-1wJS_InM"], ["Midterm", "19yPBqKRR5BV4zqAJF8aWvDADlnTpV2Ie"], ["Final", "159neA7yRF6eKj9NqOtKwaeixN7XYIHug"]],
  MEIE3102: [["Quiz 1", "1dlvJDKGxNPSx207NW08A_sBSyer9xKKt"], ["Quiz 2", "16pnZs1xctFtpAJ-tO8VfN9lbh6zw6iD_"], ["Quiz 3", "1yNNIKbz2vM5ErqL_8y2bik9UN36Ev7nY"], ["Quiz 4", "1_athvfLSZTKCpSXrbQ3HGML_x0kljaDm"], ["Midterm", "1NBnrQfUIEGxNRVTMFLXkPe1y73pwbWqs"], ["Lab Quiz", "1zkcwzk19pMp-wQTaF9rRJIPEu5p4lmRL"], ["Final", "1yry4yZOnsBKQ_IdmQNwoAuN4IfD2bhl5"]],
  MEIE3103: [["Quiz 1", "1hqMQsNhRLvz0ngmkuDX0DME5QfGYE2Fl"], ["Quiz 2", "1-c3cw7WwHTEkclB6OGVE1OfG_VffRvXr"], ["Quiz 3", "18FoceZzJ5cfzMyqBQhSVqRqLO7xznexJ"], ["Midterm", "1ZUsqOubU0pMMFd-AP013I0P5TpTsigy6"], ["Final", "14SbfRMkUeLRyvWTUaRt52werjsAgW16-"]],
  MEIE3109: [["Quiz 1", "1jKcD3J9XNqB1L2XE5VTU-xwyo7wnmmTa"], ["Quiz 2", "1fPd5_s5vUT66G2IKGjj6Zxda41aajwz0"], ["Quiz 3", "1wy03bD_7lcksoWAdLYM_SQuBTFz2Rwjo"], ["Quiz 4", "1-Ay6aVv6l02OHm70EQjMLlNvL5upyaSW"], ["Quiz 5", "1liPOpL6ZLsJ-ipP_Onoh2oU3IbRv0f-y"], ["Midterm", "13NAySvingw4KvNWKpSXynbXIOHYWR-Ah"], ["Final", "1y4Yd-BD83-r15P5WVi1W3Z8j5KIMBHBL"]],
  MEIE3122: [["Quiz 1", "1UL3olClNY7qgyo9D_1YS2Immks4Bo_iA"], ["Quiz 2", "1YA9G2MKdDk9AkItt4pXMtB3Id441supu"], ["Quiz 3", "1UDH5qnNl9MpasZ1j2CNmcasm1p84NDVL"], ["Midterm", "1VngVxFvKgWFwWWFo4jcbD9G1K9VivoLE"], ["Final", "11m6tnOZSod0IxanIdP47fFTAU9c54hp2"]],
  MEIE3141: [["Quiz 1", "1GK_L7BgkgIMDyIuoUv54tW6CayYzsACX"], ["Quiz 2", "14YDCTcaQes-nZuymiisgVveUaSGq9xKy"], ["Quiz 3", "17l0CPNEWUC-rmmgHTl_DDO9Vj8ukidaf"], ["Quiz 4", "1R_eW6xSQY4qwBDq0EdsYxbMCEP4zoJqc"], ["Quiz 5", "1yoJm6OHJiQ5om8bFKE8HNnpB30VBu4oS"], ["Quiz 6", "1ZKxZKwTZf0Lo7Ds1x94_LegrMrL4MUsn"], ["Midterm", "1IqrmaHmp8YwCtRqpzQqNmnzohves4Yt0"], ["Final", "1QqXaNOjP7QVCZXTpJvz_h2mbdYObM4yO"]],
  MEIE3142: [["Quiz 1", "136WgVxKKXTg2azMmO-uW_K6_Qe2Hpr3n"], ["Quiz 2", "12N_61hgiIg3IQqD2nLaDIFvxTg_-0M-V"], ["Quiz 3", "1WkqVrd5aq-LrwInJeidawK1jzJmeETmF"], ["Quiz 4", "1hMTF_gp8S67JEEVd2X8hpPq6zzbxaCCw"], ["Quiz 5", "1Yr3ROGavtWtStKGBnzh0nkh0BA-q3-_I"], ["Quiz 6", "1Jcci3Dq5XUKsut9vn1cwoAGXhqYfDr4U"], ["Midterm", "1IekrrjDvNWIJEXIzqB21N_-rTq3Z6oDw"], ["Final", "10X8MepAPwTENDcGEsWPlkFvyQvmrWsI3"]],
  MEIE3162: [["Quiz 1", "1sjWH0LjA_eLZvZx6nPti-QyYKm8kl8k_"], ["Quiz 2", "1NppwVPKJpymLeGJqWBoPZTnUVI3OpsOD"], ["Quiz 3", "12PUi-r5pSxS5rrL60kplm8U5rKaqKPnL"], ["Quiz 4", "1aRQPPEADKDaG9SK7JjQ-yx7JSyoEAwcm"], ["Midterm", "11zqG4PB33oHEw5UsSgOz0kNEmnFHKAAR"], ["Bonus Quiz", "13Mf-GIthcsc_z9ngkRXhrz7aESi439Cd"], ["Final", "1J2LmEgsLi93mueg-Tc2KCD3FU3nJAw5p"]],
  MEIE3181: [["Quiz 1", "1fW042V6gaLBdL66KHt1vkMTqspzbMkjc"], ["Quiz 2", "1V0McqMBnB3BXDRTc-oEj_GhHP2nWqm-9"], ["Quiz 3", "19TAQmq3P8PUzJz4TImO5hbnC5chaQlKT"], ["Midterm", "1yr4cogRze-JmBzV-mh-Juw8WgmTo6pr6"], ["Final", "1-FmsK68Id-k_o6FDYSfrE-3LuNkQfmOu"]],
  MEIE3281: [["Quiz 1", "1Dzp6AuaKzFtDlcviQpv4jV8auNJ48AJQ"], ["Quiz 2", "16TolG7ZkOkJlGA5UC2MvAORBpwDQ74-8"], ["Quiz 3", "1qdDgL4-R9ovi3NVmpLAlw1Gc1-LrtF9M"], ["Quiz 4", "1CXiwyJu88xRwdw6QIkkTTbxrOx5kKC28"], ["Midterm", "1dAYv2biZPVabconDGVDywCfD2h2Bs_LF"], ["Final", "125MRZk35wWYbcwxIHZAS3mOtPENslvYX"]],
  MEIE4104: [["Quiz 1", "1-XKD4wMI0cZnxwcchu8_2VFpjfoS1dGa"], ["Quiz 2", "1BaSnlwldAmWyZ1lv_aJq7itEc0TiwhSh"], ["Quiz 3", "1XOmJjIqKSHfGSMsgsHuOp2LBceiAsbva"], ["Quiz 4", "1P2AOQAf93nJFvdwfx3cSkVg5Qm_bth0s"], ["Midterm", "1uPK0befiAAIBufYeqRY_WmEH1FDRsCiP"], ["Final", "120UFsENuPxP4XDXiASTWXlVImjUt7Wes"]],
  MEIE4122: [["Quiz 1", "1CViT2QFuap8aScU6r9yZ6rHEN1nsXXqK"], ["Quiz 2", "1VWA0XV5auMD5xCV_1Tld2hD6TzZYhS15"], ["Quiz 3", "1v5CMGyasaHGAL_PTa6z1bkBbVxL_ffQE"], ["Midterm", "1Tek7AS0MI7E2Y-QfTz66ZsrBXQMkeYws"], ["Final", "1CAWqPE3EIMiWU2gbvmJTdlu8L1x8_Hks"]],
  MEIE4123: [["Quiz 1", "1rMQQSOlOAZYM-92sxtPPD-Z8jZSZ-rwP"], ["Quiz 2", "1TE6pIJxLPEgb_FHvNeSIYRak8Wp9zrDy"], ["Quiz 3", "1SAVvLn44IrM1ODA7czlgEp2323l1Cady"], ["Midterm", "1-4ZUQD9KG17ReSI2Ei7FYIJNHV8IW45b"], ["Final", "1aZWM3jqiKNEcSYea2E0avob883BfCqdh"]],
  MEIE4126: [["Quiz 1", "1RPywZrP_ALqm3_8_NKLavj0EW4guJf5L"], ["Quiz 2", "1OwLYjfpPjZRQykCHRMlXpVe8r5s60gRV"], ["Quiz 3", "1JH9seoUeG056PlDHW6chP1mikWcz59JZ"], ["Midterm", "1pKOrEiZM0FItaor4TP5nHrEtif6Y0kfU"], ["Final", "1NMp5ygyibXWAWeSJJv4HM949edNvObFH"]],
  MEIE4141: [["Quiz 1", "1TWVlgSGOEo7MfPDzk_Q-LtDYS1jbNKGH"], ["Quiz 2", "1VTtub3vdkc_0Q8Vs0P4CD30tdVvLaxh2"], ["Quiz 3", "1jkVtJxBejU64hWsHq4uGauH_xDfyJbgN"], ["Quiz 4", "1Ph4oqqQT0LxjbEjI2n56HvfEycH127mA"], ["Midterm", "1caGmSxzfVs20kuyJJ8PdsU6QwJQzvYKK"], ["Final", "14t_wLpg-GfXc6PzDWeJ_Xow4k-vRbTuu"]],
  MEIE4144: [["Quiz 1", "1aHEmBkfruYhZ5EOawSQbq1WCnWZ_FPb_"], ["Quiz 2", "15bIPZQeA5dbFFmMDG51482oeXKWA8UwK"], ["Quiz 3", "1tP3J4tE-BURvbOMVAYJ4Oc84pOgbey1_"], ["Quiz 4", "1ilAgbkBJLu8w7ZnJyt58T5vfn5OvcAEM"], ["Midterm", "1ofnH8SYlGzo6Pqxo3DLa9W_R_6_hdd8I"], ["Final", "1aHEnlJQaLp8UqPpJb9llzW_El5fihloU"]],
  MEIE4162: [["Quiz 1", "1NIXLEJLw-HmZgmykw_faiztPQjnvvNP8"], ["Quiz 2", "1Vj4E1mfAhuclcdaOTQqiwKb0tcGFSpYj"], ["Quiz 3", "1obeKebb3YhBuLUjXok9oZB3HNL-la6Jd"], ["Midterm", "1pr44Jp2NIxYYEazMZY4O0X098KUMrUWe"]],
  MEIE4163: [["Quiz 1", "1qvfEG4ZQ0KXadJ2U-5Hgk5tYb7ERsGhy"], ["Quiz 2", "1hZJun63GZdo45Kfk3P-PdaVRSp9SNCmV"], ["Quiz 3", "1_IDtXiHRPljeP3eJjE7x4XBpvEnBOIgT"], ["Midterm", "1UbZdZ7-NYRsGA65sctjD_K6oPwjxLhBB"], ["Final", "1SOdL3_IuBwdaxegso-MP5B8_-X6jvprH"]],
  MEIE4183: [["Quiz 1", "1ILKLDexZFVsAUDh_RRSSa2PxMGVevrFR"], ["Quiz 2", "1j-DZqcN6DroKVEekeuLEl4zVj_zHXwNt"], ["Quiz 3", "11kLa27NaSXzCGeisLKmD7Y29Mp1Eid4l"], ["Quiz 4", "1JBGqmdNojBMn60jYcaKwa8V2F2zftN52"], ["Midterm", "1UdwVLFr3INTpTk2D1tT6xdjA3OG23GGm"], ["Final", "1VcHN9WAFZI629uVf-9BtfM4ocnjqVNrn"]],
  MEIE4188: [["Quiz 1", "1s1Lz-P3hDZU_KQQmijqiZqsLO-_WBI_t"], ["Quiz 2", "1OvY4lD8JCX-wGaYWRCNijk6y6WSyp-nq"], ["Quiz 3", "1gEr_lGlIHfD5hCtH9fO6a5R964_3uNqI"], ["Midterm", "1RF87NS5swUirvTSP-A26WE04UrlucD4y"], ["Final", "1TIqgEbR4gXbVRl18J98YGGQqFS0kYUjY"]],
  MEIE4285: [["Quiz 1", "1HJ7Os1m8T7GB9QaJ-vDZ3ge_m3j-lG-f"], ["Quiz 2", "1ZonkRxQTmpV3KEcugSbuvxrdvrnrkeTv"], ["Quiz 3", "1vRiPS9d9TxAQy5cM63FAE4IQXEk8MoKX"], ["Midterm", "1xMFFwUvfp6U4sHiBkf0A-QY-vMKQNDAU"], ["Final", "138iRTdAIY7_XFX4X0YLA6taGKl0qj-V2"]],
  MEIE5145: [["Quiz 1", "12PZdcQlhswoGpQGU4zZ9zv6fP1VSYReT"], ["Quiz 2", "1J0APIXuM7D-IdTBjyZtNB0fg_P0E3UBl"], ["Quiz 3", "1ipfJTSVeAtUuqYhNhhE_meQGEjzH0VWE"], ["Midterm", "1Qr88OEUVhr0xaW3ICVRD4F-u96FI21et"], ["Final", "1-pcZ_rWzeYa4mkQqdxUTKXx3xp18O1JM"]],
  MEIE5149: [["Quiz 1", "1vmiv66TsxoKOB37nSII-wu4X8KfAi-Ft"], ["Quiz 2", "1snmMtRvMb2c7SxmPLLWyd-JpuNDTKt19"], ["Midterm", "1G2hH2swNdUZ2gh0tGj66IX4mjyLqEkYh"]],
  MEIE5162: [["Quiz 1", "1uMVOW24vPARgOTQJwXtt4I4O2LQ6e43M"], ["Quiz 2", "1u4i9oihHvrId3rOGglo8bAND8fKhqgxe"], ["Quiz 3", "1I-AKM_afP7Q48S6VAKYy4a5BlVT0PjNM"], ["Midterm", "1eaOE1N8WldexQlwb-brjHOAtcLOUj1-X"], ["Final", "1hDFUtgPbbqJTIRToHFJKrkRax5-CGdPD"]],
  MEIE5165: [["Quiz 1", "1h-GeXiM0wdGzJpIlH_qgOuvCizQyM0rF"], ["Quiz 2", "15UhBFCRF4-QF6TFKjIKJlr3OliaeHrXN"], ["Quiz 3", "1FPQ1Fgt6uB8v08AfpBIin4nSan5s7QKK"], ["Midterm", "1evkz0i_a4aTIApmhu9_9T-Bhxw2r-Azi"], ["Final", "1HAjaz3UUBeEw4p1WKERXEr0Gi0RPmzoI"]],
  MEIE5169: [["Quiz 1", "1UvIb8wR9yN0yUM5OLkRckDBSrHijdCNT"], ["Quiz 2", "1w2u2qJWzUmrn2yN-FritxRFO8L0duIzz"], ["Quiz 3", "1y2a0Pric-4oKogr9E-_UYB_fqFOrtOou"], ["Quiz 4", "1BtbF1Huellzn7m9XxBQcqShhWBle-rR4"], ["Midterm", "11Hqr3kmfisV7IKApk8X_B3cGbqpthGI0"], ["Final", "1v-BS3ze38QWtmoE4343dM7WSv_EFfJWx"]],
  MEIE5264: [["Quiz 1", "1vk_pXF15hkZF0ACM4qINk7gpFzH9_zZz"], ["Quiz 2", "1yKIcMprpBDyV1dGFLDz9-fdqGWVQoicp"], ["Quiz 3", "14SFE-T-b9WeDoR5U2LaOZkH14JVtIR7P"], ["Midterm", "1Gb5YFgW_KAgh-SZrbLMXgH-sul6-SQ4-"], ["Final", "1Bfh4yEoe76hUN_RhoACtoxedrYvZDz2m"]],
  MEIE5288: [["Quiz 1", "1_gO9f039gLg4obf4F8s4zr9PfJMKzh4A"], ["Quiz 2", "1pzLph2LkIRP9wRe-fj9XrV2k44PLgyse"], ["Quiz 3", "1HsGkmE1n6DLhrTDn5gkZuA__uMs8yBfB"], ["Midterm", "1uUb0c902OMZ2CjI35STnBoWhRIv_zMXR"], ["Final", "1E0Pu3FssSF2hQ-XklNmFUNRgORFwKcR5"]],
  PHYS2107: [["Quizzes", "1GZ2CWRUYyqalaJyD5eTzcLBIntSOo9vQ"], ["Test I", "1ezVyVhdNCNVSlQ-Erv1wcTdkVQePmy5f"], ["Test II", "1g_30qOP1SU19fNV483E11EPg7LHuO-7r"], ["Final", "1P8joJD2_XbyHhH9AAC-cWLL-9mkymwEG"], ["Final Lab", "1XMUdIsezFqP2TzsQZ4QchZjI6A9nlz5g"]],
  PHYS2108: [["Test I", "1al5Aj6ClTuebobMjsNXuNy2-5SLdrEgX"], ["Test II", "1s19ETwxU9-dsbWJ4TeLmCZUWoxob_2dx"], ["Final", "1Jb8QokBK0eyy0yzNqiM9FFN0VEtWyL1k"], ["Final Lab", "1CNgg-t_PYeoIIZVLT-gilH9pCTwqg8WJ"]]
};

export const PAPERS = [
  {
    id: "meie4141-q1-f26-s10",
    course: "MEIE4141", type: "Quiz 1", term: "FALL 26", label: "Section 10",
    minutes: 30,
    drive: "1ayobhHwn9TKSRQrOb7_u8wfAq0czmgHA",
    pages: ["exams/meie4141-quiz1-fall26-s10-paper.jpg"],
    solution: ["exams/meie4141-quiz1-fall26-s10-solution.jpg"],
    boxes: [
      { page: 0, y: 66, label: "Q1 (a)", fields: [
        { id: "a", pre: "F =", unit: "N", answer: 128.8, tol: 0.02 } ] },
      { page: 0, y: 78, label: "Q1 (b)", fields: [
        { id: "b", pre: "F_new =", unit: "N", answer: 76.9, tol: 0.02 } ] }
    ]
  }
];
