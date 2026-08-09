import React from 'react';
import ProductForm from '../ProductForm';

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800">
        <h1 className="text-xl font-black">Catalog Creator</h1>
        <p className="text-xs text-slate-400 mt-1">
          Create and publish a premium mattress model. Complete all required basic details and pricing size matrix.
        </p>
      </div>

      <ProductForm />
    </div>
  );
}
