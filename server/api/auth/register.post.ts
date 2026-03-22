import { prisma } from '~/server/utils/db';
import { hashPassword, createSession, setAuthCookie } from '~/server/utils/auth';
import type { ApiResponse, User } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { username, password, nickname } = body;

    if (!username || !password || !nickname) {
      return {
        success: false,
        error: '所有字段都是必填的',
      } as ApiResponse;
    }

    if (username.length < 3 || username.length > 20) {
      return {
        success: false,
        error: '用户名长度需要在3-20个字符之间',
      } as ApiResponse;
    }

    if (password.length < 6) {
      return {
        success: false,
        error: '密码长度至少6个字符',
      } as ApiResponse;
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return {
        success: false,
        error: '用户名已存在',
      } as ApiResponse;
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        nickname,
      },
      select: { id: true, username: true, nickname: true, createdAt: true },
    });

    const token = await createSession(user.id);
    await setAuthCookie(event, token);

    return {
      success: true,
      data: user,
    } as ApiResponse<User>;
  } catch (error) {
    console.error('Register error:', error);
    return {
      success: false,
      error: '注册失败，请稍后重试',
    } as ApiResponse;
  }
});
