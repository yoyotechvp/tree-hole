import prisma from '../../utils/prisma';
import { getCurrentUser } from '../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const currentUser = await getCurrentUser(event);
    if (!currentUser) {
      throw createError({
        statusCode: 401,
        message: '请先登录',
      });
    }

    const query = getQuery(event);
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const favorites = await prisma.favorite.findMany({
      where: { userId: currentUser.userId },
      include: {
        post: {
          include: {
            author: { select: { id: true, username: true, nickname: true } },
            _count: { select: { likes: true, comments: true, favorites: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const posts = favorites.map(fav => ({
      ...fav.post,
      isFavorited: true,
      isLiked: false,
    }));

    const total = await prisma.favorite.count({ where: { userId: currentUser.userId } });

    return {
      posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取收藏列表失败',
    });
  }
});
