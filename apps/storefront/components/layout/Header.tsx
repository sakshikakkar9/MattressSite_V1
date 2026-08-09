"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, User, Menu, X, Star } from 'lucide-react';

export default function Header() {
  const { cart, setCartOpen, user, logout } = useStore();
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadCats() {
      try {
        const res = await fetch('/api/revalidate?categories=true');
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        } else {
          setCategories([
            { id: '1', name: 'Memory Foam', slug: 'memory-foam' },
            { id: '2', name: 'Hybrid', slug: 'hybrid' },
            { id: '3', name: 'Orthopedic', slug: 'orthopedic' },
            { id: '4', name: 'Latex', slug: 'latex' },
            { id: '5', name: 'Pillows', slug: 'pillows' }
          ]);
        }
      } catch (e) {
        setCategories([
          { id: '1', name: 'Memory Foam', slug: 'memory-foam' },
          { id: '2', name: 'Hybrid', slug: 'hybrid' },
          { id: '3', name: 'Orthopedic', slug: 'orthopedic' },
          { id: '4', name: 'Latex', slug: 'latex' },
          { id: '5', name: 'Pillows', slug: 'pillows' }
        ]);
      }
    }
    loadCats();
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-sand bg-brand-light/95 backdrop-blur supports-[backdrop-filter]:bg-brand-light/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-brand-accent flex items-center">
                EMMA<span className="text-brand-gold font-medium">sleep</span>
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex space-x-8 text-sm font-medium text-brand-dark/95">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="hover:text-brand-accent transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-6">
            <div className="hidden sm:flex items-center gap-1 text-xs font-semibold text-brand-gold bg-brand-accent/5 px-2.5 py-1 rounded-full border border-brand-gold/20">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>100-Night Trial</span>
            </div>

            {user ? (
              <div className="relative group flex items-center gap-1.5 text-sm cursor-pointer">
                <Link href="/account" className="flex items-center gap-1 text-brand-dark hover:text-brand-accent transition-all font-semibold">
                  <User className="w-5 h-5 text-brand-dark" />
                  <span className="max-w-[100px] truncate hidden lg:inline">{user.name.split(' ')[0]}</span>
                </Link>
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-brand-sand rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                  <Link href="/account" className="block px-4 py-2 text-sm text-brand-dark hover:bg-brand-light">My Profile</Link>
                  <Link href="/account/orders" className="block px-4 py-2 text-sm text-brand-dark hover:bg-brand-light">My Orders</Link>
                  <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-brand-light">Logout</button>
                </div>
              </div>
            ) : (
              <Link href="/account/login" className="text-brand-dark hover:text-brand-accent transition-colors" title="Login">
                <User className="w-5 h-5" />
              </Link>
            )}

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-1.5 text-brand-dark hover:text-brand-accent transition-colors"
              aria-label="Open Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand-accent text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {totalCartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-brand-dark hover:text-brand-accent transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-light border-b border-brand-sand px-4 pt-2 pb-4 space-y-2 animate-fadeIn">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-semibold text-brand-dark hover:bg-brand-sand/35"
            >
              {cat.name}
            </Link>
          ))}
          <div className="border-t border-brand-sand pt-4 mt-2 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-brand-gold bg-brand-accent/5 px-3 py-1.5 rounded-full border border-brand-gold/10 text-xs font-semibold self-start">
              <Star className="w-4 h-4 fill-current" />
              <span>100-Night Trial</span>
            </div>
            {user ? (
              <>
                <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-base font-semibold text-brand-dark">My Profile</Link>
                <Link href="/account/orders" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-base font-semibold text-brand-dark">My Orders</Link>
                <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-base font-semibold text-red-600">Logout</button>
              </>
            ) : (
              <Link href="/account/login" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-base font-semibold text-brand-dark hover:bg-brand-sand/35">Login / Register</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
