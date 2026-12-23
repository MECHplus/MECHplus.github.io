/* MECH + — the numerical methods themselves. Every table and answer on the site is computed here. */
export const ea = (n, o) => Math.abs((n - o) / n) * 100;
export const et = (t, a) => Math.abs((t - a) / t) * 100;
export const bisect = (f, a, b, n, fp = false) => { const R = []; let old; for (let i = 1; i <= n; i++) { const fa = f(a), fb = f(b), m = fp ? b - fb * (a - b) / (fa - fb) : (a + b) / 2, fm = f(m); R.push({ i, a, b, fa, fb, m, fm, e: i > 1 ? ea(m, old) : null }); old = m; if (fa * fm < 0) b = m; else a = m; } return R; };
export const falsepos = (f, a, b, n) => bisect(f, a, b, n, true);
export const fixed = (g, x, n) => { const R = []; for (let i = 0; i < n; i++) { const y = g(x); R.push({ i, x, y, e: ea(y, x) }); x = y; } return R; };
export const newton = (f, d, x, n) => { const R = []; for (let i = 0; i < n; i++) { const F = f(x), D = d(x), y = x - F / D; R.push({ i, x, F, D, y, e: ea(y, x) }); x = y; } return R; };
export const secant = (f, a, b, n) => { const R = []; for (let i = 0; i < n; i++) { const A = f(a), B = f(b), y = b - B * (a - b) / (A - B); R.push({ i, a, b, A, B, y, e: ea(y, b) }); a = b; b = y; } return R; };
export const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let k = 0; k < n; k++) { let q = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[q][k])) q = i;[M[k], M[q]] = [M[q], M[k]]; for (let i = k + 1; i < n; i++) { const m = M[i][k] / M[k][k]; for (let j = k; j <= n; j++) M[i][j] -= m * M[k][j]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; };
export const lu = A => { const n = A.length, U = A.map(r => [...r]), L = A.map((_, i) => A.map((_, j) => +(i === j))); for (let k = 0; k < n; k++) for (let i = k + 1; i < n; i++) { const m = U[i][k] / U[k][k]; L[i][k] = m; for (let j = k; j < n; j++) U[i][j] -= m * U[k][j]; U[i][k] = 0; } return { L, U }; };
export const fwd = (L, b) => { const d = []; b.forEach((v, i) => { let s = v; for (let j = 0; j < i; j++) s -= L[i][j] * d[j]; d.push(s / L[i][i]); }); return d; };
export const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
export const gs = (A, b, x, n, w = 1, jac = false) => { const R = [{ i: 0, x: [...x], e: null }]; for (let k = 1; k <= n; k++) { const o = [...x], y = [...x]; for (let i = 0; i < b.length; i++) { let s = b[i]; for (let j = 0; j < b.length; j++) if (j !== i) s -= A[i][j] * (jac ? o : y)[j]; y[i] = w * s / A[i][i] + (1 - w) * o[i]; } x = y; R.push({ i: k, x: [...x], e: x.map((v, i) => ea(v, o[i])) }); } return R; };
export const linreg = (X, Y) => { const n = X.length, S = f => X.reduce((s, x, i) => s + f(x, Y[i]), 0), sx = S(x => x), sy = S((x, y) => y), sxy = S((x, y) => x * y), sxx = S(x => x * x), a1 = (n * sxy - sx * sy) / (n * sxx - sx * sx), a0 = sy / n - a1 * sx / n, St = S((x, y) => (y - sy / n) ** 2), Sr = S((x, y) => (y - a0 - a1 * x) ** 2); return { n, sx, sy, sxy, sxx, a0, a1, St, Sr, r2: (St - Sr) / St, syx: Math.sqrt(Sr / (n - 2)), ym: sy / n, xm: sx / n }; };
export const dd = (X, Y) => { const T = [Y.slice()]; for (let k = 1; k < X.length; k++) T.push(T[k - 1].slice(1).map((v, i) => (v - T[k - 1][i]) / (X[i + k] - X[i]))); return T; };
export const ndd = (X, Y, x) => { const b = dd(X, Y).map(c => c[0]); let s = 0, p = 1; b.forEach((v, i) => { s += v * p; p *= x - X[i]; }); return s; };
export const lag = (X, x) => X.map((xi, i) => X.reduce((p, xj, j) => j === i ? p : p * (x - xj) / (xi - xj), 1));
export const pts = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)]; });
export const trap = (f, a, b, n = 1) => { const P = pts(f, a, b, n); return (b - a) / n / 2 * P.reduce((s, p, i) => s + p[1] * (i && i < n ? 2 : 1), 0); };
export const s13 = (f, a, b, n = 2) => (b - a) / n / 3 * pts(f, a, b, n).reduce((s, p, i) => s + p[1] * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2), 0);
export const s38 = (f, a, b, n = 3) => 3 * (b - a) / n / 8 * pts(f, a, b, n).reduce((s, p, i) => s + p[1] * (i === 0 || i === n ? 1 : i % 3 ? 3 : 2), 0);
export const exact = (f, a, b) => s13(f, a, b, 20000);
export const romb = (f, a, b, k) => { const R = []; for (let i = 0; i < k; i++) { R.push([trap(f, a, b, 2 ** i)]); for (let j = 1; j <= i; j++) R[i].push(R[i][j - 1] + (R[i][j - 1] - R[i - 1][j - 1]) / (4 ** j - 1)); } return R; };
export const cen = (f, x, h) => (f(x + h) - f(x - h)) / 2 / h, fw = (f, x, h) => (f(x + h) - f(x)) / h, bw = (f, x, h) => (f(x) - f(x - h)) / h;
export const rich = (f, x, h, k) => { const R = []; for (let i = 0; i < k; i++) { R.push([cen(f, x, h / 2 ** i)]); for (let j = 1; j <= i; j++) R[i].push((4 ** j * R[i][j - 1] - R[i - 1][j - 1]) / (4 ** j - 1)); } return R; };
export const uneq = (X, Y, x) => { const [a, b, c] = X; return Y[0] * (2 * x - b - c) / (a - b) / (a - c) + Y[1] * (2 * x - a - c) / (b - a) / (b - c) + Y[2] * (2 * x - a - b) / (c - a) / (c - b); };
/* one-step ODE methods on systems: y is an array, f(x,y) → array */
const ax = (y, k, h) => y.map((v, i) => v + h * k[i]);
export const STEP = {
  euler: (f, x, y, h) => ({ k: [f(x, y)], y: ax(y, f(x, y), h) }),
  heun: (f, x, y, h) => { const k1 = f(x, y), p = ax(y, k1, h), k2 = f(x + h, p); return { k: [k1, k2], p, y: y.map((v, i) => v + h * (k1[i] + k2[i]) / 2) }; },
  mid: (f, x, y, h) => { const k1 = f(x, y), p = ax(y, k1, h / 2), k2 = f(x + h / 2, p); return { k: [k1, k2], p, y: ax(y, k2, h) }; },
  ralston: (f, x, y, h) => { const k1 = f(x, y), p = ax(y, k1, 3 * h / 4), k2 = f(x + 3 * h / 4, p); return { k: [k1, k2], p, y: y.map((v, i) => v + h * (k1[i] + 2 * k2[i]) / 3) }; },
  rk4: (f, x, y, h) => { const k1 = f(x, y), k2 = f(x + h / 2, ax(y, k1, h / 2)), k3 = f(x + h / 2, ax(y, k2, h / 2)), k4 = f(x + h, ax(y, k3, h)); return { k: [k1, k2, k3, k4], y: y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6) }; }
};
export const ode = (m, f, x, y, h, n) => { const g = Array.isArray(y) ? f : (x, y) => [f(x, y[0])]; y = Array.isArray(y) ? y : [y]; const R = [{ x, y }]; for (let i = 0; i < n; i++) { const s = STEP[m](g, x, y, h); Object.assign(R[i], s, { y }); x = +(x + h).toFixed(10); y = s.y; R.push({ x, y }); } return R; };
