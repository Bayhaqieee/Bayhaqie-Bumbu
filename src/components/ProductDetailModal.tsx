"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Product } from "@/lib/data";
import { X, MessageCircle, Sparkles, ChevronLeft, ChevronRight, Tag, ShoppingCart } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const { t } = useLanguage();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setActiveImageIndex(0);
      document.body.style.overflow = "hidden";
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
      {/* Backdrop with blur */}
      <div 
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Card */}
      <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-white/90 backdrop-blur rounded-full hover:bg-stone-100 text-stone-500 hover:text-red-600 transition-all shadow-sm border border-stone-200"
        >
          <X size={20} />
        </button>

        {/* Left: Image Gallery */}
        <div className="w-full md:w-1/2 bg-stone-50 relative aspect-square md:aspect-auto border-r border-stone-100">
          <div className="absolute inset-0">
             <Image
              src={product.images[activeImageIndex]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>

          {/* Controls */}
          {product.images.length > 1 && (
            <>
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                <button 
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  className="pointer-events-auto bg-white/90 p-2 rounded-full hover:scale-105 text-stone-800 shadow-md transition-all backdrop-blur-sm"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  className="pointer-events-auto bg-white/90 p-2 rounded-full hover:scale-105 text-stone-800 shadow-md transition-all backdrop-blur-sm"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
              
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 p-1.5 bg-black/20 backdrop-blur-md rounded-full">
                {product.images.map((_, idx) => (
                  <div 
                    key={idx} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeImageIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right: Content */}
        <div className="w-full md:w-1/2 flex flex-col h-full bg-white relative">
          <div className="p-8 md:p-10 overflow-y-auto flex-1 no-scrollbar">
             <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                   <h2 className="text-3xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
                    {product.name}
                   </h2>
                   <div className="mt-3 flex flex-wrap items-center gap-2">
                     <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-lg font-bold tracking-wide border border-red-100">
                        <Tag size={14} />
                        {product.price || t.product.priceContact}
                     </span>
                     {product.originalPrice && (
                       <span className="text-stone-400 line-through text-sm">{product.originalPrice}</span>
                     )}
                     {product.discount && (
                       <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-md">
                         {product.discount} OFF
                       </span>
                     )}
                   </div>
                </div>
             </div>

             <div className="space-y-6">
               <div className="prose prose-stone">
                 <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">
                    {t.product.modal.descLabel}
                 </h3>
                 <p className="text-stone-600 leading-relaxed text-base font-normal">
                   {product.description}
                 </p>
               </div>
             </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 md:p-8 bg-stone-50/50 border-t border-stone-100 space-y-3">
            {product.shopeeLink ? (
              <a 
                href={product.shopeeLink}
                target="_blank"
                className="flex items-center justify-center gap-2 w-full py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 active:scale-[0.98]"
              >
                <ShoppingCart size={20} />
                {t.product.modal.buyShopee}
              </a>
            ) : (
              <a 
                href="https://wa.me/6285324933864"
                target="_blank"
                className="flex items-center justify-center gap-2 w-full py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 active:scale-[0.98]"
              >
                <MessageCircle size={20} />
                {t.product.modal.contactOrder}
              </a>
            )}
            
            <button 
              className="group flex items-center justify-center gap-2 w-full py-4 bg-white text-stone-700 font-bold rounded-xl hover:bg-stone-50 transition-all border border-stone-200 hover:border-stone-300 shadow-sm hover:shadow active:scale-[0.98]"
              onClick={() => alert("AI Feature is coming soon! (Fitur AI akan segera hadir)")}
            >
              <Sparkles size={18} className="text-purple-500 group-hover:scale-110 transition-transform" />
              <span className="bg-gradient-to-r from-stone-800 to-stone-600 bg-clip-text text-transparent group-hover:from-black group-hover:to-stone-800">
                {t.product.modal.askAi}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}