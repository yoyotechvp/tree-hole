import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const user = await requireAuth(event);

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: user.id,
        },
      },
    });

    if (existingFavorite) {
      return {
        success: false,
        error: '已经收藏过了',
      } as ApiResponse;
    }

    await prisma.favorite.create({
      data: {
        postId: id,
        userId: user.id,
      },
    });

    return {
      success: true,
    } as ApiResponse;
  } catch (error) {
    console.error('Favorite error:', error);
    return {
      success: false,
      error: '收藏失败',
    } as ApiResponse;
  }
});
