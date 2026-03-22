import { prisma } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const lastPostId = query.lastPostId as string

    if (!lastPostId) {
      return {
        success: true,
        data: { hasNew: false, count: 0 }
      }
    }

    const lastPost = await prisma.post.findUnique({
      where: { id: lastPostId },
      select: { createdAt: true }
    })

    if (!lastPost) {
      return {
        success: true,
        data: { hasNew: false, count: 0 }
      }
    }

    const count = await prisma.post.count({
      where: {
        createdAt: {
          gt: lastPost.createdAt
        }
      }
    })

    return {
      success: true,
      data: {
        hasNew: count > 0,
        count
      }
    }
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: '检查失败'
    })
  }
})
