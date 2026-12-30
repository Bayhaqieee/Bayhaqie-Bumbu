"use client";
import { useEffect, useMemo, useState } from "react";
import Num from "@/components/Num";
import { products, wa } from "@/lib/data";
import { DRY, dryById } from "@/lib/dry";
import { useLang, type Bi } from "@/lib/i18n";
import { CHECKED, COUNTRIES, DOMESTIC, estimate, rp, SOURCES, usd } from "@/lib/shipping";

const GUESS = 0.5; // kg, dipakai bila berat tidak tercetak di kemasan
interface Place { id: number; label: string }
interface Rate { name: string; service: string; cost: number; etd: string }
const ask = async <T,>(url: string, signal: AbortSignal): Promise<T | null> => { try { const r = await fetch(url, { signal }); return r.ok ? await r.json() : null; } catch { return null; } };
export interface Pick { id: string; qty: number; kg: number }
interface Row extends Pick { n: number }
/* Produk kemasan dan rempah kering. Rempah kering dihitung per kg. */
const ITEMS = [...products.map((p) => ({ id: p.id, name: { id: p.name, en: p.name } as Bi, kg: p.grams ? p.grams / 1000 : 0 })), ...DRY.map((s) => ({ id: s.id, name: s.name, kg: 1 }))];
const item = (id: string) => ITEMS.find((p) => p.id === id)!;
export const known = (id: string) => ITEMS.some((p) => p.id === id);
const kgOf = (id: string) => item(id).kg || GUESS;

export default function Calculator({ start, picks, full = false }: { start?: string; picks?: Pick[]; full?: boolean }) {
  const { tx, lang } = useLang();
  const [scope, setScope] = useState<"id" | "world">("id");
  const [dest, setDest] = useState({ id: "surabaya", world: "MY" });
  const [city, setCity] = useState("");
  const [rows, setRows] = useState<Row[]>(() => (picks?.length ? picks : [{ id: start ?? "asam_kandis", qty: 10, kg: kgOf(start ?? "asam_kandis") }]).map((x, n) => ({ ...x, n })));
  const [cm, setCm] = useState<[number, number, number]>([0, 0, 0]);
  const kg = rows.reduce((s, r) => s + r.qty * r.kg, 0);
  const res = useMemo(() => estimate({ scope, dest: dest[scope], kg, cm }), [scope, dest, kg, cm]);
  const cityOn = scope === "id" && city.trim().length >= 3;
  const [found, setFound] = useState<{ q: string; list: Place[] }>({ q: "", list: [] }), [spot, setSpot] = useState<Place | null>(null);
  const [live, setLive] = useState<{ key: string; rates: Rate[] }>({ key: "", rates: [] });
  // saran kota; bila RajaOngkir tidak aktif jawabannya kosong dan formulir tetap seperti biasa
  useEffect(() => {
    if (!cityOn || spot?.label === city) return;
    const c = new AbortController(), t = setTimeout(async () => { const r = await ask<{ places: Place[] }>(`/api/ongkir/tujuan?q=${encodeURIComponent(city.trim())}`, c.signal); if (r) setFound({ q: city, list: r.places }); }, 450);
    return () => { clearTimeout(t); c.abort(); };
  }, [city, cityOn, spot]);
  const key = res.kg <= 0 ? "" : scope === "world" ? (dest.world ? `negara=${dest.world}&kg=${res.kg}` : "") : spot && spot.label === city ? `tujuan=${spot.id}&kg=${res.kg}` : "";
  useEffect(() => {
    if (!key) return;
    const c = new AbortController(), t = setTimeout(async () => { const r = await ask<{ rates: Rate[] }>(`/api/ongkir/harga?${key}`, c.signal); if (!c.signal.aborted) setLive({ key, rates: r?.rates ?? [] }); }, 600);
    return () => { clearTimeout(t); c.abort(); };
  }, [key]);
  const rates = key && live.key === key ? live.rates : [];
  const edit = (i: number, p: Partial<Row>) => setRows((a) => a.map((r, n) => (n === i ? { ...r, ...p } : r)));
  const guessed = rows.some((r) => !item(r.id).kg);
  const list = scope === "id" ? DOMESTIC : COUNTRIES;
  const other = scope === "world" && !dest.world; // negara yang tidak ada di daftar
  const area = tx(list.find((x) => x.id === dest[scope])?.name ?? { id: "Negara lain", en: "Another country" }), exact = scope === "id" && spot && spot.label === city ? spot.label : "", place = exact || (other && city.trim()) || area;
  // alamat yang dipilih tidak selalu cocok dengan daerah di daftar, jadi perkiraan per daerah tidak dipakai untuknya
  const checking = !!key && live.key !== key, guess = !rates.length && !exact, any = rows.some((r) => r.qty > 0), bare = kg > 0 && rows.some((r) => r.qty > 0 && !r.kg);
  const clear = () => { setCity(""); setSpot(null); };
  const rule = scope === "world" ? COUNTRIES.find((x) => x.id === dest.world)?.rule ?? { id: "Tanyakan aturan kiriman makanan ke bea cukai negara Anda sebelum membayar.", en: "Ask your customs authority about food parcels before you pay." } : undefined;
  const money = (n: number) => rp(n);
  const kgText = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-US", { maximumFractionDigits: 3 });
  const free = ITEMS.filter((p) => !rows.some((r) => r.id === p.id));

  const text = !any ? tx({ id: "Halo Bayhaqie Bumbu, saya mau tanya ongkir.", en: "Hello Bayhaqie Bumbu, I have a question about shipping." }) : [
    tx({ id: "Halo Bayhaqie Bumbu, saya mau tanya harga dan ongkir:", en: "Hello Bayhaqie Bumbu, I’d like a price and shipping quote for:" }),
    ...rows.filter((r) => r.qty > 0).map((r) => dryById(r.id) ? `- ${tx(item(r.id).name)}${r.kg ? `, ${kgText(r.qty * r.kg)} kg` : ""}` : `- ${tx(item(r.id).name)} × ${r.qty}`),
    `${tx({ id: "Tujuan", en: "Destination" })}: ${city.trim() || area}${scope === "world" && !other && city.trim() ? `, ${area}` : ""}`,
    ...(scope === "id" && city.trim() && !exact ? [`${tx({ id: "Daerah untuk perkiraan", en: "Area used for the estimate" })}: ${area}`] : []),
    ...(res.volumetric > kg ? [`${tx({ id: "Berat barang", en: "Goods weight" })}: ${kgText(kg)} kg`, tx({ id: `Kardus: ${cm.join(" × ")} cm, ditagih ${kgText(res.kg)} kg`, en: `Box: ${cm.join(" × ")} cm, billed as ${kgText(res.kg)} kg` })] : kg > 0 ? [`${tx({ id: "Perkiraan berat", en: "Estimated weight" })}: ${kgText(res.kg)} kg${guessed ? tx({ id: " (sebagian berat anggapan)", en: " (some weights assumed)" }) : ""}`] : []),
    ...(rates.length ? rates.slice(0, 3).map((x) => `${x.name} ${x.service}: ${money(x.cost)}`) : !guess ? [] : res.quotes.map((x) => `${tx({ id: "Perkiraan ongkir", en: "Shipping estimate" })} ${tx(x.name)}: ${money(x.cost[0])}${x.cost[1] !== x.cost[0] ? ` - ${money(x.cost[1])}` : ""}`)),
  ].join("\n");

  return (
    <div className="calc">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="seg" role="group" aria-label={tx({ id: "Wilayah kirim", en: "Shipping region" })}>
          <button type="button" aria-pressed={scope === "id"} onClick={() => { setScope("id"); clear(); }}>{tx({ id: "Dalam Indonesia", en: "Within Indonesia" })}</button>
          <button type="button" aria-pressed={scope === "world"} onClick={() => { setScope("world"); clear(); }}>{tx({ id: "Luar negeri", en: "International" })}</button>
        </div>
        <div className="two">
          <label>{scope === "id" ? tx({ id: "Daerah tujuan", en: "Destination area" }) : tx({ id: "Negara tujuan", en: "Destination country" })}
            <select value={dest[scope]} onChange={(e) => { setDest((d) => ({ ...d, [scope]: e.target.value })); if (exact) clear(); }}>
              {list.map((x) => <option key={x.id} value={x.id}>{tx(x.name)}</option>)}
              {scope === "world" && <option value="">{tx({ id: "Negara lain", en: "Another country" })}</option>}
            </select>
          </label>
          <label>{tx({ id: "Kota dan kode pos", en: "City and postcode" })}
            <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={120} autoComplete="off" placeholder={other ? tx({ id: "Kota dan negaranya", en: "City and country" }) : tx({ id: "Boleh dikosongkan", en: "Optional" })} />
          </label>
        </div>
        {cityOn && found.q === city && spot?.label !== city && found.list.length > 0 && <div className="spots" role="group" aria-label={tx({ id: "Pilih alamat", en: "Choose the place" })}>{found.list.map((x) => <button type="button" key={x.id} onClick={() => { setSpot(x); setCity(x.label); }}>{x.label}</button>)}</div>}
        <fieldset>
          <legend>{tx({ id: "Produk", en: "Products" })}</legend>
          <div className="row head" aria-hidden="true"><span>{tx({ id: "Nama", en: "Name" })}</span><span>{tx({ id: "Jumlah", en: "Qty" })}</span><span>{tx({ id: "Kg per pak", en: "Kg each" })}</span><span /></div>
          {rows.map((r, i) => (
            <div className="row" key={r.n}>
              <select aria-label={tx({ id: "Produk", en: "Product" })} value={r.id} onChange={(e) => edit(i, { id: e.target.value, kg: kgOf(e.target.value) })}>
                {[{ id: "Kemasan", en: "Packed" }, { id: "Rempah kering", en: "Dry spices" }].map((g, n) => <optgroup key={g.en} label={tx(g)}>{ITEMS.filter((p) => !!dryById(p.id) === !!n && (p.id === r.id || free.includes(p))).map((p) => <option key={p.id} value={p.id}>{tx(p.name)}</option>)}</optgroup>)}
              </select>
              <label className="mini"><span>{tx({ id: "Jumlah", en: "Quantity" })}</span><Num whole max={9999} value={r.qty} onValue={(qty) => edit(i, { qty })} /></label>
              <label className="mini"><span>{tx({ id: "Kg per pak", en: "Kg each" })}</span><Num max={1000} value={r.kg} onValue={(k) => edit(i, { kg: k })} /></label>
              <button type="button" className="x" disabled={rows.length < 2} onClick={() => setRows((a) => a.filter((_, n) => n !== i))} aria-label={tx({ id: "Hapus produk", en: "Remove product" })}>×</button>
            </div>
          ))}
          {free.length > 0 && <button type="button" className="add" onClick={() => setRows((a) => [...a, { id: free[0].id, qty: 1, kg: kgOf(free[0].id), n: Math.max(...a.map((x) => x.n)) + 1 }])}>{tx({ id: "+ Tambah produk", en: "+ Add product" })}</button>}
          {guessed && <p className="hint">{tx({ id: "Sebagian kemasan tidak mencantumkan berat, jadi kami pakai 0,5 kg. Ubah bila Anda tahu beratnya.", en: "Some packs don’t print a weight, so we assume 0.5 kg. Change it if you know better." })}</p>}
          {bare && <p className="hint">{tx({ id: "Produk yang beratnya kosong belum ikut dihitung.", en: "Products with no weight aren’t counted yet." })}</p>}
        </fieldset>
        {full && (
          <fieldset>
            <legend>{tx({ id: "Ukuran kardus (cm), bila tahu", en: "Box size (cm), if known" })}</legend>
            <div className="three">
              {[{ id: "Panjang", en: "Length" }, { id: "Lebar", en: "Width" }, { id: "Tinggi", en: "Height" }].map((n, i) => (
                <label key={n.en}>{tx(n)}<Num whole max={300} value={cm[i]} onValue={(v) => setCm((c) => c.map((x, k) => (k === i ? v : x)) as [number, number, number])} /></label>
              ))}
            </div>
            <p className="hint">{tx({ id: "Kardus besar tapi ringan dihitung dari ukurannya: panjang × lebar × tinggi ÷ 5000.", en: "Large but light boxes are billed by size: length × width × height ÷ 5000." })}</p>
          </fieldset>
        )}
      </form>
      <div className="slip" aria-live="polite">
        {full && <h2 className="unseen">{tx({ id: "Ongkir", en: "Shipping cost" })}</h2>}
        <p className="slip-to"><span>Jakarta</span><i aria-hidden="true" /><span>{place}</span></p>
        <p className="slip-kg"><b>{kgText(res.kg)} kg</b> {res.volumetric > kg ? tx({ id: "dihitung dari ukuran kardus", en: "billed by box size" }) : tx({ id: "dibulatkan ke atas", en: "rounded up" })}</p>
        {rates.length > 0 && <div className="quote rates"><h3>{tx({ id: "Tarif kurir hari ini", en: "Courier rates today" })}</h3><ul>{rates.map((x) => <li key={x.name + x.service}><span>{x.name} {x.service}{x.etd && <small>{x.etd} {tx({ id: "hari", en: "days" })}</small>}</span><b>{money(x.cost)}</b></li>)}</ul></div>}
        {!rates.length && exact && <p className="ask">{checking ? tx({ id: "Mengecek tarif kurir…", en: "Checking courier rates…" }) : kg > 0 ? tx({ id: "Tarif kurir belum bisa dicek otomatis saat ini. Kirim rinciannya, nanti kami cek ongkirnya.", en: "Courier rates can’t be checked automatically right now. Send us the details and we’ll check the cost." }) : tx({ id: "Isi jumlahnya dulu.", en: "Enter a quantity first." })}</p>}
        {guess && res.quotes.map((x) => (
          <div className="quote" key={x.id}>
            <h3>{tx(x.name)}</h3>
            <p className="cost">{money(x.cost[0])}{x.cost[1] !== x.cost[0] && <> <span>{tx({ id: "sampai", en: "to" })}</span> {money(x.cost[1])}</>}</p>
            {(scope === "world" || lang === "en") && <p className="usd">{tx({ id: "sekitar", en: "about" })} {usd(x.cost[0])}{usd(x.cost[1]) !== usd(x.cost[0]) && ` - ${usd(x.cost[1])}`}</p>}
            <p className="hint">{tx(x.note)}</p>
          </div>
        ))}
        {guess && res.ask && <p className="ask">{tx(res.ask)}</p>}
        {rule && <p className="rule"><b>{tx({ id: "Pajak dan aturan di negara tujuan", en: "Tax and rules at the destination" })}</b> {tx(rule)}</p>}
        <a className="btn wa" href={wa(text)} target="_blank" rel="noopener noreferrer">{tx({ id: "Kirim rincian ini ke WhatsApp", en: "Send these details on WhatsApp" })}</a>
        {guess && <p className="hint">{tx({ id: "Perkiraan, belum termasuk berat kardus. Harga pasti dari admin.", en: "An estimate that excludes the weight of packaging. We confirm the final cost." })} {scope === "world" ? tx({ id: "Memakai data tarif sekitar Juni 2025 dan kurs Rp16.500 per US$, jadi tarif sekarang bisa berbeda.", en: "Uses rates from around June 2025 at Rp16,500 per US$, so today’s rates may differ." }) : tx({ id: `Bukan tarif resmi; angkanya kami baca ${CHECKED.id}.`, en: `Not an official rate; we read the figures on ${CHECKED.en}.` })}</p>}
        {rates.length > 0 && <p className="hint">{tx({ id: "Dari RajaOngkir. Belum termasuk berat kardus; harga pasti dari admin.", en: "From RajaOngkir. Excludes the weight of packaging; we confirm the final cost." })}</p>}
        {full && <details><summary>{tx({ id: "Sumber angka", en: "Where the figures come from" })}</summary><ul>{SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul></details>}
      </div>
    </div>
  );
}
