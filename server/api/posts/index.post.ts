import { prisma } from '~/server/utils/db';
import { requireAuth } from '~/server/utils/auth';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event);
    const body = await readBody(event);
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return {
        success: false,
        error: '内容不能为空',
      } as ApiResponse;
    }

    if (content.length > 1000) {
      return {
        success: false,
        error: '内容不能超过1000个字符',
      } as ApiResponse;
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        authorId: user.id,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
      },
    });

    return {
      success: true,
      data: post,
    } as ApiResponse;
  } catch (error) {
    console.error('Create post error:', error);
    return {
      success: false,
      error: '发布失败，请稍后重试',
    } as ApiResponse;
  }
});
