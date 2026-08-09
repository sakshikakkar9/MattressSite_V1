import React from 'react';
import Link from 'next/link';
import { prisma } from '@mattress/db';
import { Star, ArrowRight, ShieldCheck, Truck, Sparkles, Bed, Award, RotateCcw } from 'lucide-react';

export const revalidate = 0; // Disable caching for now so we get real-time admin changes

export default async function HomePage() {
  let products: any[] = [];
  let categories: any[] = [];

  try {
    categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' }
    });

    products = await prisma.product.findMany({
      where: { isActive: true },
      include: { images: true },
      take: 3 // Best sellers limit
    });
  } catch (error) {
    console.error('Error fetching home page data from database', error);
  }

  return (
    <div className="flex flex-col min-h-screen">

      {/* 1. Hero Banner */}
      <section className="relative bg-[#FAF6F0] py-20 lg:py-32 overflow-hidden border-b border-brand-sand/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Hero text */}
          <div className="space-y-6 max-w-xl z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-accent/5 border border-brand-accent/10 text-xs font-bold text-brand-accent uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-brand-gold fill-current" />
              Award-Winning Comfort in India
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-dark tracking-tight leading-none">
              The Perfect Mattress, <br />
              <span className="text-brand-accent font-serif italic font-normal text-brand-accent">Engineered For Your Spine.</span>
            </h1>

            <p className="text-lg text-gray-600 leading-relaxed">
              Experience the best-selling German sleep technology adapted for India. Designed with premium pressure-relieving memory foam, natural cooling latex, and supportive pocket springs.
            </p>

            {/* Trust highlights */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-dark">
                <RotateCcw className="w-4 h-4 text-brand-gold" />
                <span>100-Night Free Trial</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-dark">
                <ShieldCheck className="w-4 h-4 text-brand-gold" />
                <span>10-Year Guarantee</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/category/memory-foam"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-accent text-white font-semibold hover:bg-brand-accent/90 shadow-md transition-all text-sm"
              >
                Shop Memory Foam <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#categories"
                className="inline-flex items-center justify-center px-8 py-4 rounded-md bg-white border border-brand-sand text-brand-dark font-semibold hover:bg-brand-light transition-all text-sm"
              >
                Browse All Categories
              </Link>
            </div>
          </div>

          {/* Hero image/photography */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="w-full max-w-lg aspect-[4/3] rounded-2xl bg-white shadow-xl border border-brand-sand/50 overflow-hidden flex items-center justify-center p-6 relative">
              <img
                src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80"
                alt="EMMA Sleep Premium Mattress Setup"
                className="w-full h-full object-cover rounded-xl"
              />
              <div className="absolute bottom-10 left-10 bg-white/95 backdrop-blur-sm border border-brand-sand rounded-xl p-4 shadow-lg flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-accent text-white flex items-center justify-center font-bold text-sm">
                  ★
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold">Rated Best in India</p>
                  <p className="text-sm font-bold text-brand-dark">4.9/5 by 10k+ Sleepers</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. USP / Trust bar */}
      <section className="bg-white border-b border-brand-sand/30 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-brand-accent" />
            <span className="text-sm font-bold text-brand-dark">100-Night Trial</span>
          </div>
          <div className="h-4 w-px bg-brand-sand hidden md:block"></div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-accent" />
            <span className="text-sm font-bold text-brand-dark">10-Year Warranty</span>
          </div>
          <div className="h-4 w-px bg-brand-sand hidden md:block"></div>
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-brand-accent" />
            <span className="text-sm font-bold text-brand-dark">Free Delivery & Assembly</span>
          </div>
          <div className="h-4 w-px bg-brand-sand hidden md:block"></div>
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-brand-accent" />
            <span className="text-sm font-bold text-brand-dark">Doctor Recommended Spine-Align</span>
          </div>
        </div>
      </section>

      {/* 3. Category Browser Section */}
      <section id="categories" className="py-20 bg-brand-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold text-brand-dark tracking-tight sm:text-4xl">
              Browse Our Masterfully Crafted Categories
            </h2>
            <p className="text-base text-gray-500">
              Each mattress configuration is engineered specifically to suit different firmness preferences, sleeping styles, and orthopaedic requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group flex flex-col bg-white border border-brand-sand/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-brand-accent/20 transition-all text-center p-6"
              >
                <div className="w-16 h-16 rounded-full bg-brand-accent/5 text-brand-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-brand-accent group-hover:text-white transition-all duration-300">
                  <Bed className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-brand-dark group-hover:text-brand-accent transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                  {cat.description || 'Browse premium models.'}
                </p>
                <span className="mt-4 text-xs font-bold text-brand-accent group-hover:underline inline-flex items-center gap-1 justify-center">
                  Shop Category <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Best Seller Products Grid */}
      <section className="py-20 bg-white border-t border-b border-brand-sand/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-brand-dark tracking-tight">
                Our Best Selling Models
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Loved by tens of thousands of sleepers across India. Start your risk-free 100-night trial today.
              </p>
            </div>
            <Link
              href="/category/memory-foam"
              className="inline-flex items-center gap-1.5 text-brand-accent hover:underline font-bold text-sm"
            >
              See all mattresses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-gray-500 border border-dashed border-brand-sand rounded-xl">
                No active products found. Use admin panel to add products!
              </div>
            ) : (
              products.map((p) => {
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
                  <div key={p.id} className="group flex flex-col bg-brand-light border border-brand-sand/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                    {/* Image */}
                    <div className="aspect-[4/3] bg-white flex items-center justify-center p-6 border-b border-brand-sand/40 relative overflow-hidden">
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
                    </div>

                    {/* Meta */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex gap-1 text-brand-gold items-center text-sm">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                          <span className="text-xs text-gray-500 ml-1 font-semibold">(4.9)</span>
                        </div>
                        <h3 className="text-lg font-extrabold text-brand-dark group-hover:text-brand-accent transition-colors leading-snug">
                          {p.name}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {p.description}
                        </p>
                        <div className="flex gap-4 pt-2 text-xs font-semibold text-brand-dark/85">
                          <span>🍃 {p.material}</span>
                          <span>☁️ {p.firmnessLevel}</span>
                        </div>
                      </div>

                      <div className="border-t border-brand-sand/40 pt-4 mt-6 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-400 font-semibold">Starting from</p>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-black text-brand-accent">
                              ₹{startingPrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <Link
                          href={`/product/${p.slug}`}
                          className="px-4 py-2 text-xs font-bold bg-brand-accent text-white rounded-md hover:bg-brand-accent/90 transition-all shadow-sm"
                        >
                          Customize & Buy
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section className="py-20 bg-brand-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-brand-dark tracking-tight">
              Hear From Happy Sleepers Across India
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Over 10,000+ positive reviews can't be wrong. Here are the life-changing stories of our customers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Aditi Sharma", role: "Bangalore", comment: "I used to wake up with neck stiffness every single morning. The SpineAlign orthopedic mattress completely cured it in just 2 weeks. The 100-night trial was super reassuring!", rating: 5 },
              { name: "Rahul Kapoor", role: "Delhi", comment: "Unbelievable quality. Zero motion transfer is 100% true. My partner moves, and I sleep absolutely undisturbed. Ordering was so seamless and it delivered in 3 days.", rating: 5 },
              { name: "Meera Nair", role: "Mumbai", comment: "The Pure Eco Latex mattress is natural, beautifully bouncy, and keeps amazingly cool during humid Mumbai nights. Incredible build quality and worth every single rupee.", rating: 5 }
            ].map((t, idx) => (
              <div key={idx} className="bg-white border border-brand-sand/40 rounded-2xl p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-brand-gold mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 italic leading-relaxed">
                    "{t.comment}"
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-brand-sand/30">
                  <p className="text-sm font-bold text-brand-dark">{t.name}</p>
                  <p className="text-xs text-gray-400 font-semibold">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
