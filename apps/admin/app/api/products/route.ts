import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import { triggerStorefrontRevalidateServer } from '../../../lib/revalidate';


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
    const {
      name,
      slug,
      categoryId,
      description,
      firmnessLevel,
      material,
      sizeOptions,
      basePrice,
      discountPrice,
      stock,
      warrantyYears,
      trialNights,
      isActive,
      images
    } = body;

    if (!name || !slug || !categoryId || !description || !basePrice) {
      return NextResponse.json({ error: 'Missing required product fields.' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().trim();

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({
      where: { slug: cleanSlug },
    });

    if (existing) {
      return NextResponse.json({ error: 'A product with this slug already exists.' }, { status: 400 });
    }

    // Parse size options safely (JSON format)
    const formattedSizeOptions = Array.isArray(sizeOptions) ? sizeOptions : [];

    const product = await prisma.product.create({
      data: {
        name,
        slug: cleanSlug,
        categoryId,
        description,
        firmnessLevel: firmnessLevel || 'Medium',
        material: material || 'Foam',
        sizeOptions: formattedSizeOptions as any,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: Number(stock) || 0,
        warrantyYears: Number(warrantyYears) || 10,
        trialNights: Number(trialNights) || 100,
        isActive: isActive !== false,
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
            sortOrder: Number(img.sortOrder) || 0
          }
        });
      }
    }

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
    const {
      id,
      name,
      slug,
      categoryId,
      description,
      firmnessLevel,
      material,
      sizeOptions,
      basePrice,
      discountPrice,
      stock,
      warrantyYears,
      trialNights,
      isActive,
      images
    } = body;

    if (!id || !name || !slug || !categoryId || !description || !basePrice) {
      return NextResponse.json({ error: 'Missing required parameters.' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().trim();

    // Check slug uniqueness on other products
    const existing = await prisma.product.findFirst({
      where: {
        slug: cleanSlug,
        NOT: { id },
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'A product with this slug already exists.' }, { status: 400 });
    }

    const formattedSizeOptions = Array.isArray(sizeOptions) ? sizeOptions : [];

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        slug: cleanSlug,
        categoryId,
        description,
        firmnessLevel: firmnessLevel || 'Medium',
        material: material || 'Foam',
        sizeOptions: formattedSizeOptions as any,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: Number(stock) || 0,
        warrantyYears: Number(warrantyYears) || 10,
        trialNights: Number(trialNights) || 100,
        isActive: isActive !== false,
      },
    });

    // Handle images: Simple sync logic (clear existing and re-insert)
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
            sortOrder: Number(img.sortOrder) || 0
          }
        });
      }
    }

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

    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
