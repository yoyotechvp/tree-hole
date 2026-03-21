import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import { ApiResponse } from '@/types'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      )
    }

    const { id } = await params
    const postId = parseInt(id)

    if (isNaN(postId)) {
      return NextResponse.json(
        { success: false, error: '无效的帖子ID' },
        { status: 400 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: '帖子不存在' },
        { status: 404 }
      )
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: currentUser.userId,
        },
      },
    })

    if (existingLike) {
      return NextResponse.json(
        { success: false, error: '已经点赞过了' },
        { status: 409 }
      )
    }

    await prisma.like.create({
      data: {
        postId,
        userId: currentUser.userId,
      },
    })

    return NextResponse.json(
      { success: true },
      { status: 201 }
    )
  } catch (error) {
    console.error('Like post error:', error)
    return NextResponse.json(
      { success: false, error: '点赞失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      )
    }

    const { id } = await params
    const postId = parseInt(id)

    if (isNaN(postId)) {
      return NextResponse.json(
        { success: false, error: '无效的帖子ID' },
        { status: 400 }
      )
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: currentUser.userId,
        },
      },
    })

    if (!existingLike) {
      return NextResponse.json(
        { success: false, error: '还没有点赞' },
        { status: 404 }
      )
    }

    await prisma.like.delete({
      where: {
        postId_userId: {
          postId,
          userId: currentUser.userId,
        },
      },
    })

    return NextResponse.json(
      { success: true },
      { status: 200 }
    )
  } catch (error) {
    console.error('Unlike post error:', error)
    return NextResponse.json(
      { success: false, error: '取消点赞失败' },
      { status: 500 }
    )
  }
}
