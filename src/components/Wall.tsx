"use client";
import { DRY, type Dry } from "@/lib/dry";
import { useLang } from "@/lib/i18n";
import Poster from "./Poster";

/** Dinding poster: satu poster bergerak per rempah, diketuk untuk memilih. */
export default function Wall({ list = DRY, picked, onPick }: { list?: Dry[]; picked: string[]; onPick: (id: string) => void }) {
  const { tx } = useLang();
  return (
    <div className="wall">
      {list.map((s) => {
        const on = picked.includes(s.id);
        return (
          <button key={s.id} className="tile" style={{ background: s.bg }} aria-pressed={on} onClick={() => onPick(s.id)}>
            <Poster s={s} />
            <span className="tile-say"><b>{tx(s.name)}</b><span>{tx(s.use)}</span></span>
            <span className="tile-on" aria-hidden="true">{on ? tx({ id: "Dipilih", en: "Selected" }) : tx({ id: "Pilih", en: "Select" })}</span>
          </button>
        );
      })}
    </div>
  );
}
