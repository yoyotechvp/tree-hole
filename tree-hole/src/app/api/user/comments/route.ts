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

    const comments = await prisma.comment.findMany({
      where: { authorId: currentUser.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          select: {
            id: true,
            content: true,
            createdAt: true,
          },
        },
      },
    })

    return NextResponse.json(
      { success: true, data: comments },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get user comments error:', error)
    return NextResponse.json(
      { success: false, error: '获取我的评论失败' },
      { status: 500 }
    )
  }
}
