import { prisma } from '~/server/utils/db';
import type { ApiResponse, Comment, PaginatedResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const query = getQuery(event);
    const cursor = query.cursor as string | undefined;
    const limit = parseInt(query.limit as string || '20', 10);

    const comments = await prisma.comment.findMany({
      where: { postId: id },
      take: limit + 1,
      orderBy: { createdAt: 'asc' },
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    });

    const hasMore = comments.length > limit;
    const items = comments.slice(0, limit);

    return {
      success: true,
      data: {
        items,
        nextCursor: hasMore ? items[items.length - 1].id : null,
        hasMore,
      },
    } as ApiResponse<PaginatedResponse<Comment>>;
  } catch (error) {
    console.error('Get comments error:', error);
    return {
      success: false,
      error: '获取评论失败',
    } as ApiResponse;
  }
});
