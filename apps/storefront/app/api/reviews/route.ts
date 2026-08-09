import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, userId, rating, comment } = body;

    if (!productId || !userId || !rating || !comment) {
      return NextResponse.json({ error: 'Missing required review fields.' }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId,
        rating: Number(rating),
        comment,
        approved: false, // Default pending admin approval
      },
    });

    return NextResponse.json({ success: true, reviewId: review.id });
  } catch (error: any) {
    console.error('Review API Error:', error);
    return NextResponse.json({ error: error.message || 'An error occurred during review submission.' }, { status: 500 });
  }
}
