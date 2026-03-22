import prisma from '../../utils/prisma';
import { getCurrentUser } from '../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const currentUser = await getCurrentUser(event);
    if (!currentUser) {
      throw createError({
        statusCode: 401,
        message: '未登录',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: currentUser.userId },
      select: {
        id: true,
        username: true,
        nickname: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw createError({
        statusCode: 401,
        message: '用户不存在',
      });
    }

    return { user };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取用户信息失败',
    });
  }
});
