import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { products as staticProducts } from "@/lib/data";

// Your Client's Shop URL
const SHOP_URL = "https://shopee.co.id/duta_5910";

export async function GET() {
  try {
    // 1. Define robust headers to mimic a real browser
    const headers = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
      "Cache-Control": "no-cache",
      "Referer": "https://shopee.co.id/",
    };

    // 2. Fetch the Page Source (HTML)
    const response = await fetch(SHOP_URL, { headers, next: { revalidate: 3600 } });

    // 3. Handle Soft Fail: If blocked (403), return static data immediately
    if (!response.ok) {
      console.warn(`Shopee Blocked Request (${response.status}). Falling back to static data.`);
      return NextResponse.json({ products: staticProducts });
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const scrapedProducts: any[] = [];

    // 4. Parse: Look for JSON-LD (Schema.org) data often embedded in Shopee pages
    // Shopee often puts product data in a script tag with type "application/ld+json"
    $('script[type="application/ld+json"]').each((_, element) => {
      try {
        const json = JSON.parse($(element).html() || "{}");
        
        // Check if this JSON block contains Product data
        if (json["@type"] === "Product" || (json["@type"] === "Offer" && json.itemOffered)) {
           // Mapping logic would go here if schema exists on the main shop page
           // Note: Shopee Shop pages often don't contain individual product schemas in the initial HTML
        }
      } catch (e) {
        // Ignore parse errors
      }
    });

    // 5. Fallback if scraping yielded no results (common with CSR pages)
    if (scrapedProducts.length === 0) {
      // If we couldn't scrape (because content is loaded via JS), use static data
      return NextResponse.json({ products: staticProducts });
    }

    return NextResponse.json({ products: scrapedProducts });

  } catch (error) {
    console.error("Scraping failed:", error);
    // CRITICAL: Return static data on error so the UI never crashes
    return NextResponse.json({ products: staticProducts });
  }
}