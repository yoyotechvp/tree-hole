import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'
import { serialize } from 'cookie'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'
const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(userId: number): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): { userId: number } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number }
  } catch (error) {
    return null
  }
}

export function createAuthResponse(userId: number, message: string) {
  const token = generateToken(userId)
  const cookie = serialize('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
    sameSite: 'lax'
  })

  return NextResponse.json(
    { message },
    {
      headers: {
        'Set-Cookie': cookie
      }
    }
  )
}

export function createLogoutResponse() {
  const cookie = serialize('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
    sameSite: 'lax'
  })

  return NextResponse.json(
    { message: 'Logged out successfully' },
    {
      headers: {
        'Set-Cookie': cookie
      }
    }
  )
}
