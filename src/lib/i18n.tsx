"use client";
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type Lang = "id" | "en";
export type Bi = { id: string; en: string };
const KEY = "bumbu-lang";
const listeners = new Set<() => void>();
const read = (): Lang => { try { return localStorage.getItem(KEY) === "en" ? "en" : "id"; } catch { return "id"; } };
const sub = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

const Ctx = createContext<{ lang: Lang; toggle: () => void; tx: (b: Bi) => string }>({ lang: "id", toggle: () => {}, tx: (b) => b.id });

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(sub, read, () => "id" as Lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const toggle = useCallback(() => {
    try { localStorage.setItem(KEY, read() === "id" ? "en" : "id"); } catch { /* penyimpanan diblokir */ }
    listeners.forEach((l) => l());
  }, []);
  const tx = useCallback((b: Bi) => b[lang], [lang]);
  return <Ctx.Provider value={{ lang, toggle, tx }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
