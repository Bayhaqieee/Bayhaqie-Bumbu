import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byId, products } from "@/lib/data";
import { liveProduct } from "@/lib/server/ready";
import { OG } from "@/lib/site";
import View from "@/views/Product";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const revalidate = 3600;
export const generateStaticParams = () => products.map((p) => ({ id: p.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = byId((await params).id);
  return p ? { title: p.name, description: `${p.about.id} ${p.what.en}.`, openGraph: { ...OG, images: [p.images[0]] } } : {};
}
export default async function Page({ params }: P) {
  const p = byId((await params).id);
  if (!p) notFound();
  return <View key={p.id} id={p.id} live={await liveProduct(p.id)} />;
}
