import { prisma } from '../../../utils/db'
import { getCurrentUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    const user = await getCurrentUser(event)

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: '帖子ID不能为空'
      })
    }

    const post = await prisma.post.findUnique({
      where: { id },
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
        },
        likes: user ? {
          where: { userId: user.id },
          select: { id: true }
        } : false,
        favorites: user ? {
          where: { userId: user.id },
          select: { id: true }
        } : false
      }
    })

    if (!post) {
      throw createError({
        statusCode: 404,
        statusMessage: '帖子不存在'
      })
    }

    return {
      success: true,
      data: {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt,
        authorId: post.authorId,
        likeCount: post._count.likes,
        commentCount: post._count.comments,
        isLiked: user ? (post.likes as { id: string }[]).length > 0 : false,
        isFavorited: user ? (post.favorites as { id: string }[]).length > 0 : false
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '获取失败'
    })
  }
})
