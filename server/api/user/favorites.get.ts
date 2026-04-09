import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse, Post } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event);

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        post: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
            likes: {
              where: { userId: user.id },
              select: { id: true },
            },
            favorites: {
              where: { userId: user.id },
              select: { id: true },
            },
          },
        },
      },
    });

    const items = favorites.map((fav) => ({
      id: fav.post.id,
      content: fav.post.content,
      createdAt: fav.post.createdAt,
      likeCount: fav.post._count.likes,
      commentCount: fav.post._count.comments,
      isLiked: fav.post.likes.length > 0,
      isFavorited: fav.post.favorites.length > 0,
    }));

    return {
      success: true,
      data: items,
    } as ApiResponse<Post[]>;
  } catch (error) {
    console.error('Get favorite posts error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
