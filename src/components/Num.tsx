"use client";
import { useState, type InputHTMLAttributes } from "react";

const parse = (s: string, max: number, whole?: boolean) => { const n = Math.min(max, Math.max(0, parseFloat(s.replace(",", ".")) || 0)); return whole ? Math.floor(n) : n; };
/** Kolom angka yang menerima koma maupun titik. Teks yang sedang diketik disimpan apa adanya, supaya "0,05" tidak berubah menjadi 5. */
export default function Num({ value, onValue, max, whole, ...rest }: { value: number; onValue: (n: number) => void; max: number; whole?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "max">) {
  const [raw, setRaw] = useState("");
  const shown = raw && parse(raw, Infinity, whole) === value ? raw : value ? String(value) : raw === "" || value ? "" : raw;
  return <input {...rest} type="text" inputMode={whole ? "numeric" : "decimal"} autoComplete="off" value={shown} onChange={(e) => { const s = e.target.value.replace(whole ? /\D/g : /[^\d.,]/g, ""); setRaw(s); onValue(parse(s, max, whole)); }} />;
}
