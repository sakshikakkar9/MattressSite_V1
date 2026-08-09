import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import { triggerStorefrontRevalidateServer } from '../../../lib/revalidate';
import { z } from 'zod';

const sizeOptionSchema = z.object({
  size: z.string().min(1, 'Size name is required.'),
  price: z.number().positive('Price must be greater than 0.'),
  regularPrice: z.number().positive('Regular price must be greater than 0.'),
  discountPrice: z.number().positive('Discount price must be greater than 0.').nullable().optional(),
}).superRefine((data, ctx) => {
  const regStr = String(data.regularPrice);
  if (regStr.includes('.')) {
    const decimals = regStr.split('.')[1];
    if (decimals.length > 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['regularPrice'],
        message: 'Price cannot have more than 2 decimal places.'
      });
    }
  }

  if (data.discountPrice !== null && data.discountPrice !== undefined) {
    const discStr = String(data.discountPrice);
    if (discStr.includes('.')) {
      const decimals = discStr.split('.')[1];
      if (decimals.length > 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['discountPrice'],
          message: 'Price cannot have more than 2 decimal places.'
        });
      }
    }

    if (data.discountPrice >= data.regularPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountPrice'],
        message: 'Discount price must be strictly less than the regular price.'
      });
    }
  }
});

const productInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Product title is required.'),
  slug: z.string().min(1, 'Slug is required.'),
  categoryId: z.string().min(1, 'Category selection is required.'),
  description: z.string().min(1, 'Description is required.'),
  firmnessLevel: z.string().min(1, 'Firmness level is required.'),
  material: z.string().min(1, 'Material is required.'),
  stock: z.number().int('Stock must be an integer.').nonnegative('Stock cannot be negative.'),
  warrantyYears: z.number().positive('Warranty years must be positive.'),
  trialNights: z.number().positive('Trial nights must be positive.'),
  isActive: z.boolean().default(true),
  sizeOptions: z.array(sizeOptionSchema).min(1, 'At least one size option is required.'),
  images: z.array(z.object({
    url: z.string().min(1, 'Image URL is required.'),
    altText: z.string().optional(),
    sortOrder: z.number().default(1)
  })).optional()
});

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: {
          select: { name: true }
        },
        images: {
          orderBy: { sortOrder: 'asc' }
        }
      }
    });
    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Zod schema validation
    const validation = productInputSchema.safeParse(body);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      return NextResponse.json({
        error: 'Validation failed. Please correct the highlighted fields.',
        fieldErrors
      }, { status: 400 });
    }

    const {
      name,
      slug,
      categoryId,
      description,
      firmnessLevel,
      material,
      sizeOptions,
      stock,
      warrantyYears,
      trialNights,
      isActive,
      images
    } = validation.data;

    const cleanSlug = slug.toLowerCase().trim();

    // Compute basePrice and discountPrice dynamically from sizeOptions
    const basePrice = sizeOptions[0].regularPrice;
    const discountPrice = sizeOptions[0].discountPrice || null;

    // 2. Validate Slug Uniqueness before database creation
    const existing = await prisma.product.findUnique({
      where: { slug: cleanSlug },
    });

    if (existing) {
      return NextResponse.json({
        error: 'Validation failed.',
        fieldErrors: { slug: 'This URL slug is already in use by another product.' }
      }, { status: 400 });
    }

    // 3. Save to Database
    const product = await prisma.product.create({
      data: {
        name,
        slug: cleanSlug,
        categoryId,
        description,
        firmnessLevel,
        material,
        sizeOptions: sizeOptions as any,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: Number(stock),
        warrantyYears: Number(warrantyYears),
        trialNights: Number(trialNights),
        isActive,
      },
    });

    // Create product images if any
    if (Array.isArray(images) && images.length > 0) {
      for (const img of images) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: img.url,
            altText: img.altText || product.name,
            sortOrder: Number(img.sortOrder) || 1
          }
        });
      }
    }

    // Trigger Serverless Storefront Revalidation (Async)
    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error('Product Creation Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    // 1. Zod schema validation
    const validation = productInputSchema.safeParse(body);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      return NextResponse.json({
        error: 'Validation failed. Please correct the highlighted fields.',
        fieldErrors
      }, { status: 400 });
    }

    const {
      id,
      name,
      slug,
      categoryId,
      description,
      firmnessLevel,
      material,
      sizeOptions,
      stock,
      warrantyYears,
      trialNights,
      isActive,
      images
    } = validation.data;

    if (!id) {
      return NextResponse.json({ error: 'Missing product ID for update operation.' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().trim();

    // Compute basePrice and discountPrice dynamically from sizeOptions
    const basePrice = sizeOptions[0].regularPrice;
    const discountPrice = sizeOptions[0].discountPrice || null;

    // 2. Validate Slug Uniqueness on other product records before DB modification
    const existing = await prisma.product.findFirst({
      where: {
        slug: cleanSlug,
        NOT: { id },
      },
    });

    if (existing) {
      return NextResponse.json({
        error: 'Validation failed.',
        fieldErrors: { slug: 'This URL slug is already in use by another product.' }
      }, { status: 400 });
    }

    // 3. Save updates to database
    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        slug: cleanSlug,
        categoryId,
        description,
        firmnessLevel,
        material,
        sizeOptions: sizeOptions as any,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: Number(stock),
        warrantyYears: Number(warrantyYears),
        trialNights: Number(trialNights),
        isActive,
      },
    });

    // Handle images sync: (clear existing and re-insert)
    if (Array.isArray(images)) {
      await prisma.productImage.deleteMany({
        where: { productId: id }
      });

      for (const img of images) {
        await prisma.productImage.create({
          data: {
            productId: id,
            url: img.url,
            altText: img.altText || product.name,
            sortOrder: Number(img.sortOrder) || 1
          }
        });
      }
    }

    // Trigger Serverless Storefront Revalidation (Async)
    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error('Product Edit Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID parameter is required.' }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id },
    });

    // Trigger Serverless Storefront Revalidation (Async)
    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
