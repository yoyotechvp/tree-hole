import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse, Post } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event);

    const likes = await prisma.like.findMany({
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

    const items = likes.map((like) => ({
      id: like.post.id,
      content: like.post.content,
      createdAt: like.post.createdAt,
      likeCount: like.post._count.likes,
      commentCount: like.post._count.comments,
      isLiked: like.post.likes.length > 0,
      isFavorited: like.post.favorites.length > 0,
    }));

    return {
      success: true,
      data: items,
    } as ApiResponse<Post[]>;
  } catch (error) {
    console.error('Get liked posts error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
