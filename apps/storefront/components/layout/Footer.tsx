import React from 'react';
import { ShieldCheck, CalendarRange, Truck, Headphones, Star } from 'lucide-react';

export default function Footer() {
  const badges = [
    { icon: CalendarRange, title: "100-Night Trial", desc: "Sleep on it. Decided it's not for you? We'll pick it up free and give you a 100% refund." },
    { icon: ShieldCheck, title: "10-Year Warranty", desc: "Engineered to last. We back our craftsmanship with a solid 10-year warranty guarantee." },
    { icon: Truck, title: "Free & Safe Delivery", desc: "Zero-cost contact-free shipping directly to your doorstep, safely packaged." },
    { icon: Headphones, title: "Classy 24/7 Support", desc: "Have any questions? Our elegant sleep experts are ready to assist you any time." }
  ];

  return (
    <footer className="bg-white border-t border-brand-sand/70 mt-16">
      <div className="bg-brand-light border-b border-brand-sand/50">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {badges.map((badge, index) => {
              const IconComp = badge.icon;
              return (
                <div key={index} className="flex gap-4 items-start">
                  <div className="p-3 bg-brand-accent/5 rounded-xl text-brand-accent border border-brand-accent/10">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-brand-dark mb-1">{badge.title}</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-brand-sand/30 pb-12">

          <div className="space-y-4">
            <span className="text-xl font-extrabold text-brand-accent tracking-tight">
              EMMA<span className="text-brand-gold font-medium">sleep</span>
            </span>
            <p className="text-sm text-gray-500 leading-relaxed">
              We engineer the perfect sleep solutions for a happy, healthy lifestyle. Rest on premium luxury memory foam and hybrid mattress configurations.
            </p>
            <div className="flex gap-1 items-center text-brand-gold">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="text-xs font-semibold text-brand-dark ml-2">Over 10,000+ 5-star ratings</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-brand-dark uppercase tracking-wider mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/category/memory-foam" className="text-gray-500 hover:text-brand-accent transition-colors">Memory Foam</a></li>
              <li><a href="/category/hybrid" className="text-gray-500 hover:text-brand-accent transition-colors">Hybrid Mattresses</a></li>
              <li><a href="/category/orthopedic" className="text-gray-500 hover:text-brand-accent transition-colors">Orthopedic Support</a></li>
              <li><a href="/category/latex" className="text-gray-500 hover:text-brand-accent transition-colors">Latex Mattresses</a></li>
              <li><a href="/category/pillows" className="text-gray-500 hover:text-brand-accent transition-colors">Ergonomic Pillows</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-brand-dark uppercase tracking-wider mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-gray-500">
              <li>📞 1800-419-EMMA (Toll-Free)</li>
              <li>✉️ support@emmasleep-india.com</li>
              <li>📍 Luxury Sleep Tower, Level 4, Bangalore, India</li>
              <li>💬 Available 24/7 on Live Chat and WhatsApp</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>© {new Date().getFullYear()} EMMA Sleep Mattress India. All Rights Reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Warranty Policy</a>
            <a href="#" className="hover:underline">100-Night Trial Rules</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
