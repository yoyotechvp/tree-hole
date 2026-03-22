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

    const posts = await prisma.post.findMany({
      where: { authorId: currentUser.userId },
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
        likes: { where: { userId: currentUser.userId } },
        favorites: { where: { userId: currentUser.userId } },
        _count: { select: { likes: true, comments: true, favorites: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.post.count({ where: { authorId: currentUser.userId } });

    const formattedPosts = posts.map(post => ({
      ...post,
      isLiked: post.likes.length > 0,
      isFavorited: post.favorites.length > 0,
      likes: undefined,
      favorites: undefined,
    }));

    return {
      posts: formattedPosts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取用户帖子失败',
    });
  }
});
