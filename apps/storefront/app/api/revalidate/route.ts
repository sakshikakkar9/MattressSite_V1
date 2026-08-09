import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categoriesOnly = searchParams.get('categories') === 'true';

  try {
    if (categoriesOnly) {
      const categories = await prisma.category.findMany({
        orderBy: { sortOrder: 'asc' },
        select: { id: true, name: true, slug: true }
      });
      return NextResponse.json(categories);
    }

    revalidatePath('/', 'layout');
    revalidatePath('/category/[slug]', 'page');
    revalidatePath('/product/[slug]', 'page');

    return NextResponse.json({ revalidated: true, now: Date.now() });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/category/[slug]', 'page');
    revalidatePath('/product/[slug]', 'page');
    return NextResponse.json({ revalidated: true, message: 'Storefront cache revalidated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
