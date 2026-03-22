import { prisma } from '../../../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    const postId = getRouterParam(event, 'id')

    if (!postId) {
      throw createError({
        statusCode: 400,
        statusMessage: '帖子ID不能为空'
      })
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            nickname: true
          }
        }
      }
    })

    return {
      success: true,
      data: comments
    }
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: '获取评论失败'
    })
  }
})
