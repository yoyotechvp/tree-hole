import { prisma } from '../../../utils/db'
import { requireAuth } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)

    const likes = await prisma.like.findMany({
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

    const items = likes.map((like: any) => ({
      id: like.post.id,
      content: like.post.content,
      createdAt: like.post.createdAt,
      authorId: like.post.authorId,
      likeCount: like.post._count.likes,
      commentCount: like.post._count.comments,
      isLiked: true,
      isFavorited: false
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
