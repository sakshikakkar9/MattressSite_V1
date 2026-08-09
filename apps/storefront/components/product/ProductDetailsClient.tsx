"use client";

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Star, Shield, RotateCcw, Truck, Sparkles, Check, ShoppingCart, MessageSquare } from 'lucide-react';

interface SizeOption {
  size: string;
  price: number;
}

interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
  user?: {
    name: string;
  } | null;
}

interface ProductDetailsClientProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    firmnessLevel: string;
    material: string;
    sizeOptions: SizeOption[];
    basePrice: number;
    discountPrice: number | null;
    stock: number;
    warrantyYears: number;
    trialNights: number;
    images: ProductImage[];
    category?: {
      name: string;
      slug: string;
    } | null;
    reviews?: Review[];
  };
}

export default function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const { addToCart } = useStore();

  const sortedImages = product.images && product.images.length > 0
    ? [...product.images].sort((a, b) => a.sortOrder - b.sortOrder)
    : [{ id: 'placeholder', url: 'https://placehold.co/600x450?text=Premium+Mattress', altText: product.name, sortOrder: 0 }];

  const [activeImage, setActiveImage] = useState(sortedImages[0].url);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizeOptions && product.sizeOptions.length > 0
      ? product.sizeOptions[0].size
      : 'Standard'
  );

  const activeSizeOption = product.sizeOptions && product.sizeOptions.length > 0
    ? product.sizeOptions.find(opt => opt.size === selectedSize) || product.sizeOptions[0]
    : { size: 'Standard', price: Number(product.basePrice) };

  const currentPrice = Number(activeSizeOption.price);

  const hasDiscount = product.discountPrice !== null;
  const originalPrice = hasDiscount
    ? Math.round(currentPrice * (Number(product.basePrice) / Number(product.discountPrice)))
    : currentPrice;

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: currentPrice,
      size: selectedSize,
      quantity: 1,
      image: sortedImages[0].url
    });
  };

  const reviewsList = product.reviews || [];
  const averageRating = reviewsList.length > 0
    ? (reviewsList.reduce((sum, r) => sum + r.rating, 0) / reviewsList.length).toFixed(1)
    : '5.0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <div className="text-xs font-semibold text-gray-400 mb-8 flex gap-2 items-center">
        <a href="/" className="hover:text-brand-accent transition-colors">Home</a>
        <span>/</span>
        {product.category && (
          <>
            <a href={`/category/${product.category.slug}`} className="hover:text-brand-accent transition-colors">
              {product.category.name}
            </a>
            <span>/</span>
          </>
        )}
        <span className="text-brand-dark truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] bg-white border border-brand-sand/50 rounded-2xl flex items-center justify-center p-8 relative shadow-sm overflow-hidden">
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition-all duration-300"
            />
            {hasDiscount && (
              <span className="absolute top-6 left-6 bg-red-600 text-white font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                Sale Offer
              </span>
            )}
            <span className="absolute top-6 right-6 bg-brand-accent/5 border border-brand-accent/10 text-brand-accent font-bold text-xs px-3.5 py-1.5 rounded-full">
              ✨ 100-Night Risk-Free Trial
            </span>
          </div>

          {sortedImages.length > 1 && (
            <div className="flex gap-4 overflow-x-auto py-2">
              {sortedImages.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(img.url)}
                  className={`h-20 w-24 flex-shrink-0 border-2 rounded-lg bg-white overflow-hidden p-1 transition-all ${
                    activeImage === img.url ? 'border-brand-accent shadow-sm' : 'border-brand-sand/60 hover:border-brand-accent/40'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || product.name}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-8 sticky top-24">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-accent bg-brand-accent/5 border border-brand-accent/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-brand-gold fill-current" /> Official Emma Sleep Partner
              </span>
              {product.stock <= 5 && product.stock > 0 && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse">
                  Only {product.stock} Left In Stock
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight leading-snug">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 text-sm">
              <div className="flex text-brand-gold">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="font-extrabold text-brand-dark">{averageRating}</span>
              <span className="text-gray-400">|</span>
              <span className="text-brand-accent font-semibold underline cursor-pointer hover:text-brand-accent/80">
                {reviewsList.length} Verified Reviews
              </span>
            </div>
          </div>

          <p className="text-sm text-gray-500 leading-relaxed">
            {product.description}
          </p>

          {product.sizeOptions && product.sizeOptions.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-brand-dark">Choose Size</span>
                <span className="text-xs text-brand-accent underline cursor-pointer">View Size Guide</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {product.sizeOptions.map((opt) => (
                  <button
                    key={opt.size}
                    onClick={() => setSelectedSize(opt.size)}
                    className={`p-3.5 border rounded-xl text-center flex flex-col items-center justify-center transition-all ${
                      selectedSize === opt.size
                        ? 'border-brand-accent bg-brand-accent/5 ring-1 ring-brand-accent'
                        : 'border-brand-sand hover:border-brand-accent/50 bg-white'
                    }`}
                  >
                    <span className="text-xs font-black text-brand-dark">{opt.size}</span>
                    <span className="text-[11px] text-gray-400 mt-1">₹{Number(opt.price).toLocaleString('en-IN')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white border border-brand-sand rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">All-Inclusive Price</p>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-2xl sm:text-3xl font-black text-brand-accent">
                    ₹{currentPrice.toLocaleString('en-IN')}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-xs text-emerald-600 font-extrabold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                ✓ Free Delivery & Setup
              </span>
            </div>

            {product.stock === 0 ? (
              <button
                disabled
                className="w-full py-4 px-6 rounded-xl bg-gray-200 text-gray-400 font-bold text-center cursor-not-allowed"
              >
                Temporarily Out of Stock
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                className="w-full py-4 px-6 rounded-xl bg-brand-accent text-white font-bold text-center hover:bg-brand-accent/90 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" /> Add to Sleep Cart
              </button>
            )}

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-brand-sand/40 text-center text-[10px] text-gray-500 font-semibold">
              <div className="flex flex-col items-center">
                <RotateCcw className="w-4 h-4 text-brand-gold mb-1" />
                <span>{product.trialNights}-Night Trial</span>
              </div>
              <div className="flex flex-col items-center border-l border-r border-brand-sand/50">
                <Shield className="w-4 h-4 text-brand-gold mb-1" />
                <span>{product.warrantyYears}-Yr Warranty</span>
              </div>
              <div className="flex flex-col items-center">
                <Truck className="w-4 h-4 text-brand-gold mb-1" />
                <span>Free Delivery</span>
              </div>
            </div>
          </div>

          <div className="bg-[#FAF6F0] border border-brand-sand/60 rounded-2xl p-6 space-y-4">
            <h4 className="text-sm font-bold text-brand-dark uppercase tracking-wider pb-2 border-b border-brand-sand/40">
              Mattress Specifications
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-gray-400 font-semibold">Build Material</p>
                <p className="text-brand-dark font-extrabold mt-0.5">{product.material}</p>
              </div>
              <div>
                <p className="text-gray-400 font-semibold">Firmness Level</p>
                <p className="text-brand-dark font-extrabold mt-0.5">{product.firmnessLevel}</p>
              </div>
              <div>
                <p className="text-gray-400 font-semibold">Warranty Period</p>
                <p className="text-brand-dark font-extrabold mt-0.5">{product.warrantyYears} Years Manufacturer Warranty</p>
              </div>
              <div>
                <p className="text-gray-400 font-semibold">Trial Nights</p>
                <p className="text-brand-dark font-extrabold mt-0.5">{product.trialNights} Nights Risk-Free</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <section className="mt-20 border-t border-brand-sand/40 pt-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-brand-accent" />
            <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
              Customer Reviews ({reviewsList.length})
            </h2>
          </div>

          {reviewsList.length === 0 ? (
            <div className="bg-white border border-brand-sand rounded-2xl p-8 text-center text-gray-400 text-sm">
              No approved reviews yet for this model. Be the first to share your sleep experience!
            </div>
          ) : (
            <div className="space-y-6">
              {reviewsList.map((rev) => (
                <div key={rev.id} className="bg-white border border-brand-sand/40 rounded-2xl p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-brand-dark">
                        {rev.user ? rev.user.name : 'Verified Customer'}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-semibold">
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex text-brand-gold">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed font-serif">
                    "{rev.comment}"
                  </p>
                  <div className="flex gap-1.5 items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 self-start w-fit">
                    <Check className="w-3.5 h-3.5" /> Verified Purchase
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
