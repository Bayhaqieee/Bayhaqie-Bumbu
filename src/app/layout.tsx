import type { Metadata, Viewport } from "next";
import { Bevan, Host_Grotesk } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import Shell from "@/components/Shell";
import { OG, SITE } from "@/lib/site";
import { SHOPEE, WA } from "@/lib/data";

const display = Bevan({ weight: "400", subsets: ["latin"], variable: "--f-display" });
const body = Host_Grotesk({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Bayhaqie Bumbu, asam jawa dan bumbu Minang dari Jakarta", template: "%s | Bayhaqie Bumbu" },
  description: "Asam jawa, asam kandis, bumbu rendang dan gulai, serta rempah kering. Cek ongkir ke seluruh Indonesia dan luar negeri, pesan lewat WhatsApp. Indonesian tamarind and Minang spices.",
  alternates: { canonical: "./" },
  openGraph: { ...OG, images: ["/assets/bumbu_salero_padang_2.webp"] },
};
const STORE = { "@context": "https://schema.org", "@type": "Store", name: "Bayhaqie Bumbu", url: SITE, telephone: `+${WA}`, address: { "@type": "PostalAddress", addressLocality: "Jakarta Timur", addressCountry: "ID" }, sameAs: [SHOPEE] };
export const viewport: Viewport = { themeColor: "#100e0d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("bumbu-opened")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.opened="1"}catch(e){document.documentElement.dataset.opened="1"}setTimeout(function(){var d=document.documentElement.dataset;if(!d.playing)d.opened="1"},4000)` }} />
        <noscript><style>{`.bar,.hero-say{visibility:visible!important;opacity:1!important;pointer-events:auto!important}.skip,.lock-hit,.replay{display:none!important}.pack,.roar{height:auto!important}.pack-pin{position:static!important;height:auto!important}.pack-steps{height:auto!important}.pack-steps p{position:static!important;opacity:1!important;transform:none!important}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE) }} />
        <LangProvider><Shell>{children}</Shell></LangProvider>
      </body>
    </html>
  );
}
