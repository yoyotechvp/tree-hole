import { prisma } from '../../../utils/db'
import { requireAuth } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        post: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            authorId: true,
            _count: {
              select: {
                likes: true,
                comments: true
              }
            }
          }
        }
      }
    })

    const items = favorites.map((favorite: any) => ({
      id: favorite.post.id,
      content: favorite.post.content,
      createdAt: favorite.post.createdAt,
      authorId: favorite.post.authorId,
      likeCount: favorite.post._count.likes,
      commentCount: favorite.post._count.comments,
      isLiked: false,
      isFavorited: true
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
