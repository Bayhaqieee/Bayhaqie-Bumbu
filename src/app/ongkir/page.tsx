import type { Metadata } from "next";
import View from "@/views/Shipping";
export const metadata: Metadata = { title: "Cek ongkir", description: "Perkiraan ongkir bumbu dari Jakarta ke seluruh Indonesia dan 22 negara. Shipping estimates from Jakarta." };
export default function Page() { return <View />; }
