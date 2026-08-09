"use client";

import React, { useState, useEffect } from 'react';
import { useStore } from '../../components/context/StoreContext';
import { ShieldCheck, CreditCard, Loader2, Lock, ArrowLeft, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart, user } = useStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-brand-light flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-brand-sand/50 rounded-2xl p-12 text-center max-w-md shadow-sm space-y-4">
          <ShoppingBag className="w-12 h-12 text-brand-sand mx-auto" />
          <h1 className="text-xl font-bold text-brand-dark">Checkout is Empty</h1>
          <p className="text-sm text-gray-400">Add a premium Emma mattress to your cart to access checkout.</p>
          <Link href="/" className="px-6 py-2 bg-brand-accent text-white font-bold rounded-lg text-xs hover:bg-brand-accent/90 transition-all inline-block">
            Explore Mattress Catalog
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || !streetAddress || !city || !state || !pinCode) {
      setError('Please fill in all shipping details.');
      return;
    }

    if (!cardName || !cardNumber || !cardExpiry || !cardCvc) {
      setError('Please fill in complete mock payment card details.');
      return;
    }

    setLoading(true);

    try {
      const fullAddress = `${streetAddress}, ${city}, ${state} - ${pinCode}. Phone: ${phone}`;
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          name,
          email,
          address: fullAddress,
          userId: user?.id || null,
          paymentId: `ch_stripe_mock_${Math.random().toString(36).substring(2, 10)}`
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        clearCart();
        router.push(`/order/confirmation/${data.orderId}`);
      } else {
        setError(data.error || 'An error occurred during checkout processing.');
      }
    } catch (err) {
      console.error(err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-brand-light min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mb-8">
          <Link href="/cart" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline">
            <ArrowLeft className="w-4 h-4" /> Return to Cart
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-8">

            <div className="bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2 pb-4 border-b border-brand-sand/40">
                <span className="h-6 w-6 rounded-full bg-brand-accent text-white flex items-center justify-center text-xs">1</span>
                Shipping Address Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-brand-dark">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. Aditi Sharma"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-brand-dark">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. aditi@example.com"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-brand-dark">Contact Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-brand-dark">Street Address / Landmark</label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. Apt 405, Block B, Sleepy Towers"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-brand-dark">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. Bangalore"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-brand-dark">State</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                      placeholder="Karnataka"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-brand-dark">PIN Code</label>
                    <input
                      type="text"
                      required
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                      placeholder="560001"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2 pb-4 border-b border-brand-sand/40">
                <span className="h-6 w-6 rounded-full bg-brand-accent text-white flex items-center justify-center text-xs">2</span>
                Secure Stripe Sandbox Payment
              </h2>

              <div className="bg-brand-light p-4 rounded-xl border border-brand-sand/60 text-xs text-gray-500 leading-relaxed flex gap-3 items-start">
                <CreditCard className="w-5 h-5 text-brand-accent flex-shrink-0" />
                <div>
                  <p className="font-bold text-brand-dark mb-0.5">Stripe Mock Gateway is ACTIVE</p>
                  <p>You can use the mock credit card credentials below. No real money will be charged.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-brand-dark">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    placeholder="e.g. Aditi Sharma"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="space-y-1 sm:col-span-6">
                    <label className="text-xs font-bold text-brand-dark">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-3">
                    <label className="text-xs font-bold text-brand-dark">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                      placeholder="12/28"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-3">
                    <label className="text-xs font-bold text-brand-dark">CVC / CVV</label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                      placeholder="***"
                    />
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-xs font-bold">
                ⚠ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-brand-accent hover:bg-brand-accent/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Authorizing Payment Gateway...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Securely Pay ₹{subtotal.toLocaleString('en-IN')} & Start Trial
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-4 bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 sticky top-24">
            <h3 className="text-base font-bold text-brand-dark pb-3 border-b border-brand-sand/40">
              Order Details
            </h3>

            <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3 items-center justify-between text-xs">
                  <div className="flex gap-2.5 items-center">
                    <div className="h-10 w-12 rounded border border-brand-sand bg-white p-0.5 flex-shrink-0 flex items-center justify-center">
                      <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div>
                      <p className="font-bold text-brand-dark truncate max-w-[120px]">{item.name}</p>
                      <p className="text-[10px] text-gray-400 font-semibold">{item.size} × {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-brand-dark">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-brand-sand/40 pt-4 space-y-2.5 text-xs text-gray-500">
              <div className="flex justify-between">
                <span>Cart Subtotal</span>
                <span className="font-bold text-brand-dark">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery & Setup</span>
                <span className="text-emerald-600 font-extrabold">FREE</span>
              </div>
              <div className="flex justify-between">
                <span>100-Night Trial Insurance</span>
                <span className="text-emerald-600 font-extrabold">FREE</span>
              </div>
              <div className="border-t border-brand-sand/40 pt-3 flex justify-between items-end">
                <span className="font-black text-brand-dark">Total Amount</span>
                <span className="text-xl font-black text-brand-accent">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="border-t border-brand-sand/40 pt-4 flex gap-2 items-center text-[10px] text-gray-400 font-semibold justify-center">
              <ShieldCheck className="w-4 h-4 text-brand-accent" />
              <span>SSL Secure & Stripe Protected Sandbox</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
