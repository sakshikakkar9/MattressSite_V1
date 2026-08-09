"use client";

import React, { useState } from 'react';
import { useStore } from '../../components/context/StoreContext';
import { User, LogOut, Package, ShieldCheck, Mail, MapPin, BadgeHelp } from 'lucide-react';
import Link from 'next/link';

export default function AccountPage() {
  const { user, logout } = useStore();

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-light flex items-center justify-center p-4">
        <p className="text-sm text-gray-500 font-bold">Verifying Sleep Session...</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-light min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Navigation Sidebar */}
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
                className="w-full px-4 py-3 rounded-xl bg-brand-accent/5 text-brand-accent border border-brand-accent/15 flex items-center gap-2.5 transition-all"
              >
                <User className="w-4 h-4" /> Personal Profile
              </Link>
              <Link
                href="/account/orders"
                className="w-full px-4 py-3 rounded-xl text-gray-500 hover:bg-brand-light hover:text-brand-dark flex items-center gap-2.5 transition-all"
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

          {/* Account Profile Panel */}
          <div className="lg:col-span-8 bg-white border border-brand-sand/50 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
            <div>
              <h1 className="text-xl font-black text-brand-dark">My Personal Profile</h1>
              <p className="text-xs text-gray-400 mt-1">Manage your account information and default addresses.</p>
            </div>

            {/* General info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Customer Name
                </span>
                <p className="text-sm font-bold text-brand-dark p-3 bg-brand-light rounded-xl border border-brand-sand/30">
                  {user.name}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email Address
                </span>
                <p className="text-sm font-bold text-brand-dark p-3 bg-brand-light rounded-xl border border-brand-sand/30">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Trial insurance parameters */}
            <div className="bg-[#FAF6F0] p-6 rounded-2xl border border-brand-sand/50 flex gap-4 items-start">
              <ShieldCheck className="w-8 h-8 text-brand-accent flex-shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-brand-dark">Active 100-Night Trial Coverage</h4>
                <p className="text-xs text-gray-500 leading-relaxed mt-1">
                  Every mattress bought under this email is covered by our elite 100-night trial. We pick it up and refund 100% of your money if you don't fall in love.
                </p>
              </div>
            </div>

            {/* Default address box */}
            <div className="space-y-4 pt-4 border-t border-brand-sand/30">
              <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-accent" /> Saved Shipping Locations
              </h3>
              <p className="text-xs text-gray-400">Default shipping addresses are populated automatically from your checkout histories.</p>

              <div className="bg-brand-light p-4 rounded-xl border border-brand-sand/30 text-xs text-gray-500 italic">
                Address details are securely encrypted and read dynamically from checkout logs.
              </div>
            </div>

            {/* Helpful Sleep Support */}
            <div className="pt-6 border-t border-brand-sand/30 flex justify-between items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-gray-400 font-semibold">
                <BadgeHelp className="w-4 h-4" /> Need help with your sleep?
              </div>
              <a href="#" className="text-brand-accent hover:underline font-bold">Contact Sleep Expert →</a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
