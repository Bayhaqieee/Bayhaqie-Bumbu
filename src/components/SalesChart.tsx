"use client";
import { useEffect, useRef, useState } from "react";
import { rp, short } from "@/lib/dash";

export interface Bar { key: string; label: string; full: string; was?: number; hot?: boolean; now: number }
const nice = (m: number) => { const p = 10 ** Math.floor(Math.log10(m || 1)); return ([1, 2, 2.5, 5, 10].find((k) => k * p >= m) ?? 10) * p; };

const FILL = "#e8562f";
/** Satu kolom per waktu; garis kecil krem menandai nilai pembanding. */
export default function SalesChart({ bars, title, wasName }: { bars: Bar[]; title: string; wasName?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800), [at, setAt] = useState(-1);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width))); ro.observe(box.current!); return () => ro.disconnect(); }, []);
  const H = 300, L = 62, B = 28, T = 12, top = nice(Math.max(1, ...bars.map((b) => Math.max(b.now, b.was ?? 0)))), ih = H - B - T, slot = (w - L) / bars.length, bw = Math.min(24, slot * 0.68);
  const y = (v: number) => T + ih - (v / top) * ih, every = Math.ceil(bars.length / Math.max(1, Math.floor((w - L) / 46)));
  const b = bars[at];
  return (
    <div className="chart" ref={box} onPointerLeave={() => setAt(-1)}>
      <svg width={w} height={H} role="group" aria-label={title}>
        {[0, 0.25, 0.5, 0.75, 1].map((k) => <g key={k}><line x1={L} x2={w} y1={y(top * k)} y2={y(top * k)} stroke="#3a3531" /><text x={L - 10} y={y(top * k) + 4} textAnchor="end">{k ? short(top * k) : "0"}</text></g>)}
        {bars.map((x, i) => {
          const cx = L + slot * (i + 0.5); 
          const h = y(0) - y(x.now), r = Math.min(4, h, bw / 2), X = cx - bw / 2, y1 = y(x.now);
          return (
            <g key={x.key} opacity={at < 0 || at === i ? 1 : 0.45} tabIndex={0} role="img" aria-label={`${x.full}: ${rp(x.now)}`} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(-1)}>
              <rect x={L + slot * i} y={T} width={slot} height={ih + B} fill={x.hot ? "#fffbe6" : "transparent"} fillOpacity={x.hot ? 0.07 : 0} pointerEvents="all" />
              {x.now > 0 && <path fill={FILL} d={`M${X} ${y1 + h}V${y1 + r}Q${X} ${y1} ${X + r} ${y1}H${X + bw - r}Q${X + bw} ${y1} ${X + bw} ${y1 + r}V${y1 + h}Z`} />}
              {x.was !== undefined && x.was > 0 && <line x1={cx - bw / 2 - 3} x2={cx + bw / 2 + 3} y1={y(x.was)} y2={y(x.was)} stroke="#1b1816" strokeWidth="6" />}
              {x.was !== undefined && x.was > 0 && <line x1={cx - bw / 2 - 3} x2={cx + bw / 2 + 3} y1={y(x.was)} y2={y(x.was)} stroke="#fffbe6" strokeWidth="2" />}
              {(i % every === 0 || x.hot) && <text x={cx} y={H - 8} textAnchor="middle" className={x.hot ? "hot" : ""}>{x.label}</text>}
            </g>
          );
        })}
      </svg>
      {b && <div className="tip" style={{ left: Math.min(w - 216, Math.max(0, L + slot * (at + 0.5) - 108)) }}><span>{b.full}</span><b>{rp(b.now)}</b>{b.was !== undefined && <p><i style={{ background: "#fffbe6" }} />{rp(b.was)} <span>{wasName}</span></p>}</div>}
      {wasName && <ul className="legend"><li><i style={{ background: FILL }} />Penjualan</li><li><i className="mark" />{wasName}</li></ul>}
      <details><summary>Lihat sebagai tabel</summary><div className="scroll"><table><thead><tr><th>Waktu</th><th>Penjualan</th>{wasName && <th>Pembanding</th>}</tr></thead><tbody>{bars.map((x) => <tr key={x.key}><td>{x.full}</td><td>{rp(x.now)}</td>{wasName && <td>{rp(x.was ?? 0)}</td>}</tr>)}</tbody></table></div></details>
    </div>
  );
}
