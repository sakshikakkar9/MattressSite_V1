"use client";

import React, { useState, useEffect } from 'react';
import { BedDouble, Plus, Edit2, Trash2, Loader2, RefreshCw, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

interface SizeOption {
  size: string;
  price: number;
}

interface ImageInput {
  url: string;
  altText: string;
  sortOrder: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [firmnessLevel, setFirmnessLevel] = useState('Medium');
  const [material, setMaterial] = useState('Memory Foam');
  const [basePrice, setBasePrice] = useState('14999');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [warrantyYears, setWarrantyYears] = useState('10');
  const [trialNights, setTrialNights] = useState('100');
  const [isActive, setIsActive] = useState(true);

  // Size Options Matrix Editor state
  const [sizeOptions, setSizeOptions] = useState<SizeOption[]>([
    { size: 'Single', price: 14999 },
    { size: 'Queen', price: 24999 },
    { size: 'King', price: 29999 }
  ]);
  const [newSizeName, setNewSizeName] = useState('');
  const [newSizePrice, setNewSizePrice] = useState('');

  // Image inputs state
  const [images, setImages] = useState<ImageInput[]>([
    { url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80', altText: 'Primary mattress shot', sortOrder: 1 }
  ]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageUrlAlt] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const resProducts = await fetch('/api/products');
      const resCategories = await fetch('/api/categories');

      if (resProducts.ok && resCategories.ok) {
        const dataProducts = await resProducts.json();
        const dataCategories = await resCategories.json();
        setProducts(dataProducts.products || []);
        setCategories(dataCategories.categories || []);
        if (dataCategories.categories && dataCategories.categories.length > 0) {
          setCategoryId(dataCategories.categories[0].id);
        }
      } else {
        setError('Failed to load products or categories.');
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

  const handleAddSizeOption = () => {
    if (!newSizeName || !newSizePrice) return;
    setSizeOptions([...sizeOptions, { size: newSizeName, price: Number(newSizePrice) }]);
    setNewSizeName('');
    setNewSizePrice('');
  };

  const handleRemoveSizeOption = (idx: number) => {
    setSizeOptions(sizeOptions.filter((_, i) => i !== idx));
  };

  const handleAddImage = () => {
    if (!newImageUrl) return;
    setImages([...images, { url: newImageUrl, altText: newImageAlt || name, sortOrder: images.length + 1 }]);
    setNewImageUrl('');
    setNewImageUrlAlt('');
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleEditClick = (p: any) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setCategoryId(p.categoryId);
    setDescription(p.description);
    setFirmnessLevel(p.firmnessLevel);
    setMaterial(p.material);
    setBasePrice(String(p.basePrice));
    setDiscountPrice(p.discountPrice ? String(p.discountPrice) : '');
    setStock(String(p.stock));
    setWarrantyYears(String(p.warrantyYears));
    setTrialNights(String(p.trialNights));
    setIsActive(p.isActive);
    setSizeOptions(p.sizeOptions || []);
    setImages(p.images || []);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setFirmnessLevel('Medium');
    setMaterial('Memory Foam');
    setBasePrice('14999');
    setDiscountPrice('');
    setStock('50');
    setWarrantyYears('10');
    setTrialNights('100');
    setIsActive(true);
    setSizeOptions([
      { size: 'Single', price: 14999 },
      { size: 'Queen', price: 24999 },
      { size: 'King', price: 29999 }
    ]);
    setImages([
      { url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80', altText: 'Primary mattress shot', sortOrder: 1 }
    ]);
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
    setSuccess('');
    setSubmitting(true);

    if (sizeOptions.length === 0) {
      setError('Please add at least one Size/Pricing Option.');
      setSubmitting(false);
      return;
    }

    try {
      const isEdit = editingId !== null;
      const url = '/api/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId || undefined,
          name,
          slug,
          categoryId,
          description,
          firmnessLevel,
          material,
          sizeOptions,
          basePrice: Number(basePrice),
          discountPrice: discountPrice ? Number(discountPrice) : null,
          stock: Number(stock),
          warrantyYears: Number(warrantyYears),
          trialNights: Number(trialNights),
          isActive,
          images
        }),
      });

      const data = await res.json();

      if (res.ok && (data.success || data.product)) {
        setSuccess(isEdit ? 'Product updated successfully!' : 'Product created successfully!');
        handleCancelEdit();
        await loadData();
        await triggerStorefrontRevalidate();
      } else {
        setError(data.error || 'An error occurred submitting product details.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setSubmitting(false);
    }
  };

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
        await triggerStorefrontRevalidate();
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BedDouble className="w-6 h-6 text-indigo-500" /> Product Catalog Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1">Add, update, or customize product listings, descriptions, firmness options, and sizes.</p>
        </div>
        <button
          onClick={loadData}
          className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 bg-white"
          title="Refresh listings"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Left Column: List table */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
            Active Products ({products.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">No products found in the database. Add one on the right!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Title / Category</th>
                    <th className="py-3 px-4">Price / Material</th>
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
                          <p className="font-bold text-slate-800 truncate max-w-[150px]">{p.name}</p>
                          <span className="inline-block mt-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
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
                        <td className="py-3.5 px-4 text-right flex justify-end gap-2 mt-2">
                          <button
                            onClick={() => handleEditClick(p)}
                            className="p-1.5 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg bg-white text-slate-400 transition-all"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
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

        {/* Right Column: Form Editor */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 overflow-y-auto max-h-[85vh]">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-500" />
            {editingId ? 'Edit Selected Product' : 'Create New Product'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5 text-xs">

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Product Title</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingId) {
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Emma Luxury Hybrid Mattress"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">URL Slug</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-indigo-600"
                  placeholder="emma-luxury-hybrid"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Category Selection</label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Stock Inventory Count</label>
                <input
                  type="number"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Base Price (Starting)</label>
                <input
                  type="number"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-700"
                  placeholder="14999"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Discount Offer Price (Optional)</label>
                <input
                  type="number"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-red-600"
                  placeholder="12999"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Material Specification</label>
                <input
                  type="text"
                  required
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Memory Foam / Organic Latex"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Firmness Level</label>
                <input
                  type="text"
                  required
                  value={firmnessLevel}
                  onChange={(e) => setFirmnessLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Medium / Firm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Warranty (Years)</label>
                <input
                  type="number"
                  required
                  value={warrantyYears}
                  onChange={(e) => setWarrantyYears(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="10"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-slate-500">Trial Period (Nights)</label>
                <input
                  type="number"
                  required
                  value={trialNights}
                  onChange={(e) => setTrialNights(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">Product Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Detailed explanation of mattress layers and sleep benefits."
              />
            </div>

            {/* Sizes options editor */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <p className="text-[10px] uppercase font-black text-slate-600">Size & Pricing Matrix</p>

              <div className="space-y-2">
                {sizeOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2 text-xs">
                    <span className="font-bold text-slate-800">{opt.size}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-indigo-600">₹{Number(opt.price).toLocaleString('en-IN')}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSizeOption(idx)}
                        className="text-red-500 hover:text-red-600 font-bold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-12 gap-2 pt-1.5">
                <input
                  type="text"
                  placeholder="Size (e.g. Single)"
                  value={newSizeName}
                  onChange={(e) => setNewSizeName(e.target.value)}
                  className="col-span-5 px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newSizePrice}
                  onChange={(e) => setNewSizePrice(e.target.value)}
                  className="col-span-4 px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddSizeOption}
                  className="col-span-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* Product image URLs manager */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <p className="text-[10px] uppercase font-black text-slate-600">Product Photography Gallery</p>

              <div className="space-y-2">
                {images.map((img, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2 text-[10px]">
                    <span className="truncate max-w-[150px] font-mono text-slate-400">{img.url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="text-red-500 hover:text-red-600 font-bold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-1.5">
                <input
                  type="text"
                  placeholder="Image URL (Unsplash, local public, or Cloudinary)"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Alt Text (Optional)"
                    value={newImageAlt}
                    onChange={(e) => setNewImageUrlAlt(e.target.value)}
                    className="flex-grow px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold flex items-center justify-center gap-1 flex-shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Image
                  </button>
                </div>
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 h-4 w-4"
              />
              <label htmlFor="isActive" className="text-xs font-bold text-slate-700 cursor-pointer">
                Publish Product (Make immediately visible on User Storefront)
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl font-bold">
                ⚠ {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-xl font-bold flex gap-2 items-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="py-2.5 px-4 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className={`py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 ${
                  editingId ? '' : 'col-span-2'
                }`}
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : editingId ? (
                  'Update Product'
                ) : (
                  'Create Product'
                )}
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
