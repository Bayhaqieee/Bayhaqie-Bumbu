"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { products as staticProducts, Product } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import ProductDetailModal from "@/components/ProductDetailModal";
import { ShoppingCart, MessageCircle, Phone, MapPin, Globe, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { t, lang, toggleLanguage } = useLanguage();
  const carouselRef = useRef<HTMLDivElement>(null);
  
  const [shopeeProducts, setShopeeProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch Live Shopee Data
  useEffect(() => {
    async function fetchShopee() {
      try {
        const res = await fetch('/api/shopee');
        const data = await res.json();
        if (data.products && data.products.length > 0) {
          setShopeeProducts(data.products);
        } else {
          // Fallback if API fails
          setShopeeProducts(staticProducts.slice(0, 5));
        }
      } catch (error) {
        console.error("Error loading shopee products", error);
        setShopeeProducts(staticProducts.slice(0, 5));
      } finally {
        setIsLoading(false);
      }
    }
    fetchShopee();
  }, []);

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  // Auto-slide carousel logic
  useEffect(() => {
    const scrollContainer = carouselRef.current;
    if (!scrollContainer) return;

    const scrollAmount = 300; 
    const interval = setInterval(() => {
      if (scrollContainer.scrollLeft + scrollContainer.clientWidth >= scrollContainer.scrollWidth - 10) {
        scrollContainer.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }, 4000); 

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-[#fdfbf7] selection:bg-red-900 selection:text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-900 rounded-tr-xl rounded-bl-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">B</div>
            <span className="text-xl font-serif font-bold text-stone-900 hidden xs:block">Bayhaqie<span className="text-red-800">Bumbu</span></span>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
             {/* Language Toggle */}
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 hover:border-red-800 hover:text-red-900 transition-colors text-sm font-medium text-stone-600"
            >
              <Globe size={16} />
              <span className="uppercase">{lang}</span>
            </button>

            <div className="h-6 w-[1px] bg-stone-200 hidden sm:block"></div>

            <Link 
              href="https://shopee.co.id/duta_5910" 
              target="_blank"
              className="hidden sm:flex items-center gap-2 text-stone-600 hover:text-red-800 transition-colors"
            >
              <ShoppingCart size={20} />
              <span className="font-medium">{t.nav.shopee}</span>
            </Link>
            <Link 
              href="https://wa.me/6285324933864"
              className="bg-red-900 text-white px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 hover:bg-red-800 transition-colors shadow-lg shadow-red-900/20"
            >
              <MessageCircle size={18} />
              {t.nav.whatsapp}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-stone-900 text-white py-20 sm:py-32">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/batik-embossed.png')] mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-red-900 to-black opacity-90"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-red-800/50 border border-red-700/50 text-red-100 text-sm font-medium mb-6 backdrop-blur-sm animate-fade-in-up">
            {t.hero.tag}
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif font-bold tracking-tight mb-6">
            {t.hero.titleStart} <span className="text-yellow-500">{t.hero.titleHighlight}</span> {t.hero.titleEnd}
          </h1>
          <p className="text-lg sm:text-xl text-stone-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            {t.hero.description}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
             <Link href="#products" className="bg-white text-red-900 px-8 py-3 rounded-full font-bold hover:bg-stone-100 transition-colors shadow-lg">
               {t.hero.ctaExplore}
             </Link>
             <Link href="https://wa.me/6285324933864" className="border border-white/30 text-white px-8 py-3 rounded-full font-medium hover:bg-white/10 transition-colors backdrop-blur-sm">
               {t.hero.ctaContact}
             </Link>
          </div>
        </div>
      </div>

      {/* Top Selling Carousel Section (Live from Shopee) */}
      <section id="products" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-serif font-bold text-stone-900">{t.sections.featuredTitle}</h2>
            <p className="text-stone-500 mt-2">{t.sections.featuredDesc}</p>
          </div>
          <div className="h-[2px] flex-1 bg-gradient-to-r from-red-900/20 to-transparent ml-8 hidden sm:block"></div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-red-900" size={40} />
          </div>
        ) : (
          /* Carousel Container */
          <div 
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory no-scrollbar scroll-smooth"
          >
            {shopeeProducts.map((product) => (
              <div key={product.id} className="min-w-[280px] sm:min-w-[320px] snap-start h-full">
                <ProductCard product={product} onOpen={handleOpenProduct} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Grid Section (Catalog) */}
      <section className="py-16 bg-stone-50 border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold text-stone-900 mb-4">{t.sections.catalogTitle}</h2>
            <div className="w-24 h-1 bg-red-900 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {/* Displaying static catalogue data here, or you could also fetch this */}
            {staticProducts.map((product) => (
              <ProductCard key={product.id} product={product} onOpen={handleOpenProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* About */}
          <div>
            <h3 className="text-white font-serif font-bold text-xl mb-4">{t.footer.aboutTitle}</h3>
            <p className="text-sm leading-relaxed mb-6">
              {t.footer.aboutDesc}
            </p>
            {/* Map Embed */}
            <div className="w-full h-40 rounded-lg overflow-hidden border border-stone-700">
               <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126907.08660303657!2d106.864324!3d-6.225013!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3e945e34b9d%3A0x5371bf0fdad786a2!2sEast%20Jakarta%2C%20East%20Jakarta%20City%2C%20Jakarta!5e0!3m2!1sen!2sid!4v1647847291234!5m2!1sen!2sid" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">{t.footer.contactTitle}</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm hover:text-white transition-colors">
                <Phone size={16} className="text-red-500" />
                <a href="https://wa.me/6285324933864">+62 853-2493-3864</a>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <MapPin size={16} className="text-red-500 mt-1" />
                <span>{t.footer.location}</span>
              </li>
            </ul>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">{t.footer.marketTitle}</h3>
            <Link 
              href="https://shopee.co.id/duta_5910" 
              target="_blank"
              className="block w-full text-center bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors shadow-lg shadow-orange-900/20 font-medium"
            >
              {t.footer.marketBtn}
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-stone-800 text-center text-xs">
          <p>© {new Date().getFullYear()} Bayhaqie Bumbu. {t.footer.rights}</p>
        </div>
      </footer>

      {/* Global Product Detail Modal */}
      <ProductDetailModal 
        product={selectedProduct} 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
      />
    </main>
  );
}