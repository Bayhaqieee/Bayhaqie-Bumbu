"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Product } from "@/lib/data";
import { ShoppingBag } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { t } = useLanguage();

  // Auto-rotate images if multiple exist
  useEffect(() => {
    if (product.images.length <= 1) return;

    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % product.images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [product.images.length]);

  return (
    <div 
      className="group relative bg-white rounded-xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl hover:border-red-900/30 transition-all duration-300 cursor-pointer h-full flex flex-col"
      onClick={() => onOpen(product)}
    >
      {/* Image Container */}
      <div className="aspect-square relative overflow-hidden bg-stone-100">
        {product.images.map((img, idx) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === activeImageIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img}
              alt={`${product.name} - View ${idx + 1}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        ))}
        
        {/* Minang Pattern Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-red-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <button className="w-full py-2 bg-white text-red-900 font-semibold rounded-lg flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-lg">
            <ShoppingBag size={18} />
            {t.product.viewDetails}
          </button>
        </div>
      </div>

      {/* Card Details */}
      <div className="p-4 border-t border-stone-100 flex flex-col flex-1">
        <h3 className="font-serif text-lg font-medium text-stone-800 line-clamp-1 group-hover:text-red-800 transition-colors">
          {product.name}
        </h3>
        <p className="text-stone-500 text-sm mt-1">
          {product.price || t.product.priceContact}
        </p>
        
        {/* Pagination Dots for multiple images */}
        {product.images.length > 1 && (
          <div className="flex gap-1 mt-auto pt-3 justify-center">
            {product.images.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === activeImageIndex ? "w-4 bg-red-800" : "w-1 bg-stone-300"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}