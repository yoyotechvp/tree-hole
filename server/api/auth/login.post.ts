import { prisma } from '~/server/utils/db';
import { verifyPassword, createSession, setAuthCookie } from '~/server/utils/auth';
import type { ApiResponse, User } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { username, password } = body;

    if (!username || !password) {
      return {
        success: false,
        error: '用户名和密码都是必填的',
      } as ApiResponse;
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return {
        success: false,
        error: '用户名或密码错误',
      } as ApiResponse;
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return {
        success: false,
        error: '用户名或密码错误',
      } as ApiResponse;
    }

    const token = await createSession(user.id);
    await setAuthCookie(event, token);

    return {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        createdAt: user.createdAt,
      },
    } as ApiResponse<User>;
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: '登录失败，请稍后重试',
    } as ApiResponse;
  }
});
