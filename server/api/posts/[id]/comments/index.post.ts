import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse, Comment } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id') as string;
    const user = await requireAuth(event);
    const body = await readBody(event);
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return {
        success: false,
        error: '评论内容不能为空',
      } as ApiResponse;
    }

    if (content.length > 500) {
      return {
        success: false,
        error: '评论不能超过500个字符',
      } as ApiResponse;
    }

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return {
        success: false,
        error: '树洞不存在',
      } as ApiResponse;
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        postId: id,
        authorId: user.id,
      },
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

    return {
      success: true,
      data: comment,
    } as ApiResponse<Comment>;
  } catch (error) {
    console.error('Create comment error:', error);
    return {
      success: false,
      error: '评论失败',
    } as ApiResponse;
  }
});
