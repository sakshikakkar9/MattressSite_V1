import React from 'react';
import { prisma } from '@mattress/db';
import { notFound } from 'next/navigation';
import ProductForm from '../../ProductForm';

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { sortOrder: 'asc' }
      }
    }
  });

  if (!product) {
    return notFound();
  }

  // Format Decimal basePrice / discountPrice to serializable numbers for Client Component
  const formattedProduct = {
    ...product,
    basePrice: Number(product.basePrice),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    images: product.images.map(img => ({
      url: img.url,
      altText: img.altText || '',
      sortOrder: img.sortOrder
    }))
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800">
        <h1 className="text-xl font-black">Catalog Modifier</h1>
        <p className="text-xs text-slate-400 mt-1 font-medium">
          Modifying &quot;{product.name}&quot;. Update specs, sizes, custom prices or publish settings.
        </p>
      </div>

      <ProductForm initialData={formattedProduct} isEdit={true} />
    </div>
  );
}
