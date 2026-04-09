import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import type { User } from '~/types';

const config = useRuntimeConfig();
const SECRET_KEY = config.secretKey || 'tree-hole-secret-key-2024';
const COOKIE_NAME = 'auth_token';

const key = new TextEncoder().encode(SECRET_KEY);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<string> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);

  return token;
}

export async function verifySession(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, key);
    return payload as { userId: string };
  } catch {
    return null;
  }
}

export async function getCurrentUser(event: any): Promise<User | null> {
  const token = getCookie(event, COOKIE_NAME);

  if (!token) return null;

  const session = await verifySession(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, username: true, nickname: true, createdAt: true },
  });

  return user;
}

export async function requireAuth(event: any): Promise<User> {
  const user = await getCurrentUser(event);
  if (!user) {
    throw createError({
      statusCode: 401,
      message: '请先登录'
    });
  }
  return user;
}

export async function setAuthCookie(event: any, token: string): Promise<void> {
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });
}

export async function removeAuthCookie(event: any): Promise<void> {
  deleteCookie(event, COOKIE_NAME);
}
