import prisma from '../../utils/prisma';
import { hash } from 'bcryptjs';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { username, password, nickname } = body;

    if (!username || !password) {
      throw createError({
        statusCode: 400,
        message: '用户名和密码不能为空',
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      throw createError({
        statusCode: 400,
        message: '用户名已存在',
      });
    }

    const hashedPassword = await hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        nickname: nickname || username,
      },
      select: {
        id: true,
        username: true,
        nickname: true,
        createdAt: true,
      },
    });

    return { user };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '注册失败',
    });
  }
});
