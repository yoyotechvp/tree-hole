import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

function verifyToken(token: string): { userId: number } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number }
  } catch (error) {
    return null
  }
}

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const isAuthenticated = token ? verifyToken(token) : null

  const pathname = request.nextUrl.pathname
  
  // 检查是否是需要保护的路径和方法组合
  let isProtectedPath = false
  
  if (pathname.startsWith('/user')) {
    isProtectedPath = true
  } else if (pathname === '/api/posts' && request.method !== 'GET') {
    // 只保护 /api/posts 的非 GET 请求
    isProtectedPath = true
  } else if (pathname.match(/^\/api\/posts\/[^\/]+\/(comments|like|favorite)$/)) {
    // /api/posts/[postId]/like 和 /api/posts/[postId]/favorite 总是需要登录
    if (pathname.includes('/like') || pathname.includes('/favorite')) {
      isProtectedPath = true
    }
    // /api/posts/[postId]/comments 只有非 GET 请求需要登录
    else if (pathname.includes('/comments') && request.method !== 'GET') {
      isProtectedPath = true
    }
  }

  if (isProtectedPath && !isAuthenticated) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/user/:path*']
}
