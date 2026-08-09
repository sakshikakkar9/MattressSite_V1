"use client";

import React from 'react';
import { useStore } from '../../components/context/StoreContext';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useStore();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="bg-brand-light min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <h1 className="text-3xl font-extrabold text-brand-dark mb-10 flex items-center gap-2">
          <ShoppingBag className="w-8 h-8 text-brand-accent" /> Your Shopping Cart
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white border border-brand-sand/50 rounded-2xl p-12 text-center max-w-2xl mx-auto space-y-6 shadow-sm">
            <ShoppingBag className="w-16 h-16 text-brand-sand mx-auto" />
            <h2 className="text-xl font-bold text-brand-dark">Your sleep cart is currently empty</h2>
            <p className="text-sm text-gray-400">
              Looks like you haven't added any premium mattresses or sleep accessories to your cart yet.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-brand-accent hover:bg-brand-accent/90 text-white px-6 py-3 rounded-xl font-semibold transition-all text-sm shadow-md"
            >
              Explore Mattresses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-brand-sand/40 last:border-0 last:pb-0 gap-4">

                    <div className="flex items-center gap-4">
                      <div className="h-20 w-24 border border-brand-sand rounded-lg p-1 bg-white flex items-center justify-center flex-shrink-0">
                        <img
                          src={item.image || "https://placehold.co/100x80?text=Mattress"}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div>
                        <Link href={`/product/${item.slug}`} className="font-extrabold text-brand-dark hover:text-brand-accent transition-colors block text-base">
                          {item.name}
                        </Link>
                        <p className="text-xs text-gray-500 mt-1">Size: <span className="font-semibold text-brand-dark">{item.size}</span></p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                      <div className="flex items-center border border-brand-sand rounded-lg bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-gray-100 text-brand-dark transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 font-bold text-brand-dark text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 hover:bg-gray-100 text-brand-dark transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-black text-brand-dark">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">₹{item.price.toLocaleString('en-IN')} each</p>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Remove product"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-brand-sand/50 rounded-xl p-4 flex gap-3 items-center shadow-sm">
                  <RotateCcw className="w-5 h-5 text-brand-accent" />
                  <span className="text-xs font-bold text-brand-dark">100-Night Free Trial</span>
                </div>
                <div className="bg-white border border-brand-sand/50 rounded-xl p-4 flex gap-3 items-center shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-brand-accent" />
                  <span className="text-xs font-bold text-brand-dark">10-Year Guarantee</span>
                </div>
                <div className="bg-white border border-brand-sand/50 rounded-xl p-4 flex gap-3 items-center shadow-sm">
                  <Truck className="w-5 h-5 text-brand-accent" />
                  <span className="text-xs font-bold text-brand-dark">Free Doorstep Delivery</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 sticky top-24">
              <h3 className="text-lg font-bold text-brand-dark pb-4 border-b border-brand-sand/40">
                Order Summary
              </h3>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Cart Subtotal</span>
                  <span className="font-bold text-brand-dark">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery & Assembly</span>
                  <span className="text-emerald-600 font-extrabold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>100-Night Trial Insurance</span>
                  <span className="text-emerald-600 font-extrabold">FREE</span>
                </div>

                <div className="border-t border-brand-sand/40 pt-4 mt-4 flex justify-between items-end">
                  <span className="font-extrabold text-brand-dark text-base">Total Amount</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-accent">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                    <p className="text-[10px] text-gray-400 mt-0.5">All taxes included.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                <Link
                  href="/checkout"
                  className="w-full py-4 bg-brand-accent hover:bg-brand-accent/90 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md transition-all text-sm"
                >
                  Proceed to Secure Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/"
                  className="w-full py-3.5 border border-brand-sand hover:bg-brand-light text-brand-dark text-center rounded-xl font-bold block text-xs transition-all"
                >
                  Continue Shopping
                </Link>
              </div>

              <div className="bg-brand-light p-4 rounded-xl border border-brand-sand/40 text-center">
                <p className="text-xs font-bold text-brand-accent">🔒 100% Secure Checkout</p>
                <p className="text-[10px] text-gray-400 mt-1">Stripe-powered payments encrypted with advanced 256-bit SSL technology.</p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
