import { jwtVerify, SignJWT } from 'jose';
import { type User } from '@prisma/client';

const JWT_SECRET = new TextEncoder().encode(process.env.NUXT_JWT_SECRET || 'your-secret-key-change-in-production');

export async function generateToken(user: Omit<User, 'password'>) {
  return await new SignJWT({ userId: user.id, username: user.username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { userId: string; username: string };
  } catch {
    return null;
  }
}

export async function getCurrentUser(event: any) {
  const token = getCookie(event, 'auth_token');
  if (!token) return null;
  
  const payload = await verifyToken(token);
  if (!payload) return null;
  
  return payload;
}
