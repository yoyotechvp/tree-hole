import prisma from '../../utils/prisma';
import { compare } from 'bcryptjs';
import { generateToken } from '../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { username, password } = body;

    if (!username || !password) {
      throw createError({
        statusCode: 400,
        message: '用户名和密码不能为空',
      });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw createError({
        statusCode: 401,
        message: '用户名或密码错误',
      });
    }

    const isPasswordValid = await compare(password, user.password);

    if (!isPasswordValid) {
      throw createError({
        statusCode: 401,
        message: '用户名或密码错误',
      });
    }

    const token = await generateToken({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });

    setCookie(event, 'auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
      },
    };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '登录失败',
    });
  }
});
