import { prisma } from '~/server/utils/db';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const lastPostId = query.lastPostId as string | undefined;

    if (!lastPostId) {
      return {
        success: true,
        data: { hasNew: false, count: 0 },
      };
    }

    const lastPost = await prisma.post.findUnique({
      where: { id: lastPostId },
      select: { createdAt: true },
    });

    if (!lastPost) {
      return {
        success: true,
        data: { hasNew: false, count: 0 },
      };
    }

    const newPostsCount = await prisma.post.count({
      where: {
        createdAt: {
          gt: lastPost.createdAt,
        },
      },
    });

    return {
      success: true,
      data: {
        hasNew: newPostsCount > 0,
        count: newPostsCount,
      },
    };
  } catch (error) {
    console.error('Check new posts error:', error);
    return {
      success: false,
      error: '检查失败',
    } as ApiResponse;
  }
});
