import { prisma } from '../../../../utils/db'
import { requireAuth } from '../../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const postId = getRouterParam(event, 'id')

    if (!postId) {
      throw createError({
        statusCode: 400,
        statusMessage: '帖子ID不能为空'
      })
    }

    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      throw createError({
        statusCode: 404,
        statusMessage: '帖子不存在'
      })
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: user.id
        }
      }
    })

    if (existingLike) {
      return { success: true, data: { liked: true } }
    }

    await prisma.like.create({
      data: {
        postId,
        userId: user.id
      }
    })

    return { success: true, data: { liked: true } }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '点赞失败'
    })
  }
})
