import type { Metadata } from "next";
import View from "@/views/Recipes";
export const metadata: Metadata = { title: "Resep", description: "Resep rendang dan gulai dari belakang kemasannya. Rendang and gulai recipes from the pack." };
export default function Page() { return <View />; }
