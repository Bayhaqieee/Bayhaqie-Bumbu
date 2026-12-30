"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { add, addMonth, counts, gap, metric, metricName, metricOk, OPEN_RETURN, ranges, RATING, repeatBuyers, rp, short, show, stockLeft, sum, topProducts, value, type DashData, type Period } from "@/lib/dash";
import { MARK_B, MARK_LEAF } from "@/lib/logo";
import SalesChart, { type Bar } from "@/components/SalesChart";

export type Mode = "contoh" | "masuk" | "sambung" | "siap" | "rusak";
const NEWS: Record<string, string> = { tersambung: "Shopee tersambung. Sekarang ambil datanya.", kedaluwarsa: "Izinnya kedaluwarsa. Coba sambungkan lagi.", "toko-lain": "Toko yang dipilih berbeda dengan yang diatur di server.", gagal: "Shopee belum tersambung. Coba lagi." };
const num = (n: number) => n.toLocaleString("id-ID");
const Stat = ({ label, text, a, b, none }: { label: string; text: string; a: number; b: number; none?: string }) => { const p = b ? ((a - b) / Math.abs(b)) * 100 : null; return <div className="stat"><span>{label}</span><b>{text}</b><p className={p === null || Math.abs(p) < 0.5 ? "" : p > 0 ? "up" : "down"}>{p === null ? none ?? "Belum ada pembanding" : Math.abs(p) < 0.5 ? "= sama" : `${p > 0 ? "▲ naik" : "▼ turun"} ${num(Math.round(Math.abs(p)))}%`}</p></div>; };
const Panel = ({ id, title, children, className = "" }: { id: string; title: string; children: ReactNode; className?: string }) => <section className={`panel ${className}`} aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
const Share = ({ rows, all }: { rows: [string, number][]; all: number }) => <ul className="state">{rows.map(([k, n]) => <li key={k}><span>{k}</span><b>{num(n)}</b><i style={{ "--w": `${all ? (n / all) * 100 : 0}%` } as React.CSSProperties} /></li>)}</ul>;

export default function Dashboard({ mode, data, today, news, missing = [], late = 0, trial = false }: { mode: Mode; data: DashData | null; today: string; news?: string; missing?: string[]; late?: number; trial?: boolean }) {
  const router = useRouter();
  const [say, setSay] = useState(news ? NEWS[news] ?? "" : ""), [busy, setBusy] = useState(false), [lost, setLost] = useState(false);
  useEffect(() => { if (!say || busy) return; const t = setTimeout(() => setSay(""), 9000); return () => clearTimeout(t); }, [say, busy]);
  const out = async () => { await fetch("/api/dasbor/logout", { method: "POST" }); router.refresh(); };
  const pull = async () => {
    setBusy(true); setSay("Mengambil data dari Shopee…");
    try {
      for (let i = 0; i < 200; i++) {
        const r = await fetch("/api/shopee/sync", { method: "POST" }), j = (await r.json()) as { done?: boolean; upTo?: string; error?: string; lost?: boolean };
        if (!r.ok) { if (j.lost) setLost(true); setSay(j.error ?? "Gagal mengambil data."); return; }
        if (j.done) { setLost(false); setSay("Data sudah yang terbaru."); router.refresh(); return; }
        setSay(`Mengambil riwayat, sudah sampai ${show(j.upTo!.slice(0, 10), { day: "numeric", month: "long", year: "numeric" })}…`);
      }
      setSay("Riwayatnya panjang. Tekan lagi untuk melanjutkan.");
    } catch { setSay("Koneksi terputus. Tekan lagi untuk melanjutkan."); } finally { setBusy(false); }
  };
  return (
    <div className="dash" lang="id">
      <header className="dash-bar">
        <Link href="/" className="logo"><svg viewBox="6 2 84 96" aria-hidden="true"><path d={MARK_B} fill="currentColor" /><path d={MARK_LEAF} className="leaf" /></svg><span>Dasbor usaha</span></Link>
        <div className="acts">{mode === "siap" && <button className="btn" disabled={busy} onClick={pull}>{busy ? "Mengambil…" : "Perbarui data"}</button>}{(mode === "siap" || mode === "sambung" || mode === "rusak") && <button className="btn line" onClick={out}>Keluar</button>}{(mode === "contoh" || mode === "masuk") && <Link href="/" className="btn line">Ke situs toko</Link>}</div>
      </header>
      <main id="isi">
        {mode === "masuk" ? <Login /> : mode === "rusak" ? <div className="login"><h1>Data belum bisa dibuka</h1><p className="lead">Basis datanya tidak menjawab. Muat ulang halaman ini sebentar lagi.</p></div> : data && <div className="wrap"><h1 className="unseen">Dasbor usaha</h1>
          {mode === "contoh" && <p className="sample"><b>Semua angka di sini contoh.</b> Angka asli muncul setelah login dan Shopee diatur di server.</p>}
          {trial && <div className="sample late"><b>Mode uji Shopee.</b> Yang tersambung adalah toko uji, bukan toko asli.</div>}
          {mode === "sambung" && missing.length > 0 && <div className="sample"><b>Pengaturan server belum lengkap, jadi semua angka di sini contoh.</b> Isi dulu: {missing.map((x, i) => <span key={x}>{i > 0 && ", "}<code>{x}</code></span>)}. Setelah itu tombol untuk menyambungkan Shopee muncul di sini.</div>}
          {mode === "sambung" && !missing.length && <div className="sample"><b>Shopee belum tersambung, jadi semua angka di sini contoh.</b> Masuk dengan akun penjual lalu beri izin baca data.<br /><a className="btn" href="/api/shopee/connect">Sambungkan Shopee</a></div>}
          {mode === "siap" && lost && <div className="sample"><b>Izin Shopee sudah habis.</b> Angka di bawah adalah data terakhir yang tersimpan.<br /><a className="btn" href="/api/shopee/connect">Sambungkan Shopee</a></div>}
          {mode === "siap" && !lost && late > 0 && <div className="sample late"><b>⚠ Data ini terakhir diperbarui {late} hari lalu.</b> Pesanan baru mungkin belum terlihat. Tekan Perbarui data; kalau gagal, sambungkan Shopee lagi.</div>}
          {mode === "siap" && !lost && <p className="sample"><b>{data.shop || "Toko Shopee"}</b> {data.syncedAt ? `Diperbarui ${new Date(data.syncedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} WIB.` : "Data belum lengkap. Tekan Perbarui data."}</p>}
          <Board data={data} today={today} tell={setSay} />
        </div>}
      </main>
      <div role="status">{say && <div className="toast">{say}{!busy && <button onClick={() => setSay("")}>Tutup</button>}</div>}</div>
    </div>
  );
}

function Login() {
  const router = useRouter();
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const password = String(new FormData(e.currentTarget).get("password")); setBusy(true); setErr("");
    try { const r = await fetch("/api/dasbor/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }); if (r.ok) router.refresh(); else setErr((await r.json()).error); } catch { setErr("Koneksi terputus. Coba lagi."); }
    setBusy(false);
  };
  return <div className="login"><h1>Masuk</h1><p className="lead">Khusus pemilik toko.</p><form onSubmit={go}><label>Kata sandi<input type="password" name="password" autoComplete="current-password" required maxLength={200} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn" disabled={busy}>Masuk</button></form></div>;
}

function Board({ data, today, tell }: { data: DashData; today: string; tell: (s: string) => void }) {
  const { orders, products, returns, health } = data;
  const [period, setPeriod] = useState<Period>("bulan"), [day, setDay] = useState(today);
  const { now, base, was, wasName } = ranges(period, day, today), { from, to } = now, bt = base?.to, wf = was?.from, wt = was?.to;
  const [cur, like, old] = useMemo(() => [sum(orders, { from, to }), sum(orders, bt ? { from, to: bt } : null), sum(orders, wf && wt ? { from: wf, to: wt } : null)], [orders, from, to, bt, wf, wt]);
  const none = was ? undefined : "Hari ini belum selesai";
  const first = orders[0]?.date ?? today;
  const move = (n: number) => { const d = period === "hari" ? add(day, n) : addMonth(day, period === "bulan" ? n : n * 12), k = period === "bulan" ? 7 : 4; setDay(d > today || (period !== "hari" && d.slice(0, k) === today.slice(0, k)) ? today : d); };
  const name = period === "hari" ? (day === today ? "Hari ini" : show(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })) : period === "bulan" ? show(day, { month: "long", year: "numeric" }) : day.slice(0, 4);

  const bars = useMemo(() => {
    const map = new Map<string, number>(), unit = period === "tahun" ? 7 : 10, at = (k: string) => map.get(k) ?? 0;
    for (const o of orders) if (counts(o)) { const k = o.date.slice(0, unit); map.set(k, at(k) + value(o)); }
    if (period === "tahun") return Array.from({ length: 12 }, (_, i): Bar => { const y = +from.slice(0, 4), m = String(i + 1).padStart(2, "0"), d = `${y}-${m}-01`; return { key: d, label: show(d, { month: "short" }), full: show(d, { month: "long", year: "numeric" }), now: at(`${y}-${m}`), was: at(`${y - 1}-${m}`), future: d > today }; });
    const start = period === "hari" ? add(day, -13) : from, n = period === "hari" ? 14 : gap(from, addMonth(from, 1)), p = period === "bulan" ? addMonth(from, -1) : "";
    return Array.from({ length: n }, (_, i): Bar => { const d = add(start, i); return { key: d, label: String(+d.slice(8)), full: show(d, { weekday: "long", day: "numeric", month: "long" }), now: at(d), was: p && i < gap(p, from) ? at(add(p, i)) : undefined, hot: period === "hari" && d === day, future: d > today }; });
  }, [orders, period, day, from, today]);
  const top = useMemo(() => topProducts(cur.list), [cur]), stock = useMemo(() => stockLeft(products, orders, today), [products, orders, today]), buyers = useMemo(() => repeatBuyers(orders, cur.list, from), [orders, cur, from]);
  const ship = useMemo(() => orders.filter((o) => ["READY_TO_SHIP", "PROCESSED", "RETRY_SHIP"].includes(o.status)).sort((a, b) => (a.shipBy || "9").localeCompare(b.shipBy || "9")), [orders]), dueNow = ship.filter((o) => o.shipBy && o.shipBy <= today).length;
  const low = stock.filter((x) => x.days <= 7), wantCancel = orders.filter((o) => o.status === "IN_CANCEL").length, open = returns.filter((r) => OPEN_RETURN.includes(r.status));
  const back = returns.filter((r) => r.status !== "CANCELLED" && r.date >= from && r.date <= to), backSum = back.reduce((a, r) => a + r.amount, 0);
  const m = cur.money, lines: [string, number][] = [["Harga barang", m.base], ["Voucher dan koin dari toko", -m.voucher], ["Biaya komisi", -m.commission], ["Biaya layanan", -m.service], ["Biaya transaksi dan proses", -m.transaction], ["Komisi afiliasi", -m.affiliate], ["Penyesuaian lain", m.other]];

  const copy = async (text: string, done: string) => { try { await navigator.clipboard.writeText(text); tell(done); } catch { tell("Peramban menolak menyalin. Coba lagi."); } };
  const tag = data.sample ? " (angka contoh)" : "";
  const summary = () => copy([`Ringkasan Shopee ${name}${tag}`, `Penjualan: ${rp(cur.rev)} (${cur.orders} pesanan, ${cur.units} barang)`, `Sudah cair: ${rp(m.received)} dari ${m.settled} pesanan`, `Belum cair: ${m.waitingN} pesanan, nilai barangnya ${rp(m.waiting)} sebelum potongan`, `Terlaris: ${top.slice(0, 3).map((x) => x.name).join(", ") || "-"}`, `Hampir habis: ${low.map((x) => x.name).join(", ") || "tidak ada"}`].join("\n"), "Ringkasan disalin.");
  const csv = () => { const q = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; }; return copy(["Nomor pesanan\tTanggal\tStatus\tProduk\tJumlah\tHarga\tTotal barang", ...cur.list.flatMap((o) => o.items.map((i) => [o.sn, o.date, o.status, i.model ? `${i.name} (${i.model})` : i.name, i.qty, i.price, i.qty * i.price].map(q).join("\t")))].join("\n"), `${cur.orders} pesanan disalin. Tempel di Excel atau Google Sheets.`); };

  return (
    <>
      <div className="dash-top">
        <div className="chips" role="group" aria-label="Rentang waktu">{(["hari", "bulan", "tahun"] as const).map((p) => <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>{{ hari: "Harian", bulan: "Bulanan", tahun: "Tahunan" }[p]}</button>)}</div>
        <div className="step"><button onClick={() => move(-1)} disabled={from <= first} aria-label="Sebelumnya">←</button><b aria-live="polite">{name}</b><button onClick={() => move(1)} disabled={to >= today} aria-label="Berikutnya">→</button></div>
        <div className="acts"><button className="btn line" onClick={summary}>Salin ringkasan</button><button className="btn line" onClick={csv}>Salin untuk Excel</button></div>
      </div>
      <Panel id="todo-h" title="Yang perlu diurus" className="todo"><ul>
        <li><b>{ship.length ? `${num(ship.length)} pesanan perlu dikirim.` : "Tidak ada pesanan yang perlu dikirim."}</b> {ship.length > 0 && (dueNow ? `${num(dueNow)} jatuh tempo hari ini atau sudah lewat.` : "Belum ada yang jatuh tempo hari ini.")}</li>
        {low.length > 0 && <li><b>{num(low.length)} produk habis dalam 7 hari.</b> {low.slice(0, 5).map((x) => x.name).join(", ")}{low.length > 5 && `, dan ${low.length - 5} lagi`}.</li>}
        {wantCancel > 0 && <li><b>{num(wantCancel)} pembeli minta batal.</b> Jawab di Shopee Seller Centre.</li>}
        {open.length > 0 && <li><b>{num(open.length)} pengembalian belum selesai.</b> Nilainya {rp(open.reduce((a, r) => a + r.amount, 0))}.</li>}
      </ul>{ship.length > 0 && <details><summary>Lihat daftar kirim</summary><ul className="send">{ship.slice(0, 20).map((o) => <li key={o.sn}><b>{o.sn}</b><span>{o.items.map((i) => `${i.qty} × ${i.name}${i.model ? ` (${i.model})` : ""}`).join(", ")}</span><span>{o.shipBy ? (o.shipBy < today ? "⚠ lewat " : o.shipBy === today ? "⚠ hari ini, " : "paling lambat ") + show(o.shipBy, { day: "numeric", month: "short" }) : "tanpa batas kirim"}{o.carrier && `, ${o.carrier}`}</span></li>)}</ul>{ship.length > 20 && <p>Dan {num(ship.length - 20)} pesanan lagi di Shopee Seller Centre.</p>}</details>}</Panel>
      <div className="stats"><Stat label="Penjualan" text={short(cur.rev)} a={like.rev} b={old.rev} none={none} /><Stat label="Pesanan" text={num(cur.orders)} a={like.orders} b={old.orders} none={none} /><Stat label="Barang terjual" text={num(cur.units)} a={like.units} b={old.units} none={none} /><Stat label="Rata-rata per pesanan" text={short(cur.avg)} a={like.avg} b={old.avg} none={none} /></div>
      <p className="versus">{was && `Dibandingkan dengan ${wasName}${bt !== to ? ", dihitung sampai kemarin" : ""}. `}Pesanan batal dan belum dibayar tidak dihitung.</p>
      <Panel id="ch-h" title={period === "hari" ? (day === today ? "Penjualan 14 hari terakhir" : `Penjualan 14 hari sampai ${show(day, { day: "numeric", month: "long" })}`) : period === "bulan" ? "Penjualan per hari" : "Penjualan per bulan"}><SalesChart bars={bars} title="Grafik penjualan Shopee" wasName={period === "bulan" ? "tanggal sama bulan lalu" : period === "tahun" ? "bulan sama tahun lalu" : undefined} /></Panel>
      <div className="cols">
        <Panel id="mo-h" title="Uang yang diterima"><dl className="money">{lines.filter(([, n], i) => i === 0 || Math.round(n)).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{rp(b)}</dd></div>)}<div className="sum"><dt>Diterima dari Shopee</dt><dd>{rp(m.received)}</dd></div></dl><small>Dari {num(m.settled)} pesanan yang dibuat pada {name.toLowerCase() === "hari ini" ? "hari ini" : name} dan sudah cair. {m.waitingN > 0 && `${num(m.waitingN)} pesanan belum cair, nilai barangnya ${rp(m.waiting)} sebelum potongan.`}</small></Panel>
        <Panel id="st-h" title="Status pesanan">{cur.made ? <Share rows={cur.status} all={cur.made} /> : <p>Belum ada pesanan pada {name.toLowerCase()}.</p>}</Panel>
      </div>
      <Panel id="to-h" title="Produk terlaris">{top.length ? <div className="scroll"><table className="stack"><thead><tr><th>Produk</th><th>Terjual</th><th>Penjualan</th><th>Bagian</th></tr></thead><tbody>{top.slice(0, 8).map((x) => <tr key={x.id}><td>{x.name}{x.models.size > 1 && <small>{[...x.models].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k}: ${num(n)}`).join(", ")}</small>}</td><td data-l="Terjual">{num(x.qty)}</td><td data-l="Penjualan">{rp(x.rev)}</td><td data-l="Bagian">{cur.rev ? Math.round((x.rev / cur.rev) * 100) : 0}%</td></tr>)}</tbody></table></div> : <p>Belum ada penjualan pada {name.toLowerCase()}.</p>}</Panel>
      <Panel id="pr-h" title="Stok dan penilaian produk">{stock.length ? <div className="scroll"><table className="stack"><thead><tr><th>Produk</th><th>Harga</th><th>Stok</th><th>Perkiraan habis</th><th>Dilihat</th><th>Nilai</th></tr></thead><tbody>{stock.slice(0, 15).map((x) => <tr key={x.id}><td>{x.name}</td><td data-l="Harga">{rp(x.price)}</td><td data-l="Stok">{num(x.stock)}</td><td data-l="Perkiraan habis" className={x.days <= 7 ? "bad" : ""}>{x.days === 0 ? "⚠ habis" : x.days <= 7 ? `⚠ ${x.days} hari` : x.days === Infinity ? "tidak terjual 30 hari" : x.days > 365 ? "lebih dari setahun" : `${num(x.days)} hari`}{x.days <= 14 && x.need > 0 && <small>tambah {num(x.need)} untuk 30 hari</small>}</td><td data-l="Dilihat">{num(x.views)}</td><td data-l="Nilai">{x.reviews ? `${x.rating.toLocaleString("id-ID", { maximumFractionDigits: 1 })} (${num(x.reviews)})` : "-"}</td></tr>)}</tbody></table></div> : <p>Belum ada data produk.</p>}<small>Perkiraan habis dihitung dari penjualan 30 hari terakhir.{stock.length > 15 && ` Menampilkan 15 dari ${stock.length} produk yang paling cepat habis.`}</small></Panel>
      <div className="cols">
        <Panel id="bu-h" title="Pembeli"><p className="reach"><b>{buyers.count ? Math.round((buyers.back / buyers.count) * 100) : 0}%</b> dari {num(buyers.count)} pembeli pernah membeli sebelumnya</p>{cur.pay.length > 0 && <><h3 className="sub">Cara bayar</h3><Share rows={cur.pay.slice(0, 4)} all={cur.orders} /></>}{cur.carrier.length > 0 && <><h3 className="sub">Jasa kirim</h3><Share rows={cur.carrier.slice(0, 4)} all={cur.orders} /></>}</Panel>
        <Panel id="ca-h" title="Batal dan dikembalikan"><p className="reach"><b>{cur.made ? Math.round((cur.cancelled / cur.made) * 100) : 0}%</b> pesanan batal ({num(cur.cancelled)} dari {num(cur.made)})</p>{cur.why.length > 0 && <Share rows={cur.why.slice(0, 4)} all={cur.cancelled} />}<p style={{ marginTop: 18 }}>{back.length ? `${num(back.length)} pengembalian, nilainya ${rp(backSum)}.` : "Tidak ada pengembalian."}</p></Panel>
      </div>
      {health && health.rating > 0 && <Panel id="he-h" title="Kesehatan toko"><p className="reach"><b>{RATING[health.rating] ?? "-"}</b> penilaian Shopee saat ini</p><ul className="rows">{health.metrics.map((x) => { const ok = metricOk(x); return <li key={x.name}><span>{metricName(x.name)}{x.target !== undefined && <small>Target {x.sign} {metric(x.target, x.unit)}</small>}</span><b className={ok === false ? "bad" : ""}>{ok === false && "⚠ "}{metric(x.value, x.unit)}</b></li>; })}</ul></Panel>}
    </>
  );
}
