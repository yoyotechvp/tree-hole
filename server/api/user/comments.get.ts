import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse, Post } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event);

    const comments = await prisma.comment.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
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

    const postMap = new Map<string, {
      id: string;
      content: string;
      createdAt: Date;
      likeCount: number;
      commentCount: number;
      isLiked: boolean;
      isFavorited: boolean;
    }>();

    for (const comment of comments) {
      if (!postMap.has(comment.post.id)) {
        postMap.set(comment.post.id, {
          id: comment.post.id,
          content: comment.post.content,
          createdAt: comment.post.createdAt,
          likeCount: comment.post._count.likes,
          commentCount: comment.post._count.comments,
          isLiked: comment.post.likes.length > 0,
          isFavorited: comment.post.favorites.length > 0,
        });
      }
    }

    return {
      success: true,
      data: Array.from(postMap.values()),
    } as ApiResponse<Post[]>;
  } catch (error) {
    console.error('Get commented posts error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
