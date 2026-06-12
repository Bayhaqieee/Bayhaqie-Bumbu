import type { Metadata } from "next";
import View from "@/views/About";
export const metadata: Metadata = { title: "Tentang", description: "Distributor bumbu Minang di Jakarta Timur. A Minang spice distributor in East Jakarta." };
export default function Page() { return <View />; }
