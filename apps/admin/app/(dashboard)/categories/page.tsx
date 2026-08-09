"use client";

import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit2, Trash2, Loader2, RefreshCw } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setReviewSuccess] = useState('');

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      } else {
        setError('Failed to load categories.');
      }
    } catch (err) {
      console.error(err);
      setError('A connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleEditClick = (cat: any) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setSortOrder(String(cat.sortOrder || 0));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setSortOrder('0');
  };

  const triggerStorefrontRevalidate = async () => {
    try {
      const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || 'http://localhost:3000';
      await fetch(`${storefrontUrl}/api/revalidate`, { method: 'POST', mode: 'no-cors' });
    } catch (e) {
      console.error('Revalidation request skipped:', e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setReviewSuccess('');
    setSubmitting(true);

    try {
      const isEdit = editingId !== null;
      const url = '/api/categories';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId || undefined,
          name,
          slug,
          description,
          sortOrder: Number(sortOrder),
        }),
      });

      const data = await res.json();

      if (res.ok && (data.success || data.category)) {
        setReviewSuccess(isEdit ? 'Category updated successfully!' : 'Category created successfully!');
        handleCancelEdit();
        await loadCategories();
        await triggerStorefrontRevalidate();
      } else {
        setError(data.error || 'An error occurred during submission.');
      }
    } catch (err) {
      console.error(err);
      setError('Network request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to delete this category? All associated products will be deleted!')) return;
    setError('');
    setReviewSuccess('');

    try {
      const res = await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success) {
        setReviewSuccess('Category deleted successfully.');
        await loadCategories();
        await triggerStorefrontRevalidate();
      } else {
        setError(data.error || 'Failed to delete category.');
      }
    } catch (err) {
      console.error(err);
      setError('Network deletion request failed.');
    }
  };

  return (
    <div className="space-y-8">

      {/* Title Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-indigo-500" /> Category Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">Add, update, or remove mattress categories of the e-commerce platform.</p>
        </div>
        <button
          onClick={loadCategories}
          className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 bg-white"
          title="Refresh listings"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Left Column: List table */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
            Active Categories ({categories.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          ) : categories.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">No categories found in the database. Add one on the right!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Slug</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-center">Sort Order</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{cat.name}</td>
                      <td className="py-3.5 px-4 text-indigo-600 font-mono">{cat.slug}</td>
                      <td className="py-3.5 px-4 text-slate-500 max-w-[200px] truncate">{cat.description || 'No description provided.'}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-700">{cat.sortOrder}</td>
                      <td className="py-3.5 px-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(cat)}
                          className="p-1.5 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg bg-white text-slate-400 transition-all"
                          title="Edit Category"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          className="p-1.5 border border-slate-200 hover:border-red-500 hover:text-red-600 rounded-lg bg-white text-slate-400 transition-all"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Add/Edit Form */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-500" />
            {editingId ? 'Edit Selected Category' : 'Create New Category'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">Category Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  // Auto slugify during new additions
                  if (!editingId) {
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="e.g. Memory Foam"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">URL Slug</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-indigo-600"
                placeholder="e.g. memory-foam"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">Sort Priority Order</label>
              <input
                type="number"
                required
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="0"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">Short Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Brief summary of category specifications."
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-[11px] font-bold">
                ⚠ {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-xl text-[11px] font-bold">
                ✓ {success}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="py-2.5 px-4 border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className={`py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 ${
                  editingId ? '' : 'col-span-2'
                }`}
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : editingId ? (
                  'Update'
                ) : (
                  'Create Category'
                )}
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
