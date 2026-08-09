"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Layers,
  BedDouble,
  ShoppingBag,
  MessageSquare,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  User
} from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [adminName, setAdminName] = useState('Administrator');
  const [mobileOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('mattress_admin_user');
    if (raw) {
      try {
        const u = JSON.parse(raw);
        setAdminName(u.name);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth?logout=true', { method: 'POST' });
      localStorage.removeItem('mattress_admin_user');
      router.push('/login');
    } catch (e) {
      console.error(e);
    }
  };

  const navLinks = [
    { name: 'Dashboard Metrics', href: '/', icon: LayoutDashboard },
    { name: 'Category Manager', href: '/categories', icon: Layers },
    { name: 'Product Catalog', href: '/products', icon: BedDouble },
    { name: 'Order Processing', href: '/orders', icon: ShoppingBag },
    { name: 'Review Moderation', href: '/reviews', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-400 border-r border-slate-800">
        <div className="h-16 px-6 flex items-center border-b border-slate-800 bg-slate-950">
          <span className="text-lg font-black text-white flex items-center gap-2 tracking-tight">
            <ShieldCheck className="w-5 h-5 text-indigo-400" /> Control Panel
          </span>
        </div>

        <div className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                    : 'hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs font-bold text-slate-300">
          <div className="flex items-center gap-2 truncate max-w-[140px]">
            <div className="h-7 w-7 rounded-lg bg-indigo-600/10 text-indigo-400 border border-indigo-500/10 flex items-center justify-center text-xs">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="truncate">{adminName}</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 hover:text-red-400 transition-colors"
            title="Logout Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col min-h-screen overflow-hidden">

        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shadow-sm lg:shadow-none z-10">
          <button
            onClick={() => setMobileMenuOpen(!mobileOpen)}
            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="hidden lg:block text-xs font-black text-slate-400 uppercase tracking-widest">
            Logged in: <span className="text-slate-600">{adminName}</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-slate-500 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Live Status
          </div>
        </header>

        {/* Mobile menu panel */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-30 flex">
            <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
            <aside className="relative flex flex-col w-64 bg-slate-900 text-slate-400 z-10 animate-slideIn">
              <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800 bg-slate-950">
                <span className="text-lg font-black text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" /> Control
                </span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 px-4 py-6 space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                          : 'hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            </aside>
          </div>
        )}

        {/* Dynamic Inner views page wrapper */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {children}
        </main>
      </div>

    </div>
  );
}
