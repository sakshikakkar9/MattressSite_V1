"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Plus, Trash2, Loader2,
  CheckCircle2, AlertCircle, Upload, Eye
} from 'lucide-react';

interface SizeRow {
  size: string;
  regularPrice: string;
  discountPrice: string;
  error?: string;
  warning?: string;
}

interface ImageInput {
  url: string;
  altText: string;
  sortOrder: number;
}

interface ProductFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export default function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [firmnessLevel, setFirmnessLevel] = useState('Medium');
  const [material, setMaterial] = useState('Memory Foam');
  const [stock, setStock] = useState('50');
  const [warrantyYears, setWarrantyYears] = useState('10');
  const [trialNights, setTrialNights] = useState('100');
  const [isActive, setIsActive] = useState(true);

  // Size/Price Matrix State
  const [sizes, setSizes] = useState<SizeRow[]>([
    { size: 'Single', regularPrice: '14999', discountPrice: '' },
    { size: 'Queen', regularPrice: '24999', discountPrice: '' },
    { size: 'King', regularPrice: '29999', discountPrice: '' }
  ]);
  const [newSizeName, setNewSizeName] = useState('');

  // Image Gallery State
  const [images, setImages] = useState<ImageInput[]>([
    { url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80', altText: 'Primary mattress shot', sortOrder: 1 }
  ]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState('');

  // Submission / Status State
  const [submitting, setSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');
  const [createdSlug, setCreatedSlug] = useState('');

  // Currency helper formatting
  const formatINR = (value: string) => {
    if (!value) return '';
    const num = Number(value);
    if (isNaN(num)) return value;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(num);
  };

  // Helper to validate price inputs (reject negative/zero/non-numeric/2+ decimals)
  const validatePriceInput = (val: string): string | null => {
    if (!val) return null; // optional fields
    const num = Number(val);
    if (isNaN(num)) {
      return 'Price must be a valid number.';
    }
    if (num <= 0) {
      return 'Price must be strictly positive (greater than 0).';
    }
    if (val.includes('.')) {
      const decimals = val.split('.')[1];
      if (decimals.length > 2) {
        return 'Price cannot have more than 2 decimal places.';
      }
    }
    return null;
  };

  // Get pricing warnings (under 1,000 or over 5,00,000)
  const getPriceWarning = (val: string): string | null => {
    if (!val) return null;
    const num = Number(val);
    if (num > 0 && num < 1000) {
      return 'Warning: Price is unusually low (under ₹1,000). Is this a typo?';
    }
    if (num > 500000) {
      return 'Warning: Price is unusually high (over ₹5,00,000). Is this a typo?';
    }
    return null;
  };

  // Fetch live Category data on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
          if (data.categories && data.categories.length > 0 && !categoryId) {
            setCategoryId(data.categories[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      } finally {
        setLoadingCategories(false);
      }
    };
    loadCategories();
  }, []);

  // Set initial form values if editing
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setSlug(initialData.slug || '');
      setCategoryId(initialData.categoryId || '');
      setDescription(initialData.description || '');
      setFirmnessLevel(initialData.firmnessLevel || 'Medium');
      setMaterial(initialData.material || 'Memory Foam');
      setStock(String(initialData.stock || '50'));
      setWarrantyYears(String(initialData.warrantyYears || '10'));
      setTrialNights(String(initialData.trialNights || '100'));
      setIsActive(initialData.isActive !== false);

      if (Array.isArray(initialData.sizeOptions) && initialData.sizeOptions.length > 0) {
        // Re-construct regularPrice and discountPrice from stored JSON
        const mappedSizes = initialData.sizeOptions.map((opt: any) => {
          const hasDiscount = initialData.discountPrice !== null && initialData.basePrice !== null;
          let regularPrice = String(opt.price);
          let discountPrice = '';

          // If there is a discount price stored at the individual option level, prefer that
          if (opt.discountPrice !== undefined && opt.discountPrice !== null) {
            discountPrice = String(opt.price);
            regularPrice = String(opt.regularPrice || opt.price);
          } else if (hasDiscount) {
            // Otherwise compute proportional original regular price
            const ratio = Number(initialData.basePrice) / Number(initialData.discountPrice);
            regularPrice = String(Math.round(Number(opt.price) * ratio));
            discountPrice = String(opt.price);
          }

          return {
            size: opt.size,
            regularPrice,
            discountPrice
          };
        });
        setSizes(mappedSizes);
      }

      if (Array.isArray(initialData.images)) {
        setImages(initialData.images);
      }
    }
  }, [initialData]);

  // Handle single size input edits and inline validations
  const handleSizePriceChange = (index: number, field: 'regularPrice' | 'discountPrice', value: string) => {
    const updated = [...sizes];
    updated[index][field] = value;

    // Run inline validation
    const regError = validatePriceInput(updated[index].regularPrice);
    const discError = validatePriceInput(updated[index].discountPrice);

    let errorMsg = regError || discError || '';

    // Validate discountPrice < regularPrice
    if (!errorMsg && updated[index].regularPrice && updated[index].discountPrice) {
      if (Number(updated[index].discountPrice) >= Number(updated[index].regularPrice)) {
        errorMsg = 'Discount price must be strictly less than the regular price.';
      }
    }

    updated[index].error = errorMsg;

    // Run inline warning sanity checks
    const regWarn = getPriceWarning(updated[index].regularPrice);
    const discWarn = getPriceWarning(updated[index].discountPrice);
    updated[index].warning = regWarn || discWarn || '';

    setSizes(updated);
  };

  // Add new size option to matrix
  const handleAddSizeRow = () => {
    if (!newSizeName.trim()) return;
    if (sizes.some(s => s.size.toLowerCase() === newSizeName.trim().toLowerCase())) {
      setGlobalError('Size name already exists in the matrix.');
      return;
    }
    setSizes([...sizes, { size: newSizeName.trim(), regularPrice: '', discountPrice: '' }]);
    setNewSizeName('');
  };

  // Remove size option from matrix
  const handleRemoveSizeRow = (idx: number) => {
    setSizes(sizes.filter((_, i) => i !== idx));
  };

  // Handle image upload and append
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setImageError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setImages([...images, { url: data.url, altText: name || 'Mattress shot', sortOrder: images.length + 1 }]);
      } else {
        setImageError(data.error || 'Failed to upload image.');
      }
    } catch (err) {
      setImageError('Connection failed while uploading.');
    } finally {
      setUploading(false);
    }
  };

  // Remove image
  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  // Submit form handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    setFieldErrors({});
    setSuccess('');

    // --- CLIENT SIDE SUBMISSION VALIDATIONS ---
    const activeSizes = sizes.filter(s => s.regularPrice);
    if (activeSizes.length === 0) {
      setGlobalError('At least one size option must have a price set.');
      return;
    }

    // Check if any size option has unresolved validation errors
    const firstInvalidSize = sizes.find(s => s.error);
    if (firstInvalidSize) {
      setGlobalError(`Please fix the errors in size "${firstInvalidSize.size}" before saving.`);
      return;
    }

    setSubmitting(true);

    try {
      // Map sizeOptions payload for API
      // DB expects "price" to be the selling price (discount if set, otherwise regular)
      const mappedSizeOptions = activeSizes.map(s => ({
        size: s.size,
        price: s.discountPrice ? Number(s.discountPrice) : Number(s.regularPrice),
        regularPrice: Number(s.regularPrice),
        discountPrice: s.discountPrice ? Number(s.discountPrice) : null
      }));

      // Calculate matching basePrice and discountPrice for the main product model
      const basePrice = Number(activeSizes[0].regularPrice);
      const discountPrice = activeSizes[0].discountPrice ? Number(activeSizes[0].discountPrice) : null;

      const payload = {
        id: isEdit ? initialData.id : undefined,
        name,
        slug,
        categoryId,
        description,
        firmnessLevel,
        material,
        sizeOptions: mappedSizeOptions,
        basePrice,
        discountPrice,
        stock: Number(stock),
        warrantyYears: Number(warrantyYears),
        trialNights: Number(trialNights),
        isActive,
        images
      };

      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && (data.success || data.product)) {
        setSuccess(isEdit ? 'Product updated successfully!' : 'Product created successfully!');
        setCreatedSlug(slug);
        if (!isEdit) {
          // Reset form on new creation
          setName('');
          setSlug('');
          setDescription('');
          setSizes([
            { size: 'Single', regularPrice: '14999', discountPrice: '' },
            { size: 'Queen', regularPrice: '24999', discountPrice: '' },
            { size: 'King', regularPrice: '29999', discountPrice: '' }
          ]);
        }
      } else {
        // Handle server-side errors
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setGlobalError(data.error || 'Server validation failed.');
      }
    } catch (err) {
      console.error(err);
      setGlobalError('Connection failure.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Back link */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <Link
          href="/products"
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products List
        </Link>
        <h1 className="text-base font-black text-slate-800">
          {isEdit ? 'Update Selected Model' : 'Add New Mattress Model'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs text-slate-700">

        {/* Basic Fields */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xs uppercase font-black tracking-wider text-slate-500 border-b border-slate-50 pb-2">
            Basic Catalog Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Product Title</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEdit) {
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                placeholder="Emma Luxury Hybrid Mattress"
              />
              {fieldErrors.name && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">URL Slug</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-indigo-600 text-xs"
                placeholder="emma-luxury-hybrid"
              />
              {fieldErrors.slug && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.slug}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Category Collection</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-xs"
              >
                {loadingCategories ? (
                  <option>Loading categories...</option>
                ) : (
                  categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))
                )}
              </select>
              {fieldErrors.categoryId && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.categoryId}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Material Specification</label>
              <input
                type="text"
                required
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                placeholder="Memory Foam / Organic Latex"
              />
              {fieldErrors.material && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.material}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Firmness Level</label>
              <input
                type="text"
                required
                value={firmnessLevel}
                onChange={(e) => setFirmnessLevel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                placeholder="Medium / Firm"
              />
              {fieldErrors.firmnessLevel && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.firmnessLevel}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-black text-slate-400">Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
              placeholder="Detailed explanation of mattress layers, specs, and sleep comfort benefits."
            />
            {fieldErrors.description && (
              <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.description}</p>
            )}
          </div>
        </div>

        {/* Size/Price Matrix */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <h2 className="text-xs uppercase font-black tracking-wider text-slate-500">
              Size & Pricing Matrix
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Super King"
                value={newSizeName}
                onChange={(e) => setNewSizeName(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-[10px]"
              />
              <button
                type="button"
                onClick={handleAddSizeRow}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold flex items-center gap-1 text-[10px]"
              >
                <Plus className="w-3 h-3" /> Add Size
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {sizes.map((row, idx) => (
              <div key={idx} className="border border-slate-100 rounded-xl p-4 bg-slate-50/40 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">{row.size} Size</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSizeRow(idx)}
                    className="text-red-500 hover:text-red-600 text-[10px] font-bold"
                  >
                    Delete Row
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-slate-400">Regular Price (INR)</label>
                    <input
                      type="text"
                      value={row.regularPrice}
                      onChange={(e) => handleSizePriceChange(idx, 'regularPrice', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                      placeholder="e.g. 15000"
                    />
                    {row.regularPrice && (
                      <p className="text-[10px] text-slate-400 font-semibold">
                        Formatted: <span className="font-extrabold text-indigo-600">{formatINR(row.regularPrice)}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-slate-400">Discount Price (INR, Optional)</label>
                    <input
                      type="text"
                      value={row.discountPrice}
                      onChange={(e) => handleSizePriceChange(idx, 'discountPrice', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-red-600"
                      placeholder="e.g. 12000"
                    />
                    {row.discountPrice && (
                      <p className="text-[10px] text-slate-400 font-semibold">
                        Formatted: <span className="font-extrabold text-red-600">{formatINR(row.discountPrice)}</span>
                      </p>
                    )}
                  </div>
                </div>

                {row.error && (
                  <p className="text-[10px] text-red-500 font-bold">⚠ {row.error}</p>
                )}
                {row.warning && (
                  <p className="text-[10px] text-amber-500 font-bold">⚠ {row.warning}</p>
                )}
              </div>
            ))}
          </div>
          {fieldErrors.sizeOptions && (
            <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.sizeOptions}</p>
          )}
        </div>

        {/* Logistics Fields */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xs uppercase font-black tracking-wider text-slate-500 border-b border-slate-50 pb-2">
            Logistics & Trial Terms
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Stock Count</label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                placeholder="50"
              />
              {fieldErrors.stock && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.stock}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Warranty Years</label>
              <input
                type="number"
                required
                value={warrantyYears}
                onChange={(e) => setWarrantyYears(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                placeholder="10"
              />
              {fieldErrors.warrantyYears && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.warrantyYears}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-400">Trial Nights</label>
              <input
                type="number"
                required
                value={trialNights}
                onChange={(e) => setTrialNights(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                placeholder="100"
              />
              {fieldErrors.trialNights && (
                <p className="text-[10px] text-red-500 font-bold mt-1">⚠ {fieldErrors.trialNights}</p>
              )}
            </div>
          </div>
        </div>

        {/* Photography Gallery */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xs uppercase font-black tracking-wider text-slate-500 border-b border-slate-50 pb-2">
            Photography Gallery
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <div key={idx} className="border border-slate-200 rounded-xl p-2 bg-slate-50 relative group">
                <div className="aspect-[4/3] flex items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-100">
                  <img src={img.url} alt={img.altText} className="max-h-full max-w-full object-contain" />
                </div>
                <p className="text-[9px] text-slate-400 mt-1.5 truncate font-mono">{img.url}</p>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-3 right-3 p-1 bg-red-100 hover:bg-red-200 text-red-600 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <div className="border border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2 bg-slate-50/30">
              <Upload className="w-6 h-6 text-slate-400" />
              <label className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer">
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <p className="text-[9px] text-slate-400">PNG, JPG, WEBP</p>
            </div>
          </div>
          {imageError && (
            <p className="text-[10px] text-red-500 font-bold">⚠ {imageError}</p>
          )}
        </div>

        {/* Active Toggle */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
          />
          <label htmlFor="isActive" className="text-xs font-bold text-slate-700 cursor-pointer select-none">
            Publish Product (Make immediately visible on User Storefront)
          </label>
        </div>

        {/* Submit Alerts & Controls */}
        {globalError && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl font-bold text-xs flex gap-2 items-center">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl font-bold text-xs space-y-2">
            <div className="flex gap-2 items-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{success}</span>
            </div>
            <div className="pt-2 border-t border-emerald-200 flex items-center gap-2">
              <span className="text-slate-500 font-normal">Check live item:</span>
              <a
                href={`http://localhost:3000/product/${createdSlug || slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-bold text-[11px]"
              >
                <Eye className="w-3.5 h-3.5" /> View on Storefront
              </a>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Link
            href="/products"
            className="py-2.5 px-5 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors text-xs"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl transition-colors flex items-center gap-1.5 text-xs"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isEdit ? (
              'Update Product'
            ) : (
              'Create Product'
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
