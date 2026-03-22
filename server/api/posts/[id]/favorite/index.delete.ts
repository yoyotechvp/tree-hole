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

    await prisma.favorite.deleteMany({
      where: {
        postId,
        userId: user.id
      }
    })

    return { success: true, data: { favorited: false } }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '取消收藏失败'
    })
  }
})
