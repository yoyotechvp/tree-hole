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

  // 公开访问的路径（GET 请求）
  const publicGetPaths = ['/api/posts', '/api/posts/']
  const isPublicGetPath = publicGetPaths.some(path =>
    request.nextUrl.pathname.startsWith(path) && request.method === 'GET'
  )

  // 需要认证的路径
  const protectedPaths = ['/api/user', '/user']
  const isProtectedPath = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  // 帖子相关写操作需要认证
  const protectedPostPaths = ['/api/posts']
  const isProtectedPostPath = protectedPostPaths.some(path =>
    request.nextUrl.pathname.startsWith(path) && request.method !== 'GET'
  )

  // 评论、点赞、收藏相关操作需要认证
  const protectedActionPaths = ['/api/posts/']
  const isProtectedActionPath = protectedActionPaths.some(path =>
    request.nextUrl.pathname.startsWith(path) &&
    (request.nextUrl.pathname.includes('/comments') ||
     request.nextUrl.pathname.includes('/like') ||
     request.nextUrl.pathname.includes('/favorite'))
  )

  // 公开 GET 请求放行
  if (isPublicGetPath && !isProtectedActionPath) {
    return NextResponse.next()
  }

  // 需要认证的路径检查
  if ((isProtectedPath || isProtectedPostPath || isProtectedActionPath) && !isAuthenticated) {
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
