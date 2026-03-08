/*
 * Gembok dan kunci, digambar sebagai bidang vektor 2D. Setiap bingkai menghitung ulang garis luarnya,
 * jadi kunci benar-benar berputar pada porosnya tanpa WebGL.
 * Sumbu: x kanan, y bawah, z ke arah penonton. Muka depan gembok menghadap +z.
 */
type V = [number, number, number];
type P = [number, number];
export interface LockState {
  /** Panjang kunci 0..1 saat muncul */ grow: number;
  /** Jarak ujung kunci dari muka gembok; negatif berarti sudah masuk */ gap: number;
  /** Putaran kunci dalam derajat; 0 berarti gigi ke bawah */ spin: number;
  /** Naiknya lengkung gembok 0..1 */ lift: number;
}
const rad = Math.PI / 180, YAW = -38 * rad, PITCH = 24 * rad, ROLL = 7 * rad;
const turn = ([x, y, z]: V): V => {
  const x1 = x * Math.cos(YAW) + z * Math.sin(YAW), z1 = -x * Math.sin(YAW) + z * Math.cos(YAW);
  const y2 = y * Math.cos(PITCH) - z1 * Math.sin(PITCH), z2 = y * Math.sin(PITCH) + z1 * Math.cos(PITCH);
  return [x1 * Math.cos(ROLL) - y2 * Math.sin(ROLL), x1 * Math.sin(ROLL) + y2 * Math.cos(ROLL), z2];
};
const S = 100;
const pr = (v: V): P => { const t = turn(v); return [t[0] * S, t[1] * S]; };
const depth = (v: V) => turn(v)[2];
const d = (p: P[]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const hull = (pts: P[]): P[] => {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q: P[]) => { const h: P[] = []; for (const p of q) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(s), ...half(s.reverse())];
};
const area = (p: P[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** Irisan dua poligon cembung */
const meet = (a: P[], b: P[]): P[] => {
  const c = area(b) < 0 ? [...b].reverse() : b;
  let out = a;
  c.forEach((p, i) => {
    const q = c[(i + 1) % c.length], src = out; out = [];
    src.forEach((m, j) => { const n = src[(j + 1) % src.length], u = cross(p, q, m), v = cross(p, q, n); if (u >= 0) out.push(m); if (u * v < 0) { const t = u / (u - v); out.push([m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t]); } });
  });
  return out;
};
const ring = (n: number, f: (c: number, s: number) => V): V[] => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * 2 * Math.PI), Math.sin((i / n) * 2 * Math.PI)));
const path = (p: string, fill: string, more = "") => (p.length > 4 ? `<path d="${p}" fill="${fill}" ${more}/>` : "");

/* badan gembok */
const W = 1.0, H = 0.92, D = 0.62, R = 0.24;
const face = (at: (a: number, b: number) => V, a: number, b: number, r: number): V[] => {
  const o: V[] = [];
  ([[a - r, b - r, 0], [-a + r, b - r, 90], [-a + r, -b + r, 180], [a - r, -b + r, 270]] as const).forEach(([x, y, s]) => { for (let i = 0; i <= 8; i++) { const t = (s + i * 11.25) * rad; o.push(at(x + r * Math.cos(t), y + r * Math.sin(t))); } });
  return o;
};
const body = (() => {
  const pts: P[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const [cx, cy] = pr([x * (W - R), y * (H - R), z * (D - R)]); for (let i = 0; i < 40; i++) pts.push([cx + R * S * Math.cos(i * 9 * rad), cy + R * S * Math.sin(i * 9 * rad)]); }
  return hull(pts);
})();
const front = face((a, b) => [a, b, D], W - 0.07, H - 0.07, 0.2).map(pr);
const side = face((a, b) => [W, b, a], D - 0.07, H - 0.07, 0.19).map(pr);
const under = face((a, b) => [a, H, b], W - 0.07, D - 0.07, 0.19).map(pr);
const HX = -0.02, HY = -0.1, HR = 0.2;
const holeAt = (z: number): V[] => {
  const o: V[] = []; for (let i = 0; i <= 24; i++) { const t = (62 - i * (304 / 24)) * rad; o.push([HX + HR * Math.cos(t), HY + HR * Math.sin(t), z]); }
  o.push([HX - 0.15, HY + 0.5, z], [HX - 0.1, HY + 0.56, z], [HX + 0.1, HY + 0.56, z], [HX + 0.15, HY + 0.5, z]); return o;
};
const hole = holeAt(D).map(pr), holeIn = holeAt(D - 0.2).map(pr);
/* silinder di dasar gembok: cincin baja, celah gelap, inti, dan lubang anak kunci */
const disc = (r: number, y = H) => d(ring(40, (c, s) => [r * c, y, r * s]).map(pr));
const slot = d(([[-0.13, -0.028], [0.03, -0.028], [0.03, -0.06], [0.13, -0.06], [0.13, 0.03], [-0.13, 0.03]] as P[]).map(([x, z]) => pr([x, H - 0.05, z])));
const seam = d(face((a, b) => [a, H, b], W - 0.2, D - 0.17, 0.13).map(pr));
const PLUG = path(seam, "none", 'stroke="#7d2505" stroke-width="2"') + path(disc(0.33), "#7d2505") + path(disc(0.3), "#dedad8") + path(disc(0.25), "#2b2629") + path(disc(0.2, H - 0.05), "#8b858b") + path(disc(0.17, H - 0.05), "#aaa4a9") + path(slot, "#1b1719");
export const HOLE = pr([HX, HY, D]);

export const DEFS = `
<linearGradient id="lk-f" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#ffd95a"/><stop offset=".55" stop-color="#ffc21a"/><stop offset="1" stop-color="#ff9d1f"/></linearGradient>
<linearGradient id="lk-s" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#ffa01c"/><stop offset="1" stop-color="#e8590c"/></linearGradient>
<linearGradient id="lk-e" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#ffe394"/><stop offset=".5" stop-color="#f5ad05"/><stop offset="1" stop-color="#d1480a"/></linearGradient>
<linearGradient id="lk-u" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#c8500d"/><stop offset="1" stop-color="#9c3208"/></linearGradient>
<clipPath id="lk-b"><path d="${d(body)}"/></clipPath><clipPath id="lk-h"><path d="${d(hole)}"/></clipPath><clipPath id="lk-c"><path d="${d(front)}"/></clipPath>`;

/* lengkung baja: garis tengah yang sama ditebalkan bertingkat, digeser sedikit ke arah cahaya */
const shackle = (lift: number) => {
  const up = lift * 0.62, sw = lift * 24 * rad, leg = 0.5, top = -H - 0.62 - up, c: V[] = [];
  const at = (x: number, y: number): V => { const dx = x - leg; return [leg + dx * Math.cos(sw), y, -dx * Math.sin(sw)]; };
  c.push(at(-leg, -H + 0.3 - up)); for (let i = 0; i <= 28; i++) { const t = Math.PI + (i / 28) * Math.PI; c.push(at(leg * Math.cos(t), top + leg * 1.02 * Math.sin(t))); } c.push(at(leg, -H + 0.5));
  const q = c.map(pr), line = (x: number, y: number) => "M" + q.map((p) => `${(p[0] + x).toFixed(1)} ${(p[1] + y).toFixed(1)}`).join("L");
  const st = (x: number, y: number, w: number, col: string) => `<path d="${line(x, y)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const [ex, ey] = q[0], end = ring(28, (a, b) => { const b0 = at(-leg, -H + 0.3 - up); return [b0[0] + 0.155 * a, b0[1], b0[2] + 0.155 * b]; }).map(pr);
  return st(0, 0, 31, "#454046") + st(-1.5, -1.5, 25, "#7d777e") + st(-3.5, -2.5, 16, "#bcb7bd") + st(-5, -3.5, 6.5, "#f7f5f4") + st(8.5, 4, 3.5, "#8d888d") + path(d(end), "#58525a") + `<ellipse cx="${ex.toFixed(1)}" cy="${(ey + 0.5).toFixed(1)}" rx="0" ry="0"/>`;
};

/* kunci Cap Kunci: kepala bundar tiga lubang, dua cincin, gigi berlekuk */
const LEN = 2.05, BOW = 0.52, SH = 0.105, TH = 0.12;
const key = (k: LockState) => {
  const c = Math.cos(k.spin * rad), s = Math.sin(k.spin * rad), g = Math.max(0.001, k.grow);
  // a: sepanjang kunci dari ujung; u: arah gigi; v: arah tebal
  const at = (a: number, u: number, v: number): V => [HX + (u * -s + v * c) * g, HY + (u * c + v * s) * g, D + k.gap + a * g];
  const cut = Math.max(0, -k.gap / g); // bagian yang sudah masuk tidak digambar
  const near = depth([c, s, 0]) >= 0 ? 1 : -1;
  const tube = (a0: number, a1: number, r: number, cols: [string, string, string]) => {
    const p = Math.max(a0, cut); if (p >= a1) return "";
    const e = (a: number) => ring(28, (x, y) => at(a, r * x, r * y)).map(pr), A = e(p), B = e(a1), sil = hull([...A, ...B]);
    // pita terang dan gelap sejajar poros, posisinya tetap terhadap cahaya
    const [ax, ay] = pr(at(p, 0, 0)), [bx, by] = pr(at(a1, 0, 0)), L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, sg = ny < 0 ? 1 : -1, w = r * S * g;
    const band = (o0: number, o1: number, col: string) => path(d([[ax + nx * sg * w * o0, ay + ny * sg * w * o0], [bx + nx * sg * w * o0, by + ny * sg * w * o0], [bx + nx * sg * w * o1, by + ny * sg * w * o1], [ax + nx * sg * w * o1, ay + ny * sg * w * o1]]), col);
    return path(d(sil), cols[0]) + band(-0.98, -0.3, cols[2]) + band(0.35, 0.72, cols[1]) + path(d(B), cols[0]);
  };
  const bit = () => {
    const raw: P[] = [[0.1, 0], [0.62, 0], [0.62, 0.36], [0.5, 0.36], [0.5, 0.25], [0.41, 0.25], [0.41, 0.36], [0.3, 0.36], [0.3, 0.2], [0.22, 0.2], [0.22, 0.36], [0.1, 0.36]];
    const poly: P[] = []; raw.forEach((m, i) => { const n = raw[(i + 1) % raw.length]; if (m[0] >= cut) poly.push(m); if ((m[0] - cut) * (n[0] - cut) < 0) { const t = (cut - m[0]) / (n[0] - m[0]); poly.push([cut, m[1] + (n[1] - m[1]) * t]); } });
    if (poly.length < 3) return "";
    const t = 0.062, F = poly.map(([a, u]) => pr(at(a, u, near * t))), B = poly.map(([a, u]) => pr(at(a, u, -near * t)));
    return poly.map((_, i) => { const j = (i + 1) % poly.length; return path(d([F[i], F[j], B[j], B[i]]), "#a3200f", 'stroke="#a3200f" stroke-width=".8"'); }).join("") + path(d(F), "#ff5436");
  };
  const bow = () => {
    const m = LEN, circle = (a: number, u: number, r: number, v: number) => ring(48, (x, y) => at(a + r * x, u + r * y, v)).map(pr);
    const F = circle(m, 0, BOW, near * TH), B = circle(m, 0, BOW, -near * TH);
    const inner = circle(m, 0, BOW - 0.055, near * TH);
    const holes = [0, 120, 240].map((h) => { const a = m + 0.255 * Math.cos(h * rad), u = 0.255 * Math.sin(h * rad), f = circle(a, u, 0.135, near * TH), b = circle(a, u, 0.135, -near * TH); return { f, see: meet(f, b) }; });
    const see = holes.map((h) => (h.see.length > 2 ? d(h.see) : "")).join("");
    return path(d(hull([...F, ...B])) + see, "#b3230f", 'fill-rule="evenodd"') + holes.map((h) => path(d(h.f) + (h.see.length > 2 ? d(h.see) : ""), "#7d1508", 'fill-rule="evenodd"')).join("")
      + path(d(F) + holes.map((h) => d(h.f)).join(""), "#ff9c86", 'fill-rule="evenodd"') + path(d(inner) + holes.map((h) => d(h.f)).join(""), "#ff5436", 'fill-rule="evenodd"');
  };
  const cols: [string, string, string] = ["#f0442a", "#ffa08c", "#b3230f"];
  const parts = tube(0, LEN - BOW + 0.06, SH, cols), collar = tube(LEN - BOW - 0.2, LEN - BOW - 0.12, 0.17, cols) + tube(LEN - BOW - 0.06, LEN - BOW + 0.03, 0.2, cols);
  const b = bit();
  return (depth([-s, c, 0]) > 0 ? parts + b : b + parts) + collar + bow();
};

export function drawLock(k: LockState): string {
  const vis = k.grow > 0.01, tip = Math.max(0, k.gap), sh = pr([HX + 0.1 + tip * 0.5, HY + 0.12 + tip * 0.55, D]);
  return shackle(k.lift)
    + path(d(body), "url(#lk-e)") + `<g clip-path="url(#lk-b)">` + path(d(under), "url(#lk-u)") + path(d(side), "url(#lk-s)") + path(d(front), "url(#lk-f)") + "</g>"
    + PLUG
    + path(d(hole), "#a8480a") + `<g clip-path="url(#lk-h)">${path(d(holeIn), "#1c0d08")}</g>`
    + (vis ? `<g clip-path="url(#lk-c)"><ellipse cx="${sh[0].toFixed(1)}" cy="${sh[1].toFixed(1)}" rx="${(30 + tip * 16).toFixed(1)}" ry="${(15 + tip * 8).toFixed(1)}" transform="rotate(35 ${sh[0].toFixed(1)} ${sh[1].toFixed(1)})" fill="#a8480a" opacity="${(0.3 * k.grow * Math.max(0, 1 - tip * 0.9)).toFixed(2)}"/></g>` + key(k) : "");
}
