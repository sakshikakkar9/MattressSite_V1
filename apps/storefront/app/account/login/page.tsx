"use client";

import React, { useState } from 'react';
import { useStore } from '../../../components/context/StoreContext';
import { useRouter } from 'next/navigation';
import { Lock, Mail, User, Loader2, ArrowRight, Bed } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useStore();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isLogin ? 'login' : 'signup',
          email,
          password,
          name: isLogin ? undefined : name,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setUser(data.user);
        router.push('/account');
      } else {
        setError(data.error || 'Authentication failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('A connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-brand-light min-h-screen flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full space-y-8 bg-white border border-brand-sand/50 rounded-2xl p-8 sm:p-10 shadow-sm">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-xl bg-brand-accent/5 flex items-center justify-center text-brand-accent border border-brand-accent/10">
            <Bed className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-brand-dark">
            {isLogin ? 'Welcome back to EMMA' : 'Create Your Sleep Account'}
          </h2>
          <p className="text-xs text-gray-400">
            {isLogin ? 'Log in to track orders & view your trial status' : 'Sign up for a risk-free 100-night trial experience'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-gray-400" /> Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
                placeholder="e.g. Aditi Sharma"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
              placeholder="e.g. aditi@example.com"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gray-400" /> Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-brand-sand rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-accent"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-bold">
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-brand-accent hover:bg-brand-accent/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-75 disabled:cursor-not-allowed text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Processing...
              </>
            ) : (
              <>
                {isLogin ? 'Log In to My Sleep' : 'Sign Up & Start Trial'} <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggle */}
        <div className="text-center pt-2">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-xs text-brand-accent font-extrabold hover:underline"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Log In'}
          </button>
        </div>

      </div>
    </div>
  );
}
