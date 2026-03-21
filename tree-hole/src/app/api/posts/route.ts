import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import { ApiResponse, PostWithCounts } from '@/types'

const POSTS_PER_PAGE = 10

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const { searchParams } = new URL(request.url)
    const cursor = searchParams.get('cursor')
    const after = searchParams.get('after')

    const currentUser = await getCurrentUser()

    const posts = await prisma.post.findMany({
      take: POSTS_PER_PAGE + 1,
      ...(cursor && {
        skip: 1,
        cursor: { id: parseInt(cursor) },
      }),
      ...(after && {
        where: {
          createdAt: {
            gt: new Date(after),
          },
        },
      }),
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            favorites: true,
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

    let hasMore = false
    if (posts.length > POSTS_PER_PAGE) {
      hasMore = true
      posts.pop()
    }

    const formattedPosts = posts.map((post) => ({
      ...post,
      isLiked: currentUser ? post.likes && post.likes.length > 0 : false,
      isFavorited: currentUser ? post.favorites && post.favorites.length > 0 : false,
      likes: undefined,
      favorites: undefined,
    }))

    return NextResponse.json(
      {
        success: true,
        data: {
          posts: formattedPosts as PostWithCounts[],
          hasMore,
          nextCursor: hasMore ? posts[posts.length - 1].id : null,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json(
      { success: false, error: '获取树洞列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      )
    }

    const { content } = await request.json()

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: '内容不能为空' },
        { status: 400 }
      )
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { success: false, error: '内容不能超过1000个字符' },
        { status: 400 }
      )
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        authorId: currentUser.userId,
      },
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
      { success: true, data: post },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json(
      { success: false, error: '发布失败' },
      { status: 500 }
    )
  }
}
