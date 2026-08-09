import React from 'react';
import Link from 'next/link';
import { prisma } from '@mattress/db';
import { notFound } from 'next/navigation';
import { Star, ArrowRight, Sparkles, Filter, SlidersHorizontal } from 'lucide-react';

export const revalidate = 0; // Disable cache for real-time admin syncing

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = params;

  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    return notFound();
  }

  const products = await prisma.product.findMany({
    where: {
      categoryId: category.id,
      isActive: true,
    },
    include: {
      images: true,
    },
  });

  return (
    <div className="bg-brand-light min-h-screen">

      <div className="bg-[#FAF6F0] border-b border-brand-sand/50 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs font-bold text-brand-accent uppercase tracking-widest inline-flex items-center gap-1 bg-brand-accent/5 px-3 py-1 rounded-full border border-brand-accent/10">
              <Sparkles className="w-3.5 h-3.5 text-brand-gold fill-current" /> Category Collection
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-dark tracking-tight">
              {category.name} <span className="font-serif italic font-normal text-brand-accent">Sleep Set</span>
            </h1>
            <p className="text-base text-gray-600 leading-relaxed">
              {category.description || `Discover our award-winning selection of premium ${category.name.toLowerCase()} products designed for deep sleep and maximum postural recovery.`}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">

          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white border border-brand-sand/60 rounded-2xl p-6 sticky top-24 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-brand-dark pb-4 border-b border-brand-sand/40">
                <Filter className="w-4 h-4 text-brand-accent" />
                <span>Filters</span>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider">Benefits</h4>
                <div className="space-y-2 text-sm text-gray-500">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked disabled className="rounded text-brand-accent border-brand-sand focus:ring-brand-accent" />
                    <span>100-Night Trial Included</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked disabled className="rounded text-brand-accent border-brand-sand focus:ring-brand-accent" />
                    <span>10-Year Warranty</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked disabled className="rounded text-brand-accent border-brand-sand focus:ring-brand-accent" />
                    <span>Free Shipping Across India</span>
                  </label>
                </div>
              </div>

              <div className="bg-brand-light p-4 rounded-xl border border-brand-sand/50 text-center">
                <p className="text-xs font-bold text-brand-accent">Risk-Free Purchase</p>
                <p className="text-[11px] text-gray-400 mt-1">If you are not 100% satisfied, we refund every single rupee.</p>
              </div>
            </div>
          </div>

          <div className="flex-grow">
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm font-semibold text-gray-500">
                Showing {products.length} {products.length === 1 ? 'product' : 'products'}
              </p>
              <div className="flex items-center gap-2 text-xs font-bold text-brand-dark bg-white border border-brand-sand/50 px-3 py-1.5 rounded-lg">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Default Sort</span>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="bg-white border border-dashed border-brand-sand/80 rounded-2xl text-center py-20 px-4 space-y-4 shadow-sm">
                <div className="text-4xl">🛏️</div>
                <h3 className="text-lg font-bold text-brand-dark">No Products In This Category Yet</h3>
                <p className="text-sm text-gray-400 max-w-sm mx-auto">
                  We are currently handcrafting premium inventory for this category. Check back soon or visit our other collections!
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-2 bg-brand-accent text-white font-semibold rounded-md hover:bg-brand-accent/90 transition-all text-xs"
                >
                  Return to Home
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {products.map((p) => {
                  const sizes = p.sizeOptions as any[];
                  const basePriceNum = Number(p.basePrice);
                  const discountPriceNum = p.discountPrice ? Number(p.discountPrice) : null;
                  const startingPrice = sizes && sizes.length > 0
                    ? Math.min(...sizes.map(s => Number(s.price)))
                    : basePriceNum;

                  const primaryImage = p.images && p.images.length > 0
                    ? p.images.sort((a: any, b: any) => a.sortOrder - b.sortOrder)[0].url
                    : 'https://placehold.co/400x300?text=Premium+Mattress';

                  return (
                    <div key={p.id} className="group flex flex-col bg-white border border-brand-sand/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">

                      <div className="aspect-[4/3] bg-white flex items-center justify-center p-6 border-b border-brand-sand/30 relative overflow-hidden">
                        <img
                          src={primaryImage}
                          alt={p.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                        {discountPriceNum && (
                          <span className="absolute top-4 left-4 bg-red-600 text-white font-bold text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
                            Sale
                          </span>
                        )}
                        <span className="absolute top-4 right-4 bg-brand-accent/5 border border-brand-accent/10 text-brand-accent font-semibold text-[10px] px-2.5 py-1 rounded-full">
                          {p.trialNights} Nights Trial
                        </span>
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex gap-1 text-brand-gold items-center text-sm">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                            <span className="text-xs text-gray-400 font-bold ml-1">5.0</span>
                          </div>

                          <h3 className="text-lg font-bold text-brand-dark group-hover:text-brand-accent transition-colors leading-snug">
                            {p.name}
                          </h3>

                          <p className="text-xs text-gray-500 line-clamp-3">
                            {p.description}
                          </p>

                          <div className="flex flex-wrap gap-2 pt-2">
                            <span className="text-[11px] bg-brand-light px-2.5 py-1 rounded-md text-brand-dark font-medium border border-brand-sand/40">
                              🍃 {p.material}
                            </span>
                            <span className="text-[11px] bg-brand-light px-2.5 py-1 rounded-md text-brand-dark font-medium border border-brand-sand/40">
                              ☁️ {p.firmnessLevel}
                            </span>
                          </div>
                        </div>

                        <div className="border-t border-brand-sand/30 pt-4 mt-6 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Starting from</p>
                            <p className="text-lg font-black text-brand-accent">
                              ₹{startingPrice.toLocaleString('en-IN')}
                            </p>
                          </div>

                          <Link
                            href={`/product/${p.slug}`}
                            className="inline-flex items-center gap-1 bg-brand-accent hover:bg-brand-accent/90 text-white px-4 py-2.5 rounded-md text-xs font-bold transition-all shadow-sm"
                          >
                            Customize <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
