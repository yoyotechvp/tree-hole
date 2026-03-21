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

    const likes = await prisma.like.findMany({
      where: { userId: currentUser.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          include: {
            _count: {
              select: {
                comments: true,
                likes: true,
                favorites: true,
              },
            },
          },
        },
      },
    })

    const posts = likes.map((like) => ({
      ...like.post,
      isLiked: true,
    }))

    return NextResponse.json(
      { success: true, data: posts },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get user likes error:', error)
    return NextResponse.json(
      { success: false, error: '获取我的点赞失败' },
      { status: 500 }
    )
  }
}
