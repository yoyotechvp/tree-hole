import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const pathname = request.nextUrl.pathname
  const method = request.method

  // 保护需要认证的路径 - 只检查 token 是否存在，不验证有效性
  // 实际的 token 验证由各个 API 路由自己处理
  let isProtected = false

  // /api/posts 的 POST 请求需要认证（发布帖子）
  if (pathname === '/api/posts' && method === 'POST') {
    isProtected = true
  }
  // 处理可能的尾部斜杠
  else if (pathname === '/api/posts/' && method === 'POST') {
    isProtected = true
  }
  // 帖子互动接口（点赞、收藏、评论）需要认证
  else if (pathname.includes('/api/posts/') && method === 'POST') {
    isProtected = true
  }
  // 用户中心和用户相关接口需要认证
  else if (pathname.startsWith('/user') || pathname.startsWith('/api/user')) {
    isProtected = true
  }

  // 只检查 token 是否存在，有效性由路由自己验证
  if (isProtected && !token) {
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
