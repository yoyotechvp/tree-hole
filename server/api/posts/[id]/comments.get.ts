import prisma from '../../../utils/prisma';

export default defineEventHandler(async (event) => {
  try {
    const postId = getRouterParam(event, 'id');
    const query = getQuery(event);
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const comments = await prisma.comment.findMany({
      where: { postId },
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.comment.count({ where: { postId } });

    return {
      comments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: '获取评论失败',
    });
  }
});
