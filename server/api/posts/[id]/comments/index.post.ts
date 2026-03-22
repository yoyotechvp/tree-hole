import { prisma } from '../../../../utils/db'
import { requireAuth } from '../../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const postId = getRouterParam(event, 'id')
    const body = await readBody(event)
    const { content } = body

    if (!postId) {
      throw createError({
        statusCode: 400,
        statusMessage: '帖子ID不能为空'
      })
    }

    if (!content || content.trim().length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: '评论内容不能为空'
      })
    }

    if (content.length > 500) {
      throw createError({
        statusCode: 400,
        statusMessage: '评论内容不能超过500个字符'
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

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        postId,
        authorId: user.id
      },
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
      data: comment
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '评论失败'
    })
  }
})
