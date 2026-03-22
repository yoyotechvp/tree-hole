import prisma from '../../../utils/prisma';
import { getCurrentUser } from '../../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const postId = getRouterParam(event, 'id');
    const currentUser = await getCurrentUser(event);

    if (!currentUser) {
      throw createError({
        statusCode: 401,
        message: '请先登录',
      });
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: currentUser.userId,
        },
      },
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      return { liked: false };
    } else {
      await prisma.like.create({
        data: {
        postId,
        userId: currentUser.userId,
      },
      });
      return { liked: true };
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '操作失败',
    });
  }
});
