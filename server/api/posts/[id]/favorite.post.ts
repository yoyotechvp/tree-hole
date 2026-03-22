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

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: currentUser.userId,
        },
      },
    });

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: { id: existingFavorite.id },
      });
      return { favorited: false };
    } else {
      await prisma.favorite.create({
        data: {
        postId,
        userId: currentUser.userId,
      },
      });
      return { favorited: true };
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '操作失败',
    });
  }
});
