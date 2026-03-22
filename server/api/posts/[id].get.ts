import { prisma } from '~/server/utils/db';
import { getCurrentUser } from '~/server/utils/auth';
import type { ApiResponse, Post } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const user = await getCurrentUser(event);

    const post = await prisma.post.findUnique({
      where: { id },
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

    if (!post) {
      return {
        success: false,
        error: '树洞不存在',
      } as ApiResponse;
    }

    return {
      success: true,
      data: {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt,
        authorId: post.authorId,
        likeCount: post._count.likes,
        commentCount: post._count.comments,
        isLiked: user ? (post.likes as { id: string }[]).length > 0 : false,
        isFavorited: user ? (post.favorites as { id: string }[]).length > 0 : false,
      },
    } as ApiResponse<Post>;
  } catch (error) {
    console.error('Get post error:', error);
    return {
      success: false,
      error: '获取失败',
    } as ApiResponse;
  }
});
