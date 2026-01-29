"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Product } from "@/lib/data";
import { ShoppingBag, Eye } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { t } = useLanguage();

  useEffect(() => {
    if (product.images.length <= 1) return;
    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % product.images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [product.images.length]);

  return (
    <div 
      className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-stone-100 shadow-sm hover:shadow-xl hover:border-red-100 transition-all duration-300 cursor-pointer relative"
      onClick={() => onOpen(product)}
    >
      {/* Discount Badge */}
      {product.discount && (
        <div className="absolute top-3 right-3 z-20 bg-yellow-400 text-red-900 text-xs font-bold px-2 py-1 rounded-md shadow-md animate-pulse">
          {product.discount} OFF
        </div>
      )}

      {/* Image Area */}
      <div className="aspect-square relative overflow-hidden bg-stone-100">
        {product.images.map((img, idx) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === activeImageIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        ))}
        
        {/* Overlay Button */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-end justify-center p-4">
          <div className="translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 w-full">
            <button className="w-full py-2.5 bg-white/90 backdrop-blur text-stone-900 font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 hover:bg-white">
              <Eye size={16} className="text-red-700" />
              {t.product.viewDetails}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-lg font-bold text-stone-900 line-clamp-2 group-hover:text-red-800 transition-colors h-14">
          {product.name}
        </h3>
        
        <div className="mt-auto">
          {/* Price Section */}
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-xs text-stone-400 line-through">
                {product.originalPrice}
              </span>
            )}
            <div className="flex items-center justify-between">
              <span className="text-red-700 font-bold text-lg">
                {product.price || t.product.priceContact}
              </span>
              {product.sold && product.sold > 0 && (
                <span className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                  {product.sold} {t.product.sold}
                </span>
              )}
            </div>
          </div>

          {/* Indicators */}
          {product.images.length > 1 && (
            <div className="flex gap-1 mt-3 justify-start">
              {product.images.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    idx === activeImageIndex ? "w-6 bg-red-800" : "w-1.5 bg-stone-200"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}