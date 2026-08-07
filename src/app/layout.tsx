import type { Metadata, Viewport } from "next";
import { Bevan, Host_Grotesk } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import Shell from "@/components/Shell";

const display = Bevan({ weight: "400", subsets: ["latin"], variable: "--f-display" });
const body = Host_Grotesk({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  metadataBase: new URL("https://bayhaqie-bumbu.vercel.app"),
  title: { default: "Bayhaqie Bumbu, asam jawa dan bumbu Minang dari Jakarta", template: "%s | Bayhaqie Bumbu" },
  description: "Asam jawa, asam kandis, bumbu rendang dan gulai, serta rempah kering. Cek ongkir ke seluruh Indonesia dan luar negeri, pesan lewat WhatsApp. Indonesian tamarind and Minang spices.",
  openGraph: { type: "website", locale: "id_ID", alternateLocale: "en_US", siteName: "Bayhaqie Bumbu", images: ["/assets/bumbu_salero_padang_2.webp"] },
};
export const viewport: Viewport = { themeColor: "#100e0d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("bumbu-opened")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.opened="1"}catch(e){document.documentElement.dataset.opened="1"}` }} />
        <noscript><style>{`.bar,.hero-say{visibility:visible!important}`}</style></noscript>
        <LangProvider><Shell>{children}</Shell></LangProvider>
      </body>
    </html>
  );
}
