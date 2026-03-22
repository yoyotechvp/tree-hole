import { prisma } from '~/server/utils/db';
import { getCurrentUser } from '~/server/utils/auth';
import type { ApiResponse, Post, PaginatedResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await getCurrentUser(event);
    const query = getQuery(event);
    const cursor = query.cursor as string | undefined;
    const limit = parseInt(query.limit as string || '10', 10);
    const userId = query.userId as string | undefined;

    const where = userId ? { authorId: userId } : {};

    const posts = await prisma.post.findMany({
      where,
      take: limit + 1,
      orderBy: { createdAt: 'desc' },
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      select: {
        id: true,
        content: true,
        createdAt: true,
        authorId: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: user ? {
          where: { userId: user.id },
          select: { id: true },
        } : false,
        favorites: user ? {
          where: { userId: user.id },
          select: { id: true },
        } : false,
      },
    });

    const hasMore = posts.length > limit;
    const items = posts.slice(0, limit).map((post) => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      authorId: post.authorId,
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      isLiked: user ? (post.likes as { id: string }[]).length > 0 : false,
      isFavorited: user ? (post.favorites as { id: string }[]).length > 0 : false,
    }));

    return {
      success: true,
      data: {
        items,
        nextCursor: hasMore ? items[items.length - 1].id : null,
        hasMore,
      },
    } as ApiResponse<PaginatedResponse<Post>>;
  } catch (error) {
    console.error('Get posts error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
