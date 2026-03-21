import { getIronSession, IronSession } from 'iron-session'
import { cookies } from 'next/headers'

export interface SessionData {
  userId?: number
  username?: string
  isLoggedIn: boolean
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET || 'this_is_a_secret_key_for_session_encryption_32chars_long',
  cookieName: 'tree-hole-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
}

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies()
  return getIronSession<SessionData>(cookieStore, sessionOptions)
}

export async function getCurrentUser() {
  const session = await getSession()
  if (!session.isLoggedIn || !session.userId) {
    return null
  }
  return {
    userId: session.userId,
    username: session.username!,
  }
}
