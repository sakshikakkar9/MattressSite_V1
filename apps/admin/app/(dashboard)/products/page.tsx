"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BedDouble, Plus, Edit2, Trash2, Loader2, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const resProducts = await fetch('/api/products');
      if (resProducts.ok) {
        const dataProducts = await resProducts.json();
        setProducts(dataProducts.products || []);
      } else {
        setError('Failed to load products.');
      }
    } catch (err) {
      console.error(err);
      setError('A connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to delete this product?')) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess('Product deleted successfully.');
        await loadData();
      } else {
        setError(data.error || 'Failed to delete product.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure on deletion.');
    }
  };

  return (
    <div className="space-y-8">

      {/* Page Title */}
      <div className="flex justify-between items-center bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BedDouble className="w-6 h-6 text-indigo-500" /> Product Catalog Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage your high-performance luxury mattress catalog. Add new entries or edit existing pricing matrix and specifications.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors text-slate-600 bg-white"
            title="Refresh listings"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/products/new"
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl font-bold text-xs flex gap-2 items-center">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-4 rounded-xl font-bold text-xs flex gap-2 items-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{success}</span>
        </div>
      )}

      {/* Products list table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
          Active Products ({products.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-xs text-slate-400">No products found in the database. Add your first mattress model now!</p>
            <Link
              href="/products/new"
              className="inline-flex py-2 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] font-bold"
            >
              Add First Product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Title / Category</th>
                  <th className="py-3 px-4">Starting Price / Material</th>
                  <th className="py-3 px-4 text-center">Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map((p) => {
                  const primaryImg = p.images && p.images.length > 0
                    ? p.images.sort((a: any, b: any) => a.sortOrder - b.sortOrder)[0].url
                    : '/images/placeholder-mattress.jpg';
                  const isLowStock = p.stock <= 5;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="h-10 w-12 border border-slate-100 rounded-lg p-0.5 bg-slate-50 flex items-center justify-center">
                          <img src={primaryImg} alt={p.name} className="max-h-full max-w-full object-contain" />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800 truncate max-w-[200px]">{p.name}</p>
                        <span className="inline-block mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
                          {p.category?.name || 'No Category'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-indigo-600">₹{Number(p.basePrice).toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{p.material}</p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-bold">
                          <span className={isLowStock ? 'text-amber-600' : 'text-slate-700'}>
                            {p.stock} units
                          </span>
                          {isLowStock && (
                            <div title="Low inventory level!">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right flex justify-end gap-2">
                        <Link
                          href={`/products/${p.id}/edit`}
                          className="p-1.5 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg bg-white text-slate-400 transition-all"
                          title="Edit Product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 border border-slate-200 hover:border-red-500 hover:text-red-600 rounded-lg bg-white text-slate-400 transition-all"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
