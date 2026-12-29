"use client";
import Calculator from "@/components/Calculator";
import { useLang } from "@/lib/i18n";
export default function Shipping() {
  const { tx } = useLang();
  return (
    <section className="ship light page-ship"><div className="wrap">
      <h1>{tx({ id: "Cek ongkir dari Jakarta", en: "Shipping from Jakarta" })}</h1>
      <p className="lead">{tx({ id: "Pilih tujuan dan isi jumlahnya. Hasilnya bisa langsung dikirim ke WhatsApp supaya Anda tidak perlu mengetik ulang.", en: "Choose where it’s going and how much you need. Send the result straight to WhatsApp, no retyping." })}</p>
      <Calculator full />
    </div></section>
  );
}
