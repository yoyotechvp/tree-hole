import { prisma } from '../../utils/db'
import { hashPassword, createSession, setAuthCookie } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig()
    const body = await readBody(event)
    const { username, password, nickname } = body

    if (!username || !password || !nickname) {
      throw createError({
        statusCode: 400,
        statusMessage: '所有字段都是必填的'
      })
    }

    if (username.length < 3 || username.length > 20) {
      throw createError({
        statusCode: 400,
        statusMessage: '用户名长度必须在3-20个字符之间'
      })
    }

    if (password.length < 6) {
      throw createError({
        statusCode: 400,
        statusMessage: '密码长度不能少于6个字符'
      })
    }

    if (nickname.length < 2 || nickname.length > 20) {
      throw createError({
        statusCode: 400,
        statusMessage: '昵称长度必须在2-20个字符之间'
      })
    }

    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      throw createError({
        statusCode: 409,
        statusMessage: '用户名已存在'
      })
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        nickname
      }
    })

    const token = await createSession(user.id, config.secretKey)
    setAuthCookie(event, token)

    return {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        createdAt: user.createdAt
      }
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    throw createError({
      statusCode: 500,
      statusMessage: '注册失败，请稍后重试'
    })
  }
})
