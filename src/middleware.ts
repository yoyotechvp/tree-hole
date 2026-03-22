import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

function verifyToken(token: string): { userId: number } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number }
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const isAuthenticated = token ? verifyToken(token) : null
  const pathname = request.nextUrl.pathname
  const method = request.method

  const isApiRoute = pathname.startsWith('/api')
  
  if (isApiRoute) {
    const protectedApiPatterns = [
      { pattern: '^/api/posts$', methods: ['POST'] },
      { pattern: '^/api/posts/\\d+/comments$', methods: ['POST'] },
      { pattern: '^/api/posts/\\d+/like$', methods: ['POST'] },
      { pattern: '^/api/posts/\\d+/favorite$', methods: ['POST'] },
      { pattern: '^/api/user/', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
    ]

    for (const { pattern, methods } of protectedApiPatterns) {
      const regex = new RegExp(pattern)
      if (regex.test(pathname) && methods.includes(method)) {
        if (!isAuthenticated) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
          })
        }
      }
    }
  }

  const protectedPages = ['/user']
  const isProtectedPage = protectedPages.some(path => pathname.startsWith(path))
  
  if (isProtectedPage && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/user/:path*']
}
