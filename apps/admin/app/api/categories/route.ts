import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import { triggerStorefrontRevalidateServer } from '../../../lib/revalidate';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return NextResponse.json({ categories });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, slug, description, imageUrl, sortOrder } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required.' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().trim();

    // Check unique slug
    const existing = await prisma.category.findUnique({
      where: { slug: cleanSlug },
    });

    if (existing) {
      return NextResponse.json({ error: 'A category with this slug already exists.' }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug: cleanSlug,
        description,
        imageUrl: imageUrl || null,
        sortOrder: Number(sortOrder) || 0,
      },
    });

    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, category });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, slug, description, imageUrl, sortOrder } = body;

    if (!id || !name || !slug) {
      return NextResponse.json({ error: 'ID, name, and slug are required.' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().trim();

    // Check unique slug on other records
    const existing = await prisma.category.findFirst({
      where: {
        slug: cleanSlug,
        NOT: { id },
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'A category with this slug already exists.' }, { status: 400 });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug: cleanSlug,
        description,
        imageUrl: imageUrl || null,
        sortOrder: Number(sortOrder) || 0,
      },
    });

    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, category });
  } catch (error: any) {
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

    await prisma.category.delete({
      where: { id },
    });

    await triggerStorefrontRevalidateServer();

    return NextResponse.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
