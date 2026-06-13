import type { Metadata } from "next";
import View from "@/views/Contact";
export const metadata: Metadata = { title: "Kontak", description: "Tanya produk, harga, dan ongkir lewat WhatsApp. Ask us on WhatsApp." };
export default function Page() { return <View />; }
