import React from 'react';
import { prisma } from '@mattress/db';
import HeaderClient from './HeaderClient';

export default async function Header() {
  let categories: { id: string; name: string; slug: string }[] = [];

  try {
    categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });
  } catch (error) {
    console.error('Error fetching categories for header navigation:', error);
  }

  return <HeaderClient categories={categories} />;
}
