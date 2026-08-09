"use client";

import React from 'react';
import { useStore } from '../context/StoreContext';
import { X, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function CartDrawer() {
  const { cart, isCartOpen, setCartOpen, updateQuantity, removeFromCart } = useStore();

  if (!isCartOpen) return null;

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-brand-light shadow-xl flex flex-col">
          <div className="px-4 py-6 border-b border-brand-sand sm:px-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-accent" /> Your Sleep Cart
            </h2>
            <button
              onClick={() => setCartOpen(false)}
              className="text-gray-400 hover:text-brand-dark transition-colors p-1"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 py-6 overflow-y-auto px-4 sm:px-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <ShoppingBag className="w-16 h-16 text-brand-sand mb-4" />
                <p className="text-gray-500 text-lg">Your cart is empty.</p>
                <p className="text-gray-400 text-sm mt-1">Add a premium mattress to start your 100-night trial.</p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-6 px-6 py-2 bg-brand-accent text-white rounded-md hover:bg-brand-accent/90 transition-all font-medium text-sm"
                >
                  Browse Mattresses
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex py-4 border-b border-brand-sand/50">
                    <div className="h-20 w-24 flex-shrink-0 overflow-hidden rounded-md border border-brand-sand bg-white flex items-center justify-center p-1">
                      <img
                        src={item.image || "https://placehold.co/100x80?text=Mattress"}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="ml-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between text-base font-semibold text-brand-dark">
                          <h3>{item.name}</h3>
                          <p className="ml-4 font-bold">₹{item.price.toLocaleString('en-IN')}</p>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">Size: {item.size}</p>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center border border-brand-sand rounded-md bg-white">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-gray-100 text-brand-dark transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3 font-semibold text-brand-dark text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-gray-100 text-brand-dark transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="font-medium text-red-600 hover:text-red-500 text-xs hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-brand-sand px-4 py-6 sm:px-6 bg-white">
              <div className="flex justify-between text-base font-bold text-brand-dark mb-4">
                <p>Subtotal</p>
                <p className="text-xl text-brand-accent">₹{totalAmount.toLocaleString('en-IN')}</p>
              </div>
              <p className="mt-0.5 text-xs text-gray-400 mb-6">
                Shipping, 100-Night Trial, & 10-Year Warranty included.
              </p>
              <div className="space-y-3">
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="flex items-center justify-center w-full px-6 py-3 border border-brand-accent text-brand-accent rounded-md shadow-sm hover:bg-brand-accent/5 font-medium transition-all text-sm"
                >
                  View full cart
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-brand-accent hover:bg-brand-accent/90 transition-all text-sm"
                >
                  Secure Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
