import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse, Post } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event);

    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: 'desc' },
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
    });

    const items = posts.map((post) => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      isLiked: post.likes.length > 0,
      isFavorited: post.favorites.length > 0,
    }));

    return {
      success: true,
      data: items,
    } as ApiResponse<Post[]>;
  } catch (error) {
    console.error('Get my posts error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
