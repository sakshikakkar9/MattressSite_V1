import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import * as crypto from 'crypto';

function hashPassword(password: string): string {
  const salt = 'mattress_salt';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, email, name, address, paymentId, userId } = body;

    if (!items || items.length === 0 || !email || !name || !address) {
      return NextResponse.json({ error: 'Missing required checkout information.' }, { status: 400 });
    }

    let orderUserId = userId;

    if (!orderUserId) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        orderUserId = existingUser.id;
      } else {
        const guestPasswordHash = hashPassword(crypto.randomBytes(8).toString('hex'));
        const newUser = await prisma.user.create({
          data: {
            email,
            name,
            passwordHash: guestPasswordHash,
            role: 'customer',
          },
        });
        orderUserId = newUser.id;
      }
    }

    let totalAmount = 0;
    const orderItemsToCreate: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json({ error: `Product ${item.name} not found.` }, { status: 400 });
      }

      if (product.stock < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for ${product.name}.` }, { status: 400 });
      }

      const itemTotal = item.price * item.quantity;
      totalAmount += itemTotal;

      orderItemsToCreate.push({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
        priceAtPurchase: item.price,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: orderUserId,
          status: 'PAID',
          totalAmount,
          shippingAddress: address,
          paymentId: paymentId || `ch_mock_${crypto.randomBytes(8).toString('hex')}`,
          items: {
            create: orderItemsToCreate,
          },
        },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newOrder;
    });

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error: any) {
    console.error('Checkout API Error:', error);
    return NextResponse.json({ error: error.message || 'An error occurred during checkout.' }, { status: 500 });
  }
}
