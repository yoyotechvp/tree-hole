import prisma from '../../../utils/prisma';
import { getCurrentUser } from '../../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const postId = getRouterParam(event, 'id');
    const currentUser = await getCurrentUser(event);

    if (!currentUser) {
      throw createError({
        statusCode: 401,
        message: '请先登录',
      });
    }

    const body = await readBody(event);
    const { content } = body;

    if (!content || content.trim() === '') {
      throw createError({
        statusCode: 400,
        message: '评论内容不能为空',
      });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: currentUser.userId,
      },
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
      },
    });

    return { comment };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '发布评论失败',
    });
  }
});
