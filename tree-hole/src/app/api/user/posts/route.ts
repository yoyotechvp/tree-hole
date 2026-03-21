import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import { ApiResponse } from '@/types'

export async function GET(): Promise<NextResponse<ApiResponse>> {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      )
    }

    const posts = await prisma.post.findMany({
      where: { authorId: currentUser.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            favorites: true,
          },
        },
      },
    })

    return NextResponse.json(
      { success: true, data: posts },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get user posts error:', error)
    return NextResponse.json(
      { success: false, error: '获取我的发布失败' },
      { status: 500 }
    )
  }
}
