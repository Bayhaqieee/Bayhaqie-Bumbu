"use client";
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type Lang = "id" | "en";
export type Bi = { id: string; en: string };
const KEY = "bumbu-lang";
const listeners = new Set<() => void>();
let now: Lang | undefined; // dipegang di memori juga, supaya tombol bahasa tetap jalan bila penyimpanan diblokir
/** Tautan dengan ?lang=en membuka halaman dalam bahasa Inggris, jadi bisa dibagikan ke pembeli luar negeri. */
const read = (): Lang => {
  if (now) return now;
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "id") { now = asked; try { localStorage.setItem(KEY, now); } catch { /* penyimpanan diblokir */ } return now; }
  try { now = localStorage.getItem(KEY) === "en" ? "en" : "id"; } catch { now = "id"; }
  return now;
};
/** Pengunjung baru dengan peramban berbahasa lain ditawari versi Inggris satu kali. */
const foreign = () => { try { return localStorage.getItem(KEY) === null && !/^(id|ms|jv|su)\b/i.test(navigator.language); } catch { return false; } };
export const useOffer = () => useSyncExternalStore(sub, foreign, () => false);
export const keepIndonesian = () => { try { localStorage.setItem(KEY, "id"); } catch { /* penyimpanan diblokir */ } listeners.forEach((l) => l()); };
const sub = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

const Ctx = createContext<{ lang: Lang; toggle: () => void; tx: (b: Bi) => string }>({ lang: "id", toggle: () => {}, tx: (b) => b.id });

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(sub, read, () => "id" as Lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const toggle = useCallback(() => {
    now = read() === "id" ? "en" : "id";
    // pilihan pengunjung mengalahkan ?lang= di tautan, juga setelah halaman dimuat ulang
    const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(history.state, "", u); }
    try { localStorage.setItem(KEY, now); } catch { /* penyimpanan diblokir */ }
    listeners.forEach((l) => l());
  }, []);
  const tx = useCallback((b: Bi) => b[lang], [lang]);
  return <Ctx.Provider value={{ lang, toggle, tx }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
