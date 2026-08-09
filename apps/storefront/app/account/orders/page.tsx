"use client";

import React, { useState, useEffect } from 'react';
import { useStore } from '../../../components/context/StoreContext';
import { User, LogOut, Package, RotateCcw, Calendar, CheckCircle2, MessageSquare, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function MyOrdersPage() {
  const { user, logout } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Rating review modal state
  const [activeReviewProduct, setActiveReviewProduct] = useState<any | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');

  useEffect(() => {
    async function loadOrders() {
      if (!user) return;
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
        } else {
          setError('Failed to retrieve order history.');
        }
      } catch (err) {
        console.error(err);
        setError('A connection error occurred loading orders.');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-light flex items-center justify-center p-4">
        <p className="text-sm text-gray-500 font-bold">Verifying Sleep Session...</p>
      </div>
    );
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReviewProduct) return;
    setReviewSubmitting(true);
    setReviewSuccess('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: activeReviewProduct.id,
          rating,
          comment,
          userId: user.id
        })
      });

      if (res.ok) {
        setReviewSuccess('Thank you! Your review has been submitted for moderation and will display publicly once approved.');
        setComment('');
        setRating(5);
        setTimeout(() => setActiveReviewProduct(null), 3000);
      } else {
        const d = await res.json();
        setError(d.error || 'Review submission failed.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'PAID': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'SHIPPED': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'DELIVERED': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-brand-light min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Sidebar Nav */}
          <div className="lg:col-span-4 bg-white border border-brand-sand/50 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-6 border-b border-brand-sand/40">
              <div className="h-12 w-12 rounded-xl bg-brand-accent text-white flex items-center justify-center font-bold text-lg shadow-sm">
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-bold text-brand-dark">{user.name}</h2>
                <span className="inline-block text-[10px] font-bold text-brand-accent bg-brand-accent/5 border border-brand-accent/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {user.role} Account
                </span>
              </div>
            </div>

            <nav className="space-y-1 text-sm font-semibold">
              <Link
                href="/account"
                className="w-full px-4 py-3 rounded-xl text-gray-500 hover:bg-brand-light hover:text-brand-dark flex items-center gap-2.5 transition-all"
              >
                <User className="w-4 h-4" /> Personal Profile
              </Link>
              <Link
                href="/account/orders"
                className="w-full px-4 py-3 rounded-xl bg-brand-accent/5 text-brand-accent border border-brand-accent/15 flex items-center gap-2.5 transition-all"
              >
                <Package className="w-4 h-4" /> Sleep Orders & Tracking
              </Link>
              <button
                onClick={logout}
                className="w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2.5 transition-all text-left"
              >
                <LogOut className="w-4 h-4" /> Log Out Session
              </button>
            </nav>
          </div>

          {/* Orders Tracking Panel */}
          <div className="lg:col-span-8 bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h1 className="text-xl font-black text-brand-dark">Sleep Orders & Tracking</h1>
              <p className="text-xs text-gray-400 mt-1">Review active delivery progress and 100-night trial timers.</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-8 h-8 text-brand-accent animate-spin" />
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-xs font-bold">
                ⚠ {error}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-brand-sand rounded-xl max-w-md mx-auto space-y-4">
                <Package className="w-12 h-12 text-brand-sand mx-auto" />
                <h3 className="text-base font-bold text-brand-dark">No orders found</h3>
                <p className="text-xs text-gray-400">You haven't placed any sleep orders yet under this email.</p>
                <Link href="/" className="px-6 py-2 bg-brand-accent text-white font-bold rounded-lg text-xs inline-block">
                  Browse Mattresses
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((ord) => (
                  <div key={ord.id} className="border border-brand-sand/60 rounded-2xl p-6 space-y-6">
                    {/* Order header */}
                    <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-brand-sand/40 text-xs">
                      <div className="flex gap-6 items-center">
                        <div>
                          <p className="text-gray-400 font-semibold uppercase tracking-wider">Date Placed</p>
                          <p className="font-extrabold text-brand-dark mt-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 font-semibold uppercase tracking-wider">Grand Total</p>
                          <p className="font-black text-brand-accent mt-1">₹{Number(ord.totalAmount).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getStatusColor(ord.status)}`}>
                        Order: {ord.status}
                      </span>
                    </div>

                    {/* Order items list */}
                    <div className="space-y-4">
                      {ord.items.map((item: any) => {
                        const productImg = item.product?.images && item.product.images.length > 0
                          ? item.product.images.sort((a: any, b: any) => a.sortOrder - b.sortOrder)[0].url
                          : '/images/placeholder-mattress.jpg';

                        return (
                          <div key={item.id} className="flex justify-between items-center text-xs pb-4 border-b border-brand-sand/30 last:border-0 last:pb-0">
                            <div className="flex gap-3 items-center">
                              <div className="h-10 w-12 rounded border border-brand-sand bg-white p-0.5 flex-shrink-0 flex items-center justify-center">
                                <img src={productImg} alt={item.product?.name} className="max-h-full max-w-full object-contain" />
                              </div>
                              <div>
                                <p className="font-bold text-brand-dark">{item.product?.name || 'Sleep Product'}</p>
                                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Size: {item.size} | Qty: {item.quantity}</p>
                              </div>
                            </div>

                            {/* Reviews button (visible when status is DELIVERED or PAID) */}
                            <button
                              onClick={() => setActiveReviewProduct(item.product)}
                              className="px-3 py-1.5 border border-brand-accent text-brand-accent hover:bg-brand-accent hover:text-white rounded-lg font-bold text-[10px] transition-all flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Rate Product
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Write a Review Modal Popup */}
      {activeReviewProduct && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setActiveReviewProduct(null)} />
          <div className="bg-white border border-brand-sand/60 rounded-2xl p-6 sm:p-8 max-w-md w-full relative z-10 space-y-6 animate-fadeIn">
            <div className="text-center space-y-2">
              <MessageSquare className="w-8 h-8 text-brand-accent mx-auto" />
              <h3 className="text-lg font-extrabold text-brand-dark">Rate Your Comfort Experience</h3>
              <p className="text-xs text-gray-400">Share your sleep feedback for {activeReviewProduct.name}.</p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Star selector */}
              <div className="space-y-1 text-center">
                <span className="text-xs font-bold text-brand-dark">Select Stars</span>
                <div className="flex justify-center gap-1.5 text-brand-gold pt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <span className={`text-2xl ${rating >= s ? '★' : '☆'}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Text comment */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-brand-dark">Comments / Feedback</label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 border border-brand-sand rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-accent"
                  placeholder="e.g. Incredibly soft yet supportive. My sleep has improved dramatically!"
                />
              </div>

              {reviewSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-3 rounded-xl text-xs font-semibold leading-relaxed flex gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span>{reviewSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveReviewProduct(null)}
                  className="px-4 py-2 border border-brand-sand text-brand-dark font-semibold rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-4 py-2 bg-brand-accent text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5"
                >
                  {reviewSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
