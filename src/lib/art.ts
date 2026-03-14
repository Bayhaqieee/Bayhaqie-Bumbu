/* Gambar 2D: lambang merek dan rempah. Semua berpusat di 0,0 dan mengembalikan isi SVG. */
const f = (n: number) => n.toFixed(1);
const pol = (r: number, deg: number) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const circ = (x: number, y: number, r: number) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Kunci seperti pada label Asam Jawa Cap Kunci. Panjang kira-kira 290. */
export const KEY_BOW = circ(-98, 0, 47) + [30, 150, 270].map((a) => { const [x, y] = pol(23, a); return circ(-98 + x, y, 11); }).join("");
export const KEY_SHAFT =
  "M-54 -20H-44V20H-54ZM-44 -8H-38V8H-44ZM-38 -15H-30V15H-38ZM-30 -8H132A8 8 0 0 1 132 8H120V56H106V42H97V56H84V34H76V56H66V8H-30Z";
export const KEY_PATH = KEY_BOW + KEY_SHAFT;
export const keyArt = (c: string) => `<path d="${KEY_PATH}" fill="${c}" fill-rule="evenodd"/>`;

const nanas = (c: string, b: string) => {
  let s = "";
  for (let i = -5; i <= 5; i++) for (let j = -7; j <= 7; j++) {
    const x = i * 13 + (j % 2 ? 6.5 : 0), y = 30 + j * 10;
    if ((x / 48) ** 2 + ((y - 30) / 64) ** 2 < 0.92) s += `<path d="M${x} ${y - 8}L${x + 5} ${y}L${x} ${y + 8}L${x - 5} ${y}Z" fill="${b}"/>`;
  }
  const crown = [-62, 62, -42, 42, -22, 22, 0].map((a, i) => `<path transform="translate(0 -28) rotate(${a})" d="M-11 0C-14 -30 -6 -${52 + i * 5} ${a / 6} -${66 + i * 5}C8 -46 13 -26 11 0Z" fill="${c}" stroke="${b}" stroke-width="3"/>`).join("");
  return `${crown}<ellipse cy="30" rx="52" ry="68" fill="${c}"/>${s}`;
};

const udang = (c: string, b: string) => {
  let s = "";
  const n = 8, R = 56;
  for (let i = 0; i < n; i++) {
    const a0 = -118 + i * 27, a1 = a0 + 29, w = 25 - i * 2.1;
    const [x0, y0] = pol(R + w, a0), [x1, y1] = pol(R + w, a1), [xm, ym] = pol(R + w + 8, (a0 + a1) / 2), [x2, y2] = pol(R - w, a1), [x3, y3] = pol(R - w, a0);
    s += `<path d="M${f(x0)} ${f(y0)}Q${f(xm)} ${f(ym)} ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}Z" fill="${c}" stroke="${b}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (i > 0 && i < 7) { const [p, q] = pol(R - w, a0 + 14), [u, v] = pol(R - w - 17, a0 + 26); s += `<path d="M${f(p)} ${f(q)}L${f(u)} ${f(v)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`; }
  }
  const [tx, ty] = pol(R, 101);
  const tail = [150, 185, 220].map((a) => `<path transform="translate(${f(tx)} ${f(ty)}) rotate(${a})" d="M0 0C10 -10 26 -10 34 0C26 10 10 10 0 0Z" fill="${c}" stroke="${b}" stroke-width="2.5"/>`).join("");
  return `${tail}${s}<path d="M-16 -80C-40 -84 -62 -72 -78 -50C-58 -48 -38 -40 -14 -28Z" fill="${c}" stroke="${b}" stroke-width="3.5"/><circle cx="-42" cy="-61" r="5.5" fill="${b}"/><path d="M-70 -56C-104 -66 -112 -20 -92 24M-66 -52C-88 -44 -88 -6 -70 26M-46 -46L-52 -20M-32 -40L-34 -12" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
};

const gadang = (c: string, b: string) => `
<path d="M-96 6H96V70H-96Z" fill="${c}"/>
${[-78, -46, 32, 64].map((x) => `<path d="M${x} 54V34A8 8 0 0 1 ${x + 16} 34V54Z" fill="${b}"/>`).join("")}
<path d="M-13 70V32A13 13 0 0 1 13 32V70Z" fill="${b}"/>
<path d="M-26 70H26L36 96H-36ZM-88 70H-78V96H-88ZM-58 70H-48V96H-58ZM48 70H58V96H48ZM78 70H88V96H78Z" fill="${c}"/>
<path d="M-31 79H31M-34 88H34" stroke="${b}" stroke-width="3"/>
<path d="M-142 -104C-120 -44 -76 -26 0 -26C76 -26 120 -44 142 -104C146 -54 132 -12 110 12H-110C-132 -12 -146 -54 -142 -104Z" fill="${c}" stroke="${b}" stroke-width="5"/>
<path d="M-78 -146C-66 -86 -38 -66 0 -66C38 -66 66 -86 78 -146C84 -92 76 -50 60 -22H-60C-76 -50 -84 -92 -78 -146Z" fill="${c}" stroke="${b}" stroke-width="5"/>
<path d="M0 -58L30 -28H-30Z" fill="${b}"/><path d="M0 -46L14 -32H-14Z" fill="${c}"/>`;

const mangkuk = (c: string, b: string) => `
<g class="uap">${[-34, 0, 34].map((x, i) => `<path d="M${x} -34C${x - 16} -52 ${x + 16} -64 ${x} -${84 + (i % 2) * 14}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join("")}</g>
<path d="M-70 -4C-62 -30 -36 -24 -28 -14C-20 -36 12 -36 18 -14C30 -34 62 -26 70 -4Z" fill="${c}" stroke="${b}" stroke-width="4"/>
<path d="M-92 -4H92C92 46 54 78 0 78C-54 78 -92 46 -92 -4Z" fill="${c}"/><path d="M-78 12H78M-70 26L-56 14L-42 26L-28 14L-14 26L0 14L14 26L28 14L42 26L56 14L70 26" fill="none" stroke="${b}" stroke-width="4"/>
<path d="M-32 78H32V90H-32Z" fill="${c}"/>`;

const pekakRaw = (c: string, b: string) => `${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<g transform="rotate(${a}) scale(${i % 3 ? 1 : 0.9})"><path d="M0 0C-17 -20 -16 -52 0 -74C16 -52 17 -20 0 0Z" fill="${c}" stroke="${b}" stroke-width="4" stroke-linejoin="round"/><ellipse cy="-36" rx="5.5" ry="12" fill="#ffc21a"/></g>`).join("")}<circle r="8" fill="${b}"/>`;

export type EmblemName = "kunci" | "nanas" | "udang" | "gadang" | "mangkuk" | "pekak" | "kandis";
export const emblem = (n: EmblemName, c: string, b: string): string =>
  ({
    kunci: () => keyArt(c),
    nanas: () => nanas(c, b),
    udang: () => `<g transform="translate(-56 0) scale(.8)">${udang(c, b)}</g><g transform="translate(56 0) scale(-.8 .8)">${udang(c, b)}</g>`,
    gadang: () => gadang(c, b),
    mangkuk: () => mangkuk(c, b),
    pekak: () => pekakRaw(c, b),
    kandis: () => [[-46, -22, -20], [40, -34, 28], [0, 26, 4], [-58, 50, 40], [60, 44, -36]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-46 8C-44 -30 -8 -42 20 -32C44 -24 52 2 40 18C34 4 14 -8 -4 -2C-20 4 -30 22 -46 8Z" fill="${c}" stroke="${b}" stroke-width="4"/><path d="M-32 0C-24 -18 -2 -26 24 -16M-22 6C-12 -8 6 -14 28 -6" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/></g>`).join(""),
  })[n]();
