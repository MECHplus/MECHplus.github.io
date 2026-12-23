/* step builders shared by all chapters */
export const R = String.raw;
export const say = (id, t, h, o = {}) => ({ id, k: "say", t, h, ...o });
export const sim = (id, t, s, h, o = {}) => ({ id, k: "sim", t, sim: s, h, ...o });
export const ex = (id, tag, q, sol, o = {}) => ({ id, k: "ex", tag, q, sol, ...o });
export const mcq = (id, tag, q, o, c, why, x = {}) => ({ id, k: "q", tag, q, o, c, why, ...x });
export const num = (id, tag, q, parts, sol, x = {}) => ({ id, k: "num", tag, q, parts: parts.map(([l, v, u, tol]) => ({ l, v, u, tol })), sol, ...x });
export const sum = (id, items) => ({ id, k: "sum", t: "خلاصة الدرس", items });
