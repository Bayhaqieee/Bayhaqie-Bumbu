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

export {};
