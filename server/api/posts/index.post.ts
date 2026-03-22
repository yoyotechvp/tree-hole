import { prisma } from '../../utils/db'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const body = await readBody(event)
    const { content } = body

    if (!content || content.trim().length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: '内容不能为空'
      })
    }

    if (content.length > 1000) {
      throw createError({
        statusCode: 400,
        statusMessage: '内容不能超过1000个字符'
      })
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        authorId: user.id
      },
      select: {
        id: true,
        content: true,
        createdAt: true
      }
    })

    return {
      success: true,
      data: post
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '发布失败，请稍后重试'
    })
  }
})
