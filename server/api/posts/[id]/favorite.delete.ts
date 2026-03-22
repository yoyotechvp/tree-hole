import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const user = await requireAuth(event);

    await prisma.favorite.deleteMany({
      where: {
        postId: id,
        userId: user.id,
      },
    });

    return {
      success: true,
    } as ApiResponse;
  } catch (error) {
    console.error('Unfavorite error:', error);
    return {
      success: false,
      error: '取消收藏失败',
    } as ApiResponse;
  }
});
