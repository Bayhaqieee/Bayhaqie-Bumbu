import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/dasbor" }, sitemap: "https://bayhaqie-bumbu.vercel.app/sitemap.xml" }; }
