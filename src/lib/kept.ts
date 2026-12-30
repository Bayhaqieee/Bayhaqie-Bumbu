"use client";
import { useEffect, useState } from "react";

const mem = new Map<string, unknown>();
/** Seperti useState, tetapi isinya tetap ada saat pengunjung pindah halaman lalu kembali. Hilang bila halaman dimuat ulang. */
export function useKept<T>(key: string, first: T) {
  const [v, set] = useState<T>(() => (mem.has(key) ? (mem.get(key) as T) : first));
  useEffect(() => { mem.set(key, v); }, [key, v]);
  return [v, set] as const;
}
