/*
 * Gambar vektor 2D untuk 18 rempah kering, seluruhnya dihitung dari kurva: tidak ada foto.
 * Setiap gambar punya pose 0..1 (melengkung, terbelah, mekar, atau menggelinding). Struktur kedua pose sama,
 * jadi rig() cukup menghitung angka di antaranya supaya bentuknya ikut bergerak bersama posternya.
 */
type P = [number, number];
type F = (t: number) => number;
type Body = (u: number, v: number) => P;
type Num = number | F;
const { PI, sin, cos, sqrt, hypot, max, min } = Math;
const f1 = (n: number) => String(Math.round(n * 10) / 10);
const xy = (p: P) => `${f1(p[0])} ${f1(p[1])}`;
const val = (n: Num, t: number) => (typeof n === "number" ? n : n(t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (1 - cos(PI * t)) / 2;
const bump: F = (t) => sin(PI * t);
/** angka acak yang selalu sama untuk n yang sama */
const rnd = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---- garis dan bidang ---- */
const run = (p: P[]) => { let d = ""; for (let i = 1; i < p.length - 1; i++) { const e: P = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; d += `Q${xy(p[i])} ${xy(e)}`; } return d; };
/** bidang di antara dua sisi */
const between = (a: P[], b: P[]) => { const r = [...b].reverse(); return `M${xy(a[0])}${run(a)}L${xy(r[0])}${run(r)}Z`; };
/** bidang tertutup yang halus */
const blob = (p: P[]) => { const n = p.length, m = (i: number): P => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; let d = `M${xy(m(0))}`; for (let i = 1; i <= n; i++) d += `Q${xy(p[i % n])} ${xy(m(i))}`; return d + "Z"; };
/** pita dengan tebal yang berubah di sepanjang garis */
const ribbon = (p: P[], th: Num) => {
  const L: P[] = [], R: P[] = [], n = p.length - 1;
  p.forEach((q, i) => { const a = p[max(0, i - 1)], b = p[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = val(th, i / n) / 2, nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny]); });
  return between(L, R);
};
const oval = (x: number, y: number, a: number, b: number, r = 0) => blob(Array.from({ length: 8 }, (_, i) => { const t = (i * PI) / 4, c = cos((r * PI) / 180), s = sin((r * PI) / 180), k = 1.0824, px = cos(t) * a * k, py = sin(t) * b * k; return [x + px * c - py * s, y + px * s + py * c] as P; }));
const pts = (n: number, f: (t: number) => P) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* ---- badan: tulang (bezier) dan lebar ---- */
const body = (a: P, b: P, c: P, d: P, w: F): Body => (u, v) => {
  const m = 1 - u, X = (i: 0 | 1) => m * m * m * a[i] + 3 * m * m * u * b[i] + 3 * m * u * u * c[i] + u * u * u * d[i], D = (i: 0 | 1) => 3 * m * m * (b[i] - a[i]) + 6 * m * u * (c[i] - b[i]) + 3 * u * u * (d[i] - c[i]);
  const dx = D(0), dy = D(1), l = hypot(dx, dy) || 1, k = w(u) * v; return [X(0) - (dy / l) * k, X(1) + (dx / l) * k];
};
const strip = (b: Body, v0: Num, v1: Num, u0 = 0, u1 = 1, n = 9) => { const s = (v: Num) => pts(n, (t) => { const e = ease(t); return b(mix(u0, u1, e), val(v, e)); }); return between(s(v0), s(v1)); };
const whole = (b: Body) => strip(b, -1, 1, 0, 1, 11);
/** garis membujur dan cincin melintang yang mengikuti bentuk badan */
const along = (b: Body, v: Num, th: number, u0 = 0.08, u1 = 0.92, n = 7) => ribbon(pts(n, (t) => { const u = mix(u0, u1, t); return b(u, val(v, u)); }), (t) => th * (0.12 + bump(t)));
const ring = (b: Body, u: number, th: number, v0 = -1, v1 = 1, bow = 0.03) => ribbon(pts(5, (t) => { const v = mix(v0, v1, t); return b(u + bow * (1 - v * v), v); }), (t) => th * (0.35 + bump(t) * 0.75));
/** badan lonjong yang ujungnya bulat; tajam > .5 membuat ujungnya runcing */
const round = (r: number, sharp = 0.5): F => (u) => r * Math.pow(max(0, 4 * u * (1 - u)), sharp);
const stand = (h: number, w: F, bend = 0): Body => body([0, -h], [bend, -h * 0.35], [bend, h * 0.35], [0, h], w);

/* ---- warna ---- */
interface Ink { b: string; s: string; l: string; k: string }
const ink = (b: string, s: string, l: string, k: string): Ink => ({ b, s, l, k });
const p = (fill: string, ...d: string[]) => `<path fill="${fill}" d="${d.join("")}"/>`;
const g = (x: number, y: number, s: number, r: number, html: string) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${Math.round(s * 1000) / 1000})">${html}</g>`;
type Art = (q: number, i: number) => string;

/* ================= butir ================= */
/** Biji bulat. Guratannya bergeser menurut sinus sehingga tampak menggelinding. */
const ball = (c: Ink, ribs: number, th: number, wave: number, r = 86): Art => (q, i) => {
  const b = stand(r, round(r)), out: string[] = [], step = PI / ribs, light: string[] = [];
  for (let n = 0; n < ribs; n++) {
    const a = -PI / 2 + step * (n + q * 0.98), k = cos(a), wv = (u: number) => sin(a) * 0.97 + (wave ? sin(u * 15 + n * 2.4 + i) * wave * k : 0);
    out.push(along(b, wv, th * (0.3 + k * 0.8), 0.06, 0.94, wave ? 9 : 5));
    if (wave) light.push(along(b, (u) => wv(u) - 0.1 * k, th * 0.55 * k, 0.2, 0.62, 6));
  }
  return g(0, 0, 1, -32 + i * 23, p(c.b, whole(b)) + p(c.s, strip(b, (u) => 0.42 - bump(u) * 0.12, 1))) + g(0, 0, 1, -18 + i * 31, p(c.k, ...out) + (wave ? p(c.l, ...light) : "")) + p(wave ? c.l : "#fffbe6", ribbon(pts(5, (t) => { const a = PI * mix(1.02, 1.42, t); return [cos(a) * r * 0.72, sin(a) * r * 0.72]; }), (t) => 11 * bump(t)));
};
const CORI = ink("#d99a45", "#a9651f", "#ffd48a", "#7c430f");
const cori: Art = (q, i) => { const s = ball(CORI, 7, 8, 0)(q, i); return g(0, 0, 1, -18 + i * 31, p(CORI.k, ribbon([[0, -80], [3, -90], [q * 8 - 4, -101]], (t) => 11 - t * 6), oval(0, -82, 15, 6))) + s; };
const BLK = ink("#3a2a26", "#1d1311", "#8a6a5c", "#120a09"), blk = ball(BLK, 6, 11, 0.2);
const blkCut: Art = (q) => { const r = 86; return p(BLK.k, blob(pts(13, (t) => { const a = t * 2 * PI * (13 / 14), k = r * (1.03 + 0.05 * sin(a * 7)); return [cos(a) * k, sin(a) * k]; }))) + p("#e9c999", oval(0, 0, 70, 70)) + p("#fff0cf", oval(-3, -3, 56, 56)) + p("#c99a61", oval(0, 0, 17 + q * 5, 13 + q * 4, 30), ...[0, 1, 2, 3, 4].map((n) => { const a = n * 1.257 + 0.5; return ribbon([[cos(a) * 24, sin(a) * 24], [cos(a + 0.12) * 38, sin(a + 0.12) * 38], [cos(a) * 52, sin(a) * 52]], (t) => 6 * bump(t)); })); };
const WHT = ink("#f5e3bd", "#cfa974", "#fffaf0", "#b48a55");
const wht: Art = (q, i) => ball(WHT, 3, 3, 0)(q, i) + g(0, 0, 1, -18 + i * 31, p("#8f6536", oval((q - 0.5) * 46, -66, 9, 6)));

/** Biji panjang bergaris: jintan dan adas manis. */
const grain = (c: Ink, w: number, ribs: number[], tail: number): Art => (q, i) => {
  const e = mix(-26, 20, q) * (i % 2 ? -1 : 1), b = body([-84, e * 0.5], [-34, -e], [34, -e], [84, e * 0.5], (u) => w * Math.pow(max(0, 4 * u * (1 - u)), 0.62) * (1.08 - u * 0.2));
  const t0 = b(0, 0), t1 = b(1, 0);
  return p(c.k, ribbon([[t0[0] - tail, t0[1] + e * 0.4], [t0[0] - tail * 0.4, t0[1] + 1], [t0[0] + 8, t0[1]]], (t) => 3 + t * 5), ribbon([[t1[0] - 8, t1[1]], [t1[0] + 7, t1[1] - 5], [t1[0] + 14, t1[1] - 11]], (t) => 6 - t * 3), ribbon([[t1[0] - 8, t1[1]], [t1[0] + 8, t1[1] + 3], [t1[0] + 15, t1[1] + 7]], (t) => 6 - t * 3))
    + p(c.b, whole(b)) + p(c.s, strip(b, 0.38, 1)) + p(c.l, ...ribs.map((v) => along(b, v, w * 0.2, 0.05, 0.95))) + p(c.k, ...ribs.map((v) => along(b, v + 0.2, w * 0.1, 0.08, 0.92)));
};
const cumin = grain(ink("#a8622c", "#74390f", "#eab06a", "#4a2008"), 25, [-0.62, -0.12, 0.42], 20);
const fennel = grain(ink("#a9b552", "#6f7d29", "#eef0a4", "#465213"), 29, [-0.7, -0.3, 0.12, 0.55], 26);
const fenu: Art = (q, i) => {
  const c = ink("#dd9422", "#a8610c", "#ffd57a", "#74400a"), k = 1 + (q - 0.5) * 0.1, m = i % 2 ? -1 : 1;
  const o: P[] = ([[-84, -18], [-62, -58], [-4, -64], [58, -56], [86, -22], [82, 26], [52, 60], [-10, 64], [-66, 52], [-88, 18]] as P[]).map(([x, y]) => [x * k * m, y / k]);
  const s: P[] = ([[84, -26], [82, 26], [52, 60], [-10, 64], [-66, 52], [-84, 24], [-40, 34], [10, 36], [48, 18], [62, -14]] as P[]).map(([x, y]) => [x * k * m, y / k]);
  const gr = pts(6, (t) => [mix(-74, 14, t) * m, mix(-8, 58, t) - bump(t) * mix(34, 16, q)] as P);
  return p(c.b, blob(o)) + p(c.s, blob(s)) + p(c.k, ribbon(gr, (t) => 13 * (0.3 + bump(t)))) + p(c.l, ribbon(pts(5, (t) => [mix(-46, 34, t) * m, -46 - bump(t) * 4] as P), (t) => 11 * bump(t)), ribbon(gr.map(([x, y]) => [x + 9 * m, y - 9] as P), (t) => 5 * bump(t)));
};

/* ================= buah dan bunga ================= */
const chilli: Art = (q, i) => {
  const c = i % 2 ? ink("#c81f14", "#8a0f0f", "#ff8a5a", "#5a0709") : ink("#e23218", "#a31410", "#ff9a68", "#6b0a0b");
  const e = mix(1, -0.55, q), b = body([-62, -22], [-22, -46 * e - 8], [38, -12 + 26 * e], [97, 44 * e], (u) => 38 * Math.pow(max(0, u + 0.03), 0.3) * Math.pow(max(0, 1 - u), 0.72));
  return p("#6f7a24", ribbon([[-100, -52 + q * 12], [-88, -34], [-58, -23]], (t) => 7 + t * 9)) + p(c.b, whole(b)) + p(c.s, strip(b, (u) => 0.3 + sin(u * 11) * 0.08, 1))
    + p(c.k, along(b, (u) => 0.12 + sin(u * 9) * 0.16, 5, 0.14, 0.66), along(b, (u) => 0.56 + sin(u * 8 + 1) * 0.14, 5, 0.3, 0.86)) + p(c.l, along(b, -0.5, 9, 0.08, 0.44, 5), along(b, -0.46, 7, 0.5, 0.78, 5))
    + p("#8c9a30", blob([[-76, -34], [-60, -46], [-44, -44], [-50, -32], [-36, -24], [-50, -16], [-46, -2], [-62, -4], [-76, -14]])) + p("#5b6618", blob([[-70, -20], [-50, -16], [-46, -2], [-62, -4], [-75, -13]]));
};
const cardamom: Art = (q, i) => {
  const c = ink("#a5c04a", "#6d8a26", "#e6f29a", "#466012"), o = i === 9 ? mix(0.2, 0.55, q) : mix(0.02, 0.34, q), b = stand(88, (u) => 46 * Math.pow(max(0, 4 * u * (1 - u)), 0.66) * (1 + (u - 0.5) * 0.16));
  const G: F = (u) => o * bump(u), wide: Body = (u, v) => { const r = b(u, v); return [r[0] + (v < 0 ? -1 : 1) * o * 16 * bump(u), r[1]]; };
  const seeds = [0.24, 0.39, 0.55, 0.71].map((u, n) => { const z = b(u, 0); return [z[0] + (n % 2 ? 4 : -4), z[1]] as P; });
  return p(c.k, ribbon([[0, -80], [-2, -93], [6 - q * 8, -102]], (t) => 13 - t * 6), strip(wide, -0.97, 0.97)) + p("#2b1a10", ...seeds.map(([x, y]) => oval(x, y, 15, 13, 20))) + p("#8b6442", ...seeds.map(([x, y]) => oval(x - 4, y - 5, 5, 3, -20)))
    + p(c.b, strip(wide, -1, (u) => -G(u))) + p("#86a336", strip(wide, G, 1)) + p(c.s, strip(wide, (u) => mix(G(u), 1, 0.52), 1)) + p(c.k, along(wide, (u) => -mix(G(u), 1, 0.4), 4.5), along(wide, (u) => mix(G(u), 1, 0.36), 4.5), along(wide, (u) => mix(G(u), 1, 0.74), 4)) + p(c.l, along(wide, (u) => -mix(G(u), 1, 0.66), 8, 0.12, 0.7), along(wide, (u) => -mix(G(u), 1, 0.12), 4.5, 0.1, 0.9), along(wide, (u) => mix(G(u), 1, 0.12), 4.5, 0.1, 0.9))
    + p(c.k, ribbon([[0, 82], [1, 92], [0, 99]], (t) => 10 - t * 7));
};
const star: Art = (q, i) => {
  const c = ink("#a4471b", "#6e260c", "#e58a48", "#43140a"); let h = "";
  for (let n = 0; n < 8; n++) {
    const L = (n % 2 ? 90 : 98) + (rnd(n + i * 9) - 0.5) * 9 + q * 3, o = mix(0.24, 0.66, q) * (0.85 + rnd(n * 3 + i) * 0.3), b = body([10, 0], [L * 0.4, -4], [L * 0.75, 3], [L, -8], (u) => 25 * Math.pow(max(0, u), 0.55) * Math.pow(max(0, 1 - u), 0.5) * 1.35), z = b(0.56, 0);
    const O: F = (u) => o * bump(max(0, (u - 0.1) / 0.9));
    h += g(0, 0, 1, n * 45 + (rnd(n + 4) - 0.5) * 6, p(c.b, whole(b)) + p(c.s, strip(b, (u) => max(O(u), 0.25), 1)) + p(c.l, strip(b, (u) => -O(u) - 0.2 * bump(u), (u) => O(u) + 0.12 * bump(u), 0.12, 0.99)) + p(c.k, strip(b, (u) => -O(u), O, 0.14, 0.95)) + p("#d9782f", oval(z[0], z[1], 13, mix(4, 9.5, q))) + p("#ffe0ae", oval(z[0] - 4, z[1] - mix(1.5, 3.5, q), 4.5, mix(1, 2.2, q))));
  }
  return h + p(c.k, oval(0, 0, 13, 13)) + p(c.l, oval(-2, -2, 6, 6));
};
const clove: Art = (q) => {
  const c = ink("#8c4520", "#5b2610", "#d58a55", "#351106"), b = body([0, -28], [mix(-6, 7, q), 8], [mix(8, -8, q), 50], [0, 98], (u) => mix(19, 8, u) * (u > 0.9 ? sqrt(max(0, (1 - u) * 10)) : 1)), y = mix(-54, -64, q), sp = mix(0.55, 1.05, q);
  const prong = (m: number, w: number) => { const t = body([m * 5, -24], [m * (14 + 10 * sp), -32], [m * (22 + 16 * sp), -44], [m * (20 + 34 * sp) * w, -78 + 30 * sp * w], (u) => 14 * (1 - u) ** 0.6); return [whole(t), strip(t, m > 0 ? 0.1 : -1, m > 0 ? 1 : -0.1)] as const; };
  const L = prong(-1, 1), R = prong(1, 1), l = prong(-1, 0.42), r = prong(1, 0.42);
  return p(c.s, L[0], R[0]) + p("#d98a4a", oval(0, y, 30, 29)) + p("#a85c28", blob([[12, y - 27], [29, y - 12], [30, y + 12], [14, y + 27], [2, y + 28], [14, y + 8], [16, y - 10]])) + p("#7a3a16", ribbon([[-26, y - 8], [-8, y - 16], [4, y - 4], [0, y + 24]], (t) => 4.5 * bump(t) + 0.8), ribbon([[24, y - 14], [6, y - 14], [-10, y - 2], [-18, y + 18]], (t) => 4.5 * bump(t) + 0.8)) + p("#ffcf96", oval(-11, y - 17, 8, 4, -30))
    + p(c.b, whole(b), l[0], r[0]) + p(c.s, strip(b, 0.25, 1), r[1]) + p(c.l, along(b, -0.5, 6, 0.06, 0.6)) + p(c.k, ring(b, 0.03, 4), ...[0.24, 0.4, 0.57, 0.73].map((u, n) => ring(b, u, 3, n % 2 ? -0.5 : 0, n % 2 ? 0.3 : 0.9)));
};
const longPepper: Art = (q) => {
  const c = ink("#7a3d24", "#4a1e10", "#c98052", "#2d0f08"), e = mix(16, -16, q), b = body([-78, e], [-26, -e], [34, -e], [94, e], (u) => mix(29, 17, u) * Math.pow(max(0, 1 - (2 * u - 1) ** 6), 0.5)), A: string[] = [], B: string[] = [];
  for (let n = 0; n < 12; n++) for (let m = -2; m <= 2; m++) { const u = 0.055 + n * 0.08, a = (m + (n % 2 ? 0.5 : 0)) * 0.52 + (q - 0.5) * 0.3, v = sin(a); if (u > 0.96) continue; const z = b(u, v * 0.86), k = max(0, cos(a)) * (1 - u * 0.3); A.push(oval(z[0], z[1], 6.4, 6 * max(0.35, k))); if (m < 1) B.push(oval(z[0] - 1.8, z[1] - 1.8 * k, 2.6, 2.1 * max(0.3, k))); }
  return p("#a98a4a", ribbon([[-101, e * 1.5 + 5], [-90, e + 4], [-72, e - 1]], (t) => 8 + t * 4)) + p(c.k, whole(b)) + p(c.b, ...A) + p(c.s, strip(b, 0.62, 0.97, 0.04, 0.95)) + p(c.l, ...B);
};
/* pala: utuh dan dibelah */
const nut: Art = (q, i) => {
  const c = ink("#a3683a", "#6e3f1c", "#e3b07a", "#4a2610"), b = stand(88, (u) => 68 * Math.pow(max(0, 4 * u * (1 - u)), 0.5) * (1.05 - u * 0.12)), L: string[] = [], H: string[] = [];
  for (let n = 0; n < 7; n++) { const a = -PI / 2 + (PI / 7) * (n + q * 0.98), k = cos(a), v: F = (u) => sin(a) * 0.96 + sin(u * 10 + n * 1.9) * 0.075 * k; L.push(along(b, v, 7 * (0.3 + k), 0.07, 0.93, 8)); H.push(along(b, (u) => v(u) - 0.09 * k, 6 * k, 0.16, 0.56, 5)); }
  return g(0, 0, 1, i * 20, p(c.b, whole(b)) + p(c.s, strip(b, (u) => 0.46 - bump(u) * 0.1, 1)) + p(c.k, ...L) + p(c.l, ...H, oval(0, -84, 13, 5)));
};
const nutCut: Art = (q) => {
  const b = stand(90, round(70)), f = stand(80, round(60)), V: string[] = [];
  [-0.62, -0.24, 0.2, 0.6].forEach((v, n) => V.push(along(f, (u) => v + sin(u * 9 + n * 2 + q * 1.4) * 0.15, 13, 0.1, 0.9, 9)));
  [[0.2, -0.95, -0.35], [0.36, 0.1, 0.92], [0.52, -0.96, -0.1], [0.66, 0.15, 0.95], [0.78, -0.8, -0.1]].forEach(([u, a, z], n) => V.push(ribbon(pts(5, (t) => f(u + sin(t * 5 + n + q) * 0.035, mix(a, z, t))), (t) => 8 * (0.4 + (a < 0 ? 1 - t : t) * 0.9))));
  return p("#5b3115", whole(b)) + p("#8f562b", strip(b, -1, 0.3)) + p("#f0cd98", whole(f)) + p("#8d4f27", ...V) + p("#fff0cf", along(f, -0.82, 6, 0.24, 0.6, 5));
};
const candle: Art = (q, i) => {
  const c = ink("#f3dcae", "#c9a066", "#fffaf0", "#a87a42"), b = stand(82, (u) => 76 * Math.pow(max(0, u), 0.42) * Math.pow(max(0, 1 - u), 0.36) * 1.72 * 0.96), s = mix(-0.3, 0.22, q), S: F = (u) => s + sin(u * 4) * 0.12;
  return g(0, 0, 1, i * 26, p(c.b, whole(b)) + p(c.s, strip(b, (u) => 0.5 - bump(u) * 0.08, 1)) + p("#e2c085", strip(b, S, (u) => S(u) + 0.26 * bump(u), 0.05, 0.93)) + p(c.k, along(b, S, 8, 0.02, 0.9), along(b, (u) => S(u) + 0.52 * bump(u), 4.5, 0.2, 0.8), along(b, (u) => S(u) - 0.46 * bump(u), 4.5, 0.24, 0.74)) + p(c.l, along(b, -0.72, 14, 0.2, 0.62, 5)) + p(c.k, oval(0, -78, 9, 5)));
};
const candleShell: Art = (q) => {
  const o = blob(pts(15, (t) => { const a = t * 2 * PI * (15 / 16), k = 90 + sin(a * 5) * 4; return [cos(a) * k, sin(a) * k * 0.94]; })), y = mix(8, -6, q);
  return p("#4b2d1c", o) + p("#7b5035", ...[0, 1, 2, 3, 4, 5].map((n) => { const a = PI + n * 0.42; return ribbon([[cos(a) * 84, sin(a) * 78], [cos(a + 0.2) * 83, sin(a + 0.2) * 78], [cos(a + 0.34) * 84, sin(a + 0.34) * 78]], (t) => 6 * bump(t)); })) + p("#24130b", oval(0, 2, 70, 65)) + g(0, y, 0.72, mix(-10, 16, q), candle(q, 0));
};

/* ================= kulit kayu, rimpang, daun ================= */
const quill: Art = (q, i) => {
  const c = i % 2 ? ink("#a85425", "#72300f", "#ea9d5c", "#481a08") : ink("#bf6930", "#833c14", "#f5b271", "#532009"), o = mix(1, 5, q);
  const tube = (m: number) => { const y = m * (17 + o), b = body([-97, y], [-40, y + (i % 2 ? 2 : -2)], [20, y], [74, y], () => 17), r0 = 17, sp = ribbon(pts(16, (t) => { const a = m * (-PI / 2 + t * 4 * PI) + q * 1.3 * m, r = mix(r0 - 2, 2.5, t); return [74 + cos(a) * r * 0.62, y + sin(a) * r]; }), 3.4);
    return p(c.b, between([b(0, -1), b(0.3, -1), b(0.6, -1), b(1, -1)], [b(0, 1), b(0.3, 1), b(0.6, 1), b(1, 1)]), oval(-97, y, 7, 17)) + p(c.s, between([b(0, 0.3), b(0.3, 0.2), b(0.6, 0.3), b(1, 0.25)], [b(0, 1), b(0.3, 1), b(0.6, 1), b(1, 1)]))
      + p(c.l, along(b, -0.55, 6, 0.03, 0.52), along(b, -0.6, 5, 0.6, 0.94)) + p(c.k, along(b, -0.1, 2.6, 0.1, 0.44), along(b, 0.5, 2.6, 0.3, 0.8), along(b, 0.02, 2.4, 0.55, 0.9)) + p(c.k, oval(74, y, 11, 17)) + p(c.l, sp); };
  return tube(-1) + tube(1);
};
/** Ruas rimpang: berbuku, ujungnya bisa dipotong. */
const root = (c: Ink, w: number, e: number, u0: number, cut: [string, string] | null, a: P, z: P, rings = 7, tip = ""): string => {
  const dx = z[0] - a[0], dy = z[1] - a[1], l = hypot(dx, dy), nx = -dy / l, ny = dx / l, at = (t: number, k: number): P => [a[0] + dx * t + nx * e * k, a[1] + dy * t + ny * e * k];
  const b = body(a, at(0.33, 1), at(0.66, 1), z, (u) => w * (1 + sin(u * 13 + u0) * 0.07) * Math.pow(max(0, 1 - (2 * u - 1) ** 6), 0.5)), r = Array.from({ length: rings }, (_, n) => 0.12 + (n * 0.78) / rings + rnd(n + u0) * 0.03), f = b(0.965, 0), ang = (Math.atan2(z[1] - at(0.66, 1)[1], z[0] - at(0.66, 1)[0]) * 180) / PI;
  return p(c.b, whole(b)) + (tip ? p(tip, strip(b, -1, 1, 0.8, 1)) : "") + p(c.s, strip(b, (u) => 0.36 + sin(u * 12) * 0.06, 1)) + p(c.k, ...r.map((u, n) => ring(b, u, w * 0.13, n % 3 === 1 ? -0.5 : -0.98, n % 3 === 2 ? 0.5 : 0.98))) + p(c.l, ...r.slice(0, -1).map((u, n) => along(b, -0.58, w * 0.26, u + 0.035, (r[n + 1] ?? 1) - 0.005, 4)))
    + (cut ? p(c.k, oval(f[0], f[1], w * 0.5, w * 0.98, ang)) + p(cut[0], oval(f[0], f[1], w * 0.42, w * 0.86, ang)) + p(cut[1], oval(f[0], f[1], w * 0.25, w * 0.56, ang)) + p(cut[0], oval(f[0], f[1], w * 0.17, w * 0.42, ang)) : "");
};
const coin = (skin: string, rim: string, flesh: string, core: string): Art => (q, i) => {
  const e = (k: number, j: number) => blob(pts(11, (t) => { const a = t * 2 * PI * (11 / 12); return [cos(a) * k * (1 + (rnd(j * 12 + ((t * 11) | 0)) - 0.5) * 0.08), sin(a) * k * mix(0.96, 0.66, q)]; })), sq = mix(0.96, 0.66, q);
  return g(4, 9, 1, i * 30, p(skin, e(88, i))) + g(0, 0, 1, i * 30, p(rim, e(88, i)) + p(flesh, e(77, i)) + p(core, ribbon(pts(14, (t) => { const a = t * 2 * PI; return [cos(a) * 49, sin(a) * 49 * sq]; }), 4), ...Array.from({ length: 13 }, (_, n) => { const a = n * 2.4, r = 9 * sqrt(n) * 1.15; return oval(cos(a) * r, sin(a) * r * sq, 3.6, 3 * sq); }), ...Array.from({ length: 10 }, (_, n) => { const a = n * 0.628 + 0.2; return ribbon([[cos(a) * 57, sin(a) * 57 * sq], [cos(a + 0.03) * 63, sin(a + 0.03) * 63 * sq], [cos(a) * 70, sin(a) * 70 * sq]], (t) => 4 * bump(t)); })));
};
const TUR = ink("#cf8420", "#935010", "#ffc55c", "#653208"), GIN = ink("#d9ae72", "#a4753c", "#f8dcab", "#7a4f20"), GAL = ink("#d98a68", "#a14c39", "#ffcfae", "#74271f");
const turmeric: Art = (q, i) => root(TUR, 23, mix(-34, 26, q), i, ["#ff8a00", "#ffb52e"], [6, 6], [mix(38, 52, q), -62], 4) + root(TUR, 28, mix(30, -22, q), i + 2, ["#ff8a00", "#ffb52e"], [-94, 18], [92, 16]);
const turSlice = coin("#7d3f08", "#b86f16", "#ff9a12", "#ffc64d");
const ginger: Art = (q) => { const s = mix(-7, 9, q), cut: [string, string] = ["#f7dc8d", "#e8bd55"]; return root(GIN, 25, 8, 1, null, [-44, 4], [-66 - s, -72], 4) + root(GIN, 24, -8, 3, cut, [10, 4], [22 + s, -80], 4) + root(GIN, 25, 6, 5, null, [44, 12], [82 + s, -52], 4) + root(GIN, 22, -6, 2, null, [-6, 16], [-26 + s, 76], 4) + root(GIN, 34, mix(9, -7, q), 4, cut, [-98, 22], [98, 24], 7); };
const ginSlice = coin("#8d6230", "#c4945a", "#fae6a6", "#dcb35a");
const galangal: Art = (q) => { const cut: [string, string] = ["#fff0d2", "#eec79a"]; return root(GAL, 24, mix(-10, 12, q), 2, null, [-22, 2], [-40 + q * 12, -82], 5, "#f0506e") + root(GAL, 34, mix(-12, 12, q), 5, cut, [-98, 24], [92, 14], 8); };
const galSlice = coin("#7d2d24", "#cf7257", "#fff0d2", "#e5b98a");
const leaf: Art = (q, i) => {
  const c = i % 2 ? ink("#86953a", "#5c6b20", "#c9d072", "#38440f") : ink("#9aa63f", "#6d7a26", "#dce07e", "#434f12"), e = mix(-26, 26, q), k = mix(47, 35, q), b = body([-80, 6 + e * 0.3], [-26, -e], [34, -e], [98, e * 0.7], (u) => k * Math.pow(max(0, sin(PI * Math.pow(max(0, u), 0.86))), 0.86)), z = b(0, 0), A: string[] = [], B: string[] = [];
  for (let n = 0; n < 6; n++) { const u = 0.1 + n * 0.125; for (const m of [-1, 1]) { const d = ribbon(pts(4, (t) => b(min(0.985, u + t * 0.13 + t * t * 0.04), m * t * 0.88)), (t) => 3.6 * (1 - t * 0.85)); (m < 0 ? A : B).push(d); } }
  return p(c.k, ribbon([[-102, 20 + e * 0.6], [-92, 11 + e * 0.4], [z[0] + 4, z[1]]], 6)) + p(c.b, whole(b)) + p(c.s, strip(b, 0, 1)) + p(c.l, strip(b, -1, (u) => -1 + 0.2 * bump(u), 0.2, 0.86)) + p("#e6e694", ...A, along(b, 0, 6, 0, 0.99)) + p("#a4af50", ...B);
};

/* ================= susunan ================= */
type Put = [art: Art, x: number, y: number, s: number, r: number, i: number, dx?: number, dy?: number, dr?: number];
/** Butir bergantian pose, sehingga tumpukan tampak hidup dan tidak bergerak serempak. */
const pile = (list: Put[]): Art => (q) => list.map(([a, x, y, s, r, i, dx = 0, dy = 0, dr = 0], n) => g(x + dx * q, y + dy * q, s, r + dr * q, a(n % 2 ? 1 - q : q, i))).join("");
const heap = (a: Art, s: number, extra: Put[] = []): Art => pile([[a, -62, -44, s * 0.9, 20, 1, -5, -9, -12], [a, 62, -46, s * 0.9, 70, 2, 5, -7, 14], [a, 0, -78, s * 0.88, 200, 3, 0, -14, 20], [a, -118, 24, s * 0.94, 140, 4, -7, 0, -16], [a, 118, 24, s * 0.94, 250, 5, 7, 0, 16], [a, 2, -6, s, 0, 6, 0, -8, -10], [a, -60, 52, s, 90, 7, -4, 3, 12], [a, 62, 54, s, 300, 8, 4, 3, -12], ...extra]);
const SET: Record<string, [main: Art, one: Art, two: Art]> = {
  ketumbar: [heap(cori, 0.68), cori, cori],
  "cabai-kering": [pile([[chilli, 14, -72, 1.4, 4, 1, 6, -8, -8], [chilli, -10, 78, 1.4, 14, 1, -6, 8, 8], [chilli, 0, 2, 1.75, -14, 0, 0, 0, 7]]), chilli, chilli],
  kapulaga: [pile([[cardamom, -104, 10, 1.12, -38, 1, -8, 4, -8], [cardamom, 104, 10, 1.12, 38, 2, 8, 4, 8], [cardamom, 0, -4, 1.42, 4, 9, 0, -4, -8]]), cardamom, cardamom],
  "kayu-manis": [pile([[quill, 4, -56, 1.5, 9, 1, 6, -7, 3], [quill, -6, 52, 1.5, 6, 1, -6, 5, -4], [quill, 0, 0, 1.72, -20, 0, 0, -3, 5]]), quill, quill],
  "lada-hitam": [heap(blk, 0.68, [[blkCut, 2, 74, 0.62, 10, 0, 0, 8, 24]]), blk, blkCut],
  "bunga-lawang": [pile([[star, -122, -66, 0.68, 12, 1, -8, -5, 24], [star, 124, 70, 0.72, 0, 2, 8, 5, -24], [star, 0, 0, 1.44, 8, 0, 0, 0, 16]]), star, star],
  cengkih: [pile([[clove, -84, 8, 1.2, -34, 0, -10, 2, -8], [clove, 84, 8, 1.2, 34, 0, 10, 2, 8], [clove, 0, 0, 1.44, 2, 0, 0, -6, -4]]), clove, clove],
  jintan: [pile([[cumin, -88, -56, 1.02, 52, 0, -6, -5, 8], [cumin, 88, -58, 1.02, -50, 1, 6, -5, -8], [cumin, 0, -84, 1.02, -8, 0, 0, -9, 10], [cumin, -100, 28, 1.08, -14, 1, -8, 0, -8], [cumin, 100, 26, 1.08, 16, 0, 8, 0, 8], [cumin, -34, -14, 1.18, 32, 1, -3, -5, -9], [cumin, 44, -2, 1.18, -40, 0, 3, -5, 9], [cumin, 2, 62, 1.24, 4, 1, 0, 5, -6]]), cumin, cumin],
  pala: [pile([[nut, -84, -22, 1.16, -24, 0, -7, -3, -10], [nut, 92, -26, 1.12, 34, 1, 7, -3, 10], [nutCut, 6, 26, 1.3, 78, 0, 0, 4, -12]]), nut, nutCut],
  kunyit: [pile([[turmeric, 0, 14, 1.72, -8, 0, 0, -5, 6], [turSlice, -118, 96, 0.6, 0, 1, -6, 4, 30], [turSlice, 112, 92, 0.5, 0, 2, 6, 4, -30]]), turmeric, turSlice],
  "daun-salam": [pile([[leaf, -58, -34, 1.44, 218, 1, -5, -5, 10], [leaf, 64, -36, 1.44, -38, 1, 5, -5, -10], [leaf, 4, 34, 1.72, -10, 0, 0, 4, 8]]), leaf, leaf],
  kemiri: [pile([[candle, -88, -44, 0.98, -20, 0, -6, -8, -14], [candle, 86, -46, 0.98, 30, 1, 6, -8, 14], [candle, 0, -60, 0.98, 160, 1, 0, -12, 12], [candle, -100, 50, 1, 70, 0, -7, 3, 12], [candle, 104, 50, 1, -60, 1, 7, 3, -12], [candleShell, 2, 38, 1.16, 0, 0, 0, 3, -8]]), candle, candleShell],
  "lada-putih": [heap(wht, 0.68), wht, wht],
  "adas-manis": [pile([[fennel, -92, -34, 1.1, 58, 0, -6, -5, 8], [fennel, 92, -36, 1.1, -56, 1, 6, -5, -8], [fennel, -38, -34, 1.18, 74, 1, -3, -6, -8], [fennel, 40, -34, 1.18, -72, 0, 3, -6, 8], [fennel, 0, 20, 1.36, 90, 0, 0, -7, 6]]), fennel, fennel],
  jahe: [pile([[ginger, 6, -8, 1.7, -6, 0, 0, -5, 5], [ginSlice, -128, 82, 0.62, 0, 1, -6, 5, 30], [ginSlice, 118, 88, 0.52, 0, 2, 6, 4, -30]]), ginger, ginSlice],
  "cabai-jawa": [pile([[longPepper, 0, -66, 1.54, 10, 0, 6, -8, -4], [longPepper, 4, 66, 1.54, 14, 0, -6, 6, 4], [longPepper, 0, 0, 1.78, -16, 0, 0, 0, 6]]), longPepper, longPepper],
  kelabat: [heap(fenu, 0.72), fenu, fenu],
  lengkuas: [pile([[galangal, 0, -14, 1.6, -8, 0, 0, -6, 5], [galSlice, -112, 78, 0.64, 0, 1, -6, 5, 30], [galSlice, 34, 92, 0.56, 0, 2, 4, 5, -30]]), galangal, galSlice],
};
/** n 0 = susunan utama (400 x 300), 1 dan 2 = satu butir (200 x 200), keduanya berpusat di 0,0 */
export const spiceArt = (id: string, n: 0 | 1 | 2, pose: number) => SET[id][n](pose, n === 0 ? 0 : n);
export const spiceBox = (n: 0 | 1 | 2) => (n ? "-112 -112 224 224" : "-200 -160 400 320");

/* ---- penggerak ---- */
const memo = new Map<string, [string, string]>();
const pair = (id: string, n: 0 | 1 | 2) => { const k = id + n; let v = memo.get(k); if (!v) memo.set(k, (v = [spiceArt(id, n, 0), spiceArt(id, n, 1)])); return v; };
const ATTR = / (d|transform)="([^"]*)"/g, NUM = /-?\d+(?:\.\d+)?/g;
/** Pasang gambar di elemen svg; hasilnya fungsi untuk mengatur pose. */
export function rig(el: Element, id: string, n: 0 | 1 | 2) {
  const [a, b] = pair(id, n); el.innerHTML = a;
  const nodes = el.querySelectorAll("[d],[transform]"), B = [...b.matchAll(ATTR)], move: { e: Element; k: string; s: string[]; a: number[]; z: number[] }[] = [];
  [...a.matchAll(ATTR)].forEach((m, i) => { if (m[2] === B[i][2]) return; const z = B[i][2].match(NUM)!.map(Number), q = m[2].match(NUM)!.map(Number); if (z.length === q.length) move.push({ e: nodes[i], k: m[1], s: m[2].split(NUM), a: q, z }); });
  let last = 0;
  return (v: number) => {
    if (Math.abs(v - last) < 0.004) return; last = v;
    for (const m of move) { let o = m.s[0]; for (let i = 0; i < m.a.length; i++) o += Math.round((m.a[i] + (m.z[i] - m.a[i]) * v) * 100) / 100 + m.s[i + 1]; m.e.setAttribute(m.k, o); }
  };
}
