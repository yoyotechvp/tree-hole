import { prisma } from '../../../utils/db'
import { requireAuth } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)

    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        _count: {
          select: {
            likes: true,
            comments: true
          }
        },
        likes: {
          where: { userId: user.id },
          select: { id: true }
        },
        favorites: {
          where: { userId: user.id },
          select: { id: true }
        }
      }
    })

    const items = posts.map((post: any) => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      authorId: user.id,
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      isLiked: (post.likes as { id: string }[]).length > 0,
      isFavorited: (post.favorites as { id: string }[]).length > 0
    }))

    return {
      success: true,
      data: items
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '获取失败'
    })
  }
})
