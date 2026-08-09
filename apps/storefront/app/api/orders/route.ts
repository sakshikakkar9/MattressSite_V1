import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mattress_jwt_secret_phrase';

export async function GET(request: Request) {
  try {
    // Read secure session cookie
    const cookieHeader = request.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => c.trim().split('='))
    );
    const sessionToken = cookies['mattress_session'];

    if (!sessionToken) {
      return NextResponse.json({ error: 'Unauthorized session.' }, { status: 401 });
    }

    // Decode session token
    const decoded: any = jwt.verify(sessionToken, JWT_SECRET);
    const userId = decoded.id;

    // Fetch user orders
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              }
            }
          }
        }
      }
    });

    return NextResponse.json({ orders });
  } catch (error: any) {
    console.error('Fetch Orders API Error:', error);
    return NextResponse.json({ error: error.message || 'An error occurred fetching orders.' }, { status: 500 });
  }
}
