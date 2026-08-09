import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

function isAuthorized(request: Request): boolean {
  const secretHeader = request.headers.get('x-revalidate-secret');
  const { searchParams } = new URL(request.url);
  const secretParam = searchParams.get('secret');
  const expectedSecret = process.env.REVALIDATE_SECRET || 'mattress_revalidate_secret_key_2026';

  return (secretHeader === expectedSecret) || (secretParam === expectedSecret);
}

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

    if (!isAuthorized(request)) {
      return NextResponse.json({ error: 'Unauthorized: Invalid revalidation secret' }, { status: 401 });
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
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized: Invalid revalidation secret' }, { status: 401 });
  }

  try {
    revalidatePath('/', 'layout');
    revalidatePath('/category/[slug]', 'page');
    revalidatePath('/product/[slug]', 'page');
    return NextResponse.json({ revalidated: true, message: 'Storefront cache revalidated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
