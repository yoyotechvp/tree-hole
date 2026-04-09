import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const user = await requireAuth(event);

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: user.id,
        },
      },
    });

    if (existingLike) {
      return {
        success: false,
        error: '已经点赞过了',
      } as ApiResponse;
    }

    await prisma.like.create({
      data: {
        postId: id,
        userId: user.id,
      },
    });

    return {
      success: true,
    } as ApiResponse;
  } catch (error) {
    console.error('Like error:', error);
    return {
      success: false,
      error: '点赞失败',
    } as ApiResponse;
  }
});
