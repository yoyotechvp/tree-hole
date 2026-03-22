import prisma from '../utils/prisma';
import { getCurrentUser } from '../utils/auth';

export default defineEventHandler(async (event) => {
  try {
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
        message: '帖子内容不能为空',
      });
    }

    const post = await prisma.post.create({
      data: {
        content,
        authorId: currentUser.userId,
      },
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
        _count: { select: { likes: true, comments: true, favorites: true } },
      },
    });

    return { post };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '发布帖子失败',
    });
  }
});
