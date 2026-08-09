import { NextResponse } from 'next/server';
import { prisma } from '@mattress/db';
import * as crypto from 'crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mattress_jwt_secret_phrase';

function hashPassword(password: string): string {
  const salt = 'mattress_salt';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isLogout = searchParams.get('logout') === 'true';

    // Handle logout
    if (isLogout) {
      const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
      response.cookies.set('mattress_session', '', {
        path: '/',
        expires: new Date(0),
        httpOnly: true,
      });
      return response;
    }

    const body = await request.json();
    const { action, email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (action === 'signup') {
      if (!name) {
        return NextResponse.json({ error: 'Name is required for signup.' }, { status: 400 });
      }

      const existing = await prisma.user.findUnique({
        where: { email: cleanEmail },
      });

      if (existing) {
        return NextResponse.json({ error: 'A user with this email already exists.' }, { status: 400 });
      }

      const passwordHash = hashPassword(password);
      const user = await prisma.user.create({
        data: {
          email: cleanEmail,
          name,
          passwordHash,
          role: 'customer',
        },
      });

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const response = NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });

      response.cookies.set('mattress_session', token, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    } else if (action === 'login') {
      const user = await prisma.user.findUnique({
        where: { email: cleanEmail },
      });

      if (!user) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
      }

      const passwordHash = hashPassword(password);
      if (user.passwordHash !== passwordHash) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const response = NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });

      response.cookies.set('mattress_session', token, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    console.error('Auth API Error:', error);
    return NextResponse.json({ error: error.message || 'Authentication failed.' }, { status: 500 });
  }
}
