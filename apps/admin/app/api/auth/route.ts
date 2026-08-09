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
      const response = NextResponse.json({ success: true, message: 'Admin logged out successfully' });
      response.cookies.set('mattress_admin_session', '', {
        path: '/',
        expires: new Date(0),
        httpOnly: true,
      });
      return response;
    }

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Query user
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    // Verify role
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied. Non-admin account.' }, { status: 403 });
    }

    // Verify password hash
    const passwordHash = hashPassword(password);
    if (user.passwordHash !== passwordHash) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    // Generate JWT admin session
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '1d' } // shorter duration for admin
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

    // Set secure admin session cookie (disable secure on localhost for HTTP testing)
    response.cookies.set('mattress_admin_session', token, {
      path: '/',
      httpOnly: true,
      secure: false,
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error: any) {
    console.error('Admin Auth API Error:', error);
    return NextResponse.json({ error: error.message || 'Authentication failed.' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  // Check active session
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => c.trim().split('='))
    );
    const sessionToken = cookies['mattress_admin_session'];

    if (!sessionToken) {
      return NextResponse.json({ error: 'No active session found.' }, { status: 401 });
    }

    const decoded: any = jwt.verify(sessionToken, JWT_SECRET);

    if (decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Invalid role session.' }, { status: 403 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Session verification failed.' }, { status: 401 });
  }
}
