import type { Metadata } from "next";
import View from "@/views/Products";
export const metadata: Metadata = { title: "Produk", description: "Sebelas asam, bumbu racikan, dan rempah utuh khas Minang. Tamarind, rendang and gulai spices." };
export default function Page() { return <View />; }
