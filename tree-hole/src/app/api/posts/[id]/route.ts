import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import { ApiResponse } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
  try {
    const { id } = await params
    const postId = parseInt(id)

    if (isNaN(postId)) {
      return NextResponse.json(
        { success: false, error: '无效的帖子ID' },
        { status: 400 }
      )
    }

    const currentUser = await getCurrentUser()

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            favorites: true,
          },
        },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
        ...(currentUser && {
          likes: {
            where: { userId: currentUser.userId },
            select: { id: true },
          },
          favorites: {
            where: { userId: currentUser.userId },
            select: { id: true },
          },
        }),
      },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: '帖子不存在' },
        { status: 404 }
      )
    }

    const formattedPost = {
      ...post,
      isLiked: currentUser ? post.likes && post.likes.length > 0 : false,
      isFavorited: currentUser ? post.favorites && post.favorites.length > 0 : false,
      likes: undefined,
      favorites: undefined,
    }

    return NextResponse.json(
      { success: true, data: formattedPost },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get post error:', error)
    return NextResponse.json(
      { success: false, error: '获取帖子详情失败' },
      { status: 500 }
    )
  }
}
