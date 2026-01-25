"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Product } from "@/lib/data";
import { X, MessageCircle, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const { t } = useLanguage();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Reset image index when modal opens with a new product
  useEffect(() => {
    if (isOpen) {
      setActiveImageIndex(0);
      document.body.style.overflow = "hidden"; // Prevent background scrolling
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-[#fdfbf7] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full hover:bg-red-100 text-stone-600 hover:text-red-900 transition-colors"
        >
          <X size={24} />
        </button>

        {/* Left Side: Image Gallery */}
        <div className="w-full md:w-1/2 bg-stone-100 relative aspect-square md:aspect-auto">
          <div className="absolute inset-0">
             <Image
              src={product.images[activeImageIndex]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          {/* Image Navigation Controls (only if multiple) */}
          {product.images.length > 1 && (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white text-stone-800 shadow-lg transition-transform active:scale-95"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white text-stone-800 shadow-lg transition-transform active:scale-95"
              >
                <ChevronRight size={20} />
              </button>
              
              {/* Dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {product.images.map((_, idx) => (
                  <div 
                    key={idx} 
                    className={`h-2 rounded-full shadow-sm transition-all ${idx === activeImageIndex ? 'w-6 bg-red-600' : 'w-2 bg-white/80'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right Side: Details */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col h-full bg-songket">
          <div className="flex-1">
             <h2 className="text-3xl font-serif font-bold text-stone-900 mb-2">{product.name}</h2>
             <div className="inline-block px-3 py-1 bg-red-100 text-red-900 rounded-lg text-sm font-semibold mb-6">
               {product.price || t.product.priceContact}
             </div>

             <div className="space-y-4">
               <div>
                 <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-2">{t.product.modal.descLabel}</h3>
                 <p className="text-stone-700 leading-relaxed text-lg">
                   {product.description}
                 </p>
               </div>
             </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 space-y-3 pt-6 border-t border-stone-200">
            <a 
              href="https://wa.me/6285324933864"
              target="_blank"
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-900/10"
            >
              <MessageCircle size={20} />
              {t.product.modal.contactOrder}
            </a>
            
            <button 
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-stone-800 text-stone-100 font-semibold rounded-xl hover:bg-stone-900 transition-colors ring-1 ring-stone-700 shadow-lg"
              onClick={() => alert("AI Feature is coming soon! (Fitur AI akan segera hadir)")}
            >
              <Sparkles size={18} className="text-yellow-400" />
              {t.product.modal.askAi}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}