import React from 'react';
import { prisma } from '@mattress/db';
import { notFound } from 'next/navigation';
import { CheckCircle2, ShoppingBag, Truck, CalendarCheck, Home, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0; // Fresh order readings always

interface ConfirmationPageProps {
  params: {
    id: string;
  };
}

export default async function ConfirmationPage({ params }: ConfirmationPageProps) {
  const { id } = params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: true,
            }
          }
        }
      }
    }
  });

  if (!order) {
    return notFound();
  }

  const deliveryMin = new Date(order.createdAt);
  deliveryMin.setDate(deliveryMin.getDate() + 3);
  const deliveryMax = new Date(order.createdAt);
  deliveryMax.setDate(deliveryMax.getDate() + 5);

  const deliveryString = `${deliveryMin.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - ${deliveryMax.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  return (
    <div className="bg-brand-light min-h-screen py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        <div className="bg-white border border-brand-sand/50 rounded-2xl p-8 sm:p-12 text-center shadow-sm space-y-6">
          <div className="inline-flex p-3 bg-emerald-50 rounded-full text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-brand-dark">Sleep Order Placed Successfully!</h1>
            <p className="text-sm text-gray-400">Thank you for choosing EMMA Sleep. Your 100-night risk-free trial starts now.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-b border-brand-sand/40 py-6 text-left text-xs sm:text-sm">
            <div>
              <p className="text-gray-400 font-semibold uppercase tracking-wider">Order Reference ID</p>
              <p className="font-bold text-brand-dark mt-1 truncate">{order.id}</p>
            </div>
            <div>
              <p className="text-gray-400 font-semibold uppercase tracking-wider">Payment transaction ID</p>
              <p className="font-bold text-brand-accent mt-1 truncate">{order.paymentId || 'Mock_Stripe_Paid'}</p>
            </div>
          </div>

          <div className="bg-brand-light p-4 rounded-xl border border-brand-sand/40 flex items-center gap-4 text-left">
            <Truck className="w-8 h-8 text-brand-accent flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-brand-accent uppercase tracking-wider">Expected Safe Delivery</p>
              <p className="text-sm font-black text-brand-dark mt-0.5">{deliveryString}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">We will call you 2 hours before arriving to schedule assembly.</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 mt-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-brand-dark flex items-center gap-2 pb-3 border-b border-brand-sand/40">
            <ShoppingBag className="w-4 h-4 text-brand-accent" />
            Receipt & Item Breakdown
          </h2>

          <div className="space-y-4">
            {order.items.map((item) => {
              const primaryImage = item.product?.images && item.product.images.length > 0
                ? item.product.images.sort((a, b) => a.sortOrder - b.sortOrder)[0].url
                : '/images/placeholder-mattress.jpg';

              return (
                <div key={item.id} className="flex justify-between items-center text-xs pb-4 border-b border-brand-sand/30 last:border-0 last:pb-0">
                  <div className="flex gap-3 items-center">
                    <div className="h-10 w-12 rounded border border-brand-sand bg-white p-0.5 flex-shrink-0 flex items-center justify-center">
                      <img src={primaryImage} alt={item.product?.name || 'Mattress'} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div>
                      <p className="font-extrabold text-brand-dark">{item.product?.name || 'Sleep Product'}</p>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Size: {item.size} | Quantity: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-brand-dark">
                    ₹{(Number(item.priceAtPurchase) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-brand-sand/40 pt-4 space-y-2 text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-brand-dark">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-emerald-600 font-extrabold">
              <span>Safe Delivery & Assembly</span>
              <span>FREE</span>
            </div>
            <div className="border-t border-brand-sand/40 pt-3 flex justify-between items-end">
              <span className="font-extrabold text-brand-dark">Grand Paid Total</span>
              <span className="text-lg font-black text-brand-accent">
                ₹{Number(order.totalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 mt-8 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-brand-dark flex items-center gap-2 pb-3 border-b border-brand-sand/40">
            <CalendarCheck className="w-4 h-4 text-brand-accent" />
            Shipping Destination
          </h2>
          <div className="text-xs text-gray-500 leading-relaxed space-y-1">
            <p className="font-extrabold text-brand-dark">Address Details:</p>
            <p>{order.shippingAddress}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
          <Link
            href="/"
            className="px-8 py-3.5 bg-brand-accent hover:bg-brand-accent/90 text-white font-bold rounded-xl text-center text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Home className="w-4 h-4" /> Go back to homepage
          </Link>
          <Link
            href="/account/orders"
            className="px-8 py-3.5 border border-brand-sand hover:bg-white text-brand-dark font-bold rounded-xl text-center text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            Track My Order Status <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
