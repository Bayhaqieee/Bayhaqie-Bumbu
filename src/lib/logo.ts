/** Lambang Bayhaqie Bumbu: huruf B dengan dua lubang berbentuk daun. Bidang 0..100. */
const leaf = (x: number, y: number, s: number) => { const p = (a: number, b: number) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`; return `M${p(-18, 9)}C${p(-15, -7)} ${p(2, -14)} ${p(18, -9)}C${p(15, 7)} ${p(-2, 14)} ${p(-18, 9)}Z`; };
export const MARK_B = "M10 13A8 8 0 0 1 18 5H53A22 22 0 0 1 68 43A27 27 0 0 1 60 95H18A8 8 0 0 1 10 87Z";
export const MARK_LEAF = leaf(43, 29, 0.86) + leaf(46, 69, 1.08);
