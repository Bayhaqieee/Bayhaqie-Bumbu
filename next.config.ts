import type { NextConfig } from "next";
const headers = [{ key: "X-Frame-Options", value: "DENY" }, { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }];
const nextConfig: NextConfig = { reactStrictMode: true, poweredByHeader: false, turbopack: { root: __dirname }, headers: async () => [{ source: "/(.*)", headers }] };
export default nextConfig;
