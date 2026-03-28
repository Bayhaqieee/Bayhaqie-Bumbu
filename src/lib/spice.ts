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

export {};
