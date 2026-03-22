import { prisma } from '../../utils/db'
import { verifyPassword, createSession, setAuthCookie } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig()
    const body = await readBody(event)
    const { username, password } = body

    if (!username || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: '用户名和密码都是必填的'
      })
    }

    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: '用户名或密码错误'
      })
    }

    const isValid = await verifyPassword(password, user.password)

    if (!isValid) {
      throw createError({
        statusCode: 401,
        statusMessage: '用户名或密码错误'
      })
    }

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
      statusMessage: '登录失败，请稍后重试'
    })
  }
})
