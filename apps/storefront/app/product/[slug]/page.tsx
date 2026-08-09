import React from 'react';
import { prisma } from '@mattress/db';
import { notFound } from 'next/navigation';
import ProductDetailsClient from '../../../components/product/ProductDetailsClient';

export const revalidate = 0; // Disable caching for real-time sync with admin

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { sortOrder: 'asc' }
      },
      category: {
        select: {
          name: true,
          slug: true,
        }
      },
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              name: true,
            }
          }
        }
      }
    }
  });

  if (!product) {
    return notFound();
  }

  const formattedProduct = {
    ...product,
    basePrice: Number(product.basePrice),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    sizeOptions: (product.sizeOptions as any[]) || [],
    reviews: product.reviews.map(r => ({
      ...r,
      createdAt: r.createdAt.toISOString()
    }))
  };

  return <ProductDetailsClient product={formattedProduct} />;
}
